// PouleProff — prediction engine + UI (v3: Eredivisie, F1, WK 2026)

// ── Form helpers ──────────────────────────────────────────────────────────────
function formScore(form) {
  const points = form.reduce((s, r) => s + (r === "W" ? 3 : r === "D" ? 1 : 0), 0);
  return points / 15;
}
function formLabel(form) {
  const pts = form.reduce((s, r) => s + (r === "W" ? 3 : r === "D" ? 1 : 0), 0);
  return `${pts} pts uit laatste 5`;
}

// ── Eredivisie prediction engine ──────────────────────────────────────────────
function predict(h, a, h2hMatches) {
  const hForm = formScore(h.form);
  const aForm = formScore(a.form);

  const homeAttack  = h.gf / 3;
  const awayAttack  = a.gf / 3;
  const homeDefense = 1 - Math.min(h.ga / 3, 1);
  const awayDefense = 1 - Math.min(a.ga / 3, 1);

  const homeStrength = hForm * 0.40 + homeAttack * 0.30 + homeDefense * 0.20 + 0.10;
  const awayStrength = aForm * 0.40 + awayAttack * 0.30 + awayDefense * 0.20;

  let xgHome = (h.gf * 0.55) + ((1 - awayDefense) * 1.8 * 0.45);
  let xgAway = (a.gf * 0.55) + ((1 - homeDefense) * 1.8 * 0.45);
  xgHome *= 1.10;
  xgAway *= 0.92;

  let h2hNudge = { home: 0, away: 0, summary: null };
  if (h2hMatches && h2hMatches.length) {
    let hWins = 0, aWins = 0;
    h2hMatches.forEach(m => {
      const homeWon = m.hs > m.as;
      const awayWon = m.as > m.hs;
      const hIsHome = m.homeId === h.id;
      if (homeWon) { if (hIsHome) hWins++; else aWins++; }
      else if (awayWon) { if (hIsHome) aWins++; else hWins++; }
    });
    if (hWins - aWins >= 2) {
      xgHome += 0.2;
      h2hNudge.summary = `${h.name} won ${hWins} van laatste ${h2hMatches.length} onderlinge duels`;
    } else if (aWins - hWins >= 2) {
      xgAway += 0.2;
      h2hNudge.summary = `${a.name} won ${aWins} van laatste ${h2hMatches.length} onderlinge duels`;
    } else {
      h2hNudge.summary = `Onderlinge duels zijn dicht (${hWins}-${aWins})`;
    }
  }

  const predHome = Math.max(0, Math.round(xgHome));
  const predAway = Math.max(0, Math.round(xgAway));

  const diff     = (homeStrength + 0.10) - awayStrength;
  const homeWinP = 1 / (1 + Math.exp(-diff * 3.5));
  const awayWinP = 1 / (1 + Math.exp( diff * 3.5));
  const drawRaw  = 0.30 - Math.abs(diff) * 0.4;
  const drawP    = Math.max(0.08, drawRaw);
  const total    = homeWinP + awayWinP + drawP;
  const probs    = { home: homeWinP / total, draw: drawP / total, away: awayWinP / total };
  const top      = Math.max(probs.home, probs.draw, probs.away);
  const confidence = Math.min(1, (top - 0.33) / 0.40);

  const reasons = [];
  if (hForm > aForm + 0.15)      reasons.push(`${h.name} is in betere vorm (${formLabel(h.form)} vs. ${formLabel(a.form)}).`);
  else if (aForm > hForm + 0.15) reasons.push(`${a.name} is in betere vorm (${formLabel(a.form)} vs. ${formLabel(h.form)}).`);
  else                            reasons.push(`Beide teams hebben vergelijkbare recente vorm.`);
  if (h.gf > a.gf + 0.4) reasons.push(`${h.name} scoort gemiddeld meer (${h.gf.toFixed(1)} per wedstrijd).`);
  if (a.gf > h.gf + 0.4) reasons.push(`${a.name} scoort gemiddeld meer (${a.gf.toFixed(1)} per wedstrijd).`);
  if (a.ga > h.ga + 0.3) reasons.push(`${a.name} laat meer doelpunten toe (${a.ga.toFixed(1)}/wedstrijd) — kansen voor ${h.name}.`);
  if (h.ga > a.ga + 0.3) reasons.push(`${h.name} laat meer doelpunten toe (${h.ga.toFixed(1)}/wedstrijd) — kansen voor ${a.name}.`);
  reasons.push(`Thuisvoordeel: +10% kracht-bonus voor ${h.name}.`);
  if (h2hNudge.summary) reasons.push(h2hNudge.summary + ".");

  return { predHome, predAway, xgHome, xgAway, probs, confidence, reasons, h2h: h2hMatches };
}

// ── UI helpers ────────────────────────────────────────────────────────────────
function renderPills(form) {
  return form.map(r => `<span class="pill ${r}">${r}</span>`).join("");
}
function pct(n) { return `${Math.round(n * 100)}%`; }

// ── State ─────────────────────────────────────────────────────────────────────
let _data    = null;
let _teams   = null;
let _teamMap = null;
let _f1Data  = null;
let _activeLeague = "eredivisie";

// ── Cookie banner ─────────────────────────────────────────────────────────────
function initCookieBanner() {
  const CONSENT_KEY = "pp_cookie_consent";
  const existing = localStorage.getItem(CONSENT_KEY);
  if (existing) return;

  const banner = document.getElementById("cookie-banner");
  banner.hidden = false;

  document.getElementById("cookie-accept").addEventListener("click", () => {
    localStorage.setItem(CONSENT_KEY, "accepted");
    banner.hidden = true;
    if (window.plausible) window.plausible("Cookie Accepted");
  });

  document.getElementById("cookie-reject").addEventListener("click", () => {
    localStorage.setItem(CONSENT_KEY, "rejected");
    banner.hidden = true;
    window._plausible_blocked = true;
  });
}

// ── League switcher ───────────────────────────────────────────────────────────
function initLeagueTabs() {
  document.querySelectorAll(".league-tab:not(.disabled)").forEach(tab => {
    tab.addEventListener("click", () => {
      const league = tab.dataset.league;
      if (league === _activeLeague) return;
      _activeLeague = league;

      document.querySelectorAll(".league-tab").forEach(t => {
        t.classList.toggle("active", t.dataset.league === league);
        t.setAttribute("aria-selected", t.dataset.league === league ? "true" : "false");
      });

      document.querySelectorAll("#league-panels [data-panel]").forEach(el => {
        el.classList.toggle("hidden", el.dataset.panel !== league);
      });

      const tagMap = {
        eredivisie: "Eredivisie · Scorito helper",
        f1:  "Formule 1 · Race voorspeller",
        wk:  "WK 2026 · Toernooi voorspeller",
      };
      document.getElementById("brand-tag").textContent = tagMap[league] || "Scorito helper";

      if (window.plausible) window.plausible("League Switch", { props: { league } });
    });
  });
}

// ── Eredivisie init ───────────────────────────────────────────────────────────
async function initEredivisie() {
  document.getElementById("predict-btn").disabled = true;
  document.getElementById("predict-btn").textContent = "Data laden…";

  _data = await loadEredivisieData();
  _teamMap = getTeams(_data);
  _teams = Object.values(_teamMap).sort((a, b) => a.name.localeCompare(b.name, "nl"));

  const homeSel = document.getElementById("home-team");
  const awaySel = document.getElementById("away-team");
  _teams.forEach(t => {
    const o1 = document.createElement("option"); o1.value = t.id; o1.textContent = t.name; homeSel.appendChild(o1);
    const o2 = document.createElement("option"); o2.value = t.id; o2.textContent = t.name; awaySel.appendChild(o2);
  });

  const ajaxId = _teams.find(t => t.name.toLowerCase().includes("ajax"))?.id || _teams[0]?.id;
  const psvId  = _teams.find(t => t.name.toLowerCase().includes("psv"))?.id  || _teams[1]?.id;
  homeSel.value = ajaxId;
  awaySel.value = psvId;

  document.getElementById("predict-btn").disabled = false;
  document.getElementById("predict-btn").textContent = "Voorspel";
  document.getElementById("predict-btn").addEventListener("click", runPrediction);
  document.getElementById("copy-btn").addEventListener("click", copyForScorito);

  if (_data.isFallback) {
    const banner = document.createElement("div");
    banner.style.cssText = "background:#fef3c7;color:#92400e;padding:8px 16px;text-align:center;font-size:0.85rem;";
    banner.textContent = "⚠️ Live data tijdelijk niet beschikbaar — fallback statistieken worden gebruikt.";
    document.querySelector(".site-header").after(banner);
  } else {
    const updated = document.createElement("div");
    updated.style.cssText = "background:#ecfdf5;color:#065f46;padding:6px 16px;text-align:center;font-size:0.8rem;";
    updated.textContent = `✓ Data bijgewerkt: ${new Date(_data.cachedAt).toLocaleString("nl-NL")}`;
    document.querySelector(".site-header").after(updated);
  }

  const upcoming = getUpcoming(_data);
  if (upcoming.length) renderUpcoming(upcoming);
  runPrediction();
}

// ── F1 init ───────────────────────────────────────────────────────────────────
async function initF1() {
  const btn = document.getElementById("f1-predict-btn");
  btn.disabled = true;
  btn.textContent = "Data laden…";

  _f1Data = await loadF1Data();
  populateF1Selector(_f1Data);

  btn.disabled = false;
  btn.textContent = "Voorspel";

  if (_f1Data.isFallback) {
    const warn = document.getElementById("f1-predictor").querySelector(".f1-selector");
    const note = document.createElement("p");
    note.style.cssText = "font-size:13px;color:#92400e;background:#fef3c7;padding:6px 10px;border-radius:6px;margin-top:8px;";
    note.textContent = "⚠️ Live F1-data tijdelijk niet beschikbaar — fallback wordt gebruikt.";
    warn.after(note);
  }

  document.getElementById("f1-predict-btn").addEventListener("click", runF1Prediction);
  document.getElementById("f1-copy-btn").addEventListener("click", copyF1ForScorito);
}

// ── WK 2026 init ──────────────────────────────────────────────────────────────
function initWK() {
  // Vul de teamkeuze-dropdowns — gesorteerd op sterkte (sterkste bovenaan)
  const teams = Object.values(WK_TEAMS).sort((a, b) => b.sterkte - a.sterkte);

  const thuisSel = document.getElementById("wk-home-team");
  const uitSel   = document.getElementById("wk-away-team");

  teams.forEach(t => {
    const label = `${t.vlag} ${t.naam}`;
    const o1 = document.createElement("option"); o1.value = t.id; o1.textContent = label; thuisSel.appendChild(o1);
    const o2 = document.createElement("option"); o2.value = t.id; o2.textContent = label; uitSel.appendChild(o2);
  });

  // Standaard: Nederland vs Japan (eerste WK-wedstrijd Oranje, 14 juni)
  thuisSel.value = "nederland";
  uitSel.value   = "japan";

  // Mode-tabs (wedstrijd / groep)
  document.querySelectorAll(".wk-mode-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".wk-mode-tab").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.dataset.mode;
      document.getElementById("wk-match-mode").classList.toggle("hidden", mode !== "match");
      document.getElementById("wk-group-mode").classList.toggle("hidden", mode !== "group");
    });
  });

  document.getElementById("wk-predict-btn").addEventListener("click", runWKPrediction);
  document.getElementById("wk-copy-btn").addEventListener("click", copyWKForScorito);
  document.getElementById("wk-group-btn").addEventListener("click", runWKGroep);
  document.getElementById("wk-group-copy-btn").addEventListener("click", copyWKGroepForScorito);

  // Direct voorspellen bij laden
  runWKPrediction();
  runWKGroep();
}

// ── Run Eredivisie prediction ─────────────────────────────────────────────────
function runPrediction() {
  const homeId = Number(document.getElementById("home-team").value);
  const awayId = Number(document.getElementById("away-team").value);
  if (homeId === awayId) { alert("Kies twee verschillende teams."); return; }

  const h = _teamMap[homeId];
  const a = _teamMap[awayId];
  const h2hMatches = getH2HById(_data, homeId, awayId);
  const r = predict(h, a, h2hMatches);

  document.getElementById("r-home-name").textContent = h.name;
  document.getElementById("r-away-name").textContent = a.name;
  document.getElementById("r-home-form").textContent = formLabel(h.form);
  document.getElementById("r-away-form").textContent = formLabel(a.form);
  document.getElementById("r-score").textContent = `${r.predHome} – ${r.predAway}`;

  document.getElementById("r-prob-home").textContent = pct(r.probs.home);
  document.getElementById("r-prob-draw").textContent = pct(r.probs.draw);
  document.getElementById("r-prob-away").textContent = pct(r.probs.away);
  document.getElementById("r-prob-home-fill").style.width = pct(r.probs.home);
  document.getElementById("r-prob-draw-fill").style.width = pct(r.probs.draw);
  document.getElementById("r-prob-away-fill").style.width = pct(r.probs.away);

  document.getElementById("r-reasons").innerHTML = r.reasons.map(t => `<li>${t}</li>`).join("");

  document.getElementById("r-home-name-2").textContent = h.name;
  document.getElementById("r-away-name-2").textContent = a.name;
  document.getElementById("r-home-pills").innerHTML = renderPills(h.form);
  document.getElementById("r-away-pills").innerHTML = renderPills(a.form);

  const h2hEl = document.getElementById("r-h2h");
  if (r.h2h && r.h2h.length) {
    h2hEl.innerHTML = r.h2h.map(m =>
      `<div class="h2h-row"><span>${m.home} – ${m.away}</span><span class="h2h-result">${m.hs}–${m.as}</span></div>`
    ).join("");
  } else {
    h2hEl.innerHTML = `<div class="h2h-row" style="color:var(--muted)">Geen recente onderlinge duels in dataset.</div>`;
  }

  document.getElementById("r-home-name-3").textContent = h.name;
  document.getElementById("r-away-name-3").textContent = a.name;
  document.getElementById("r-home-goals").textContent = `${h.gf.toFixed(1)} voor / ${h.ga.toFixed(1)} tegen`;
  document.getElementById("r-away-goals").textContent = `${a.gf.toFixed(1)} voor / ${a.ga.toFixed(1)} tegen`;
  const totalXg = r.xgHome + r.xgAway;
  document.getElementById("r-ou").textContent =
    totalXg > 2.5 ? `Over (${totalXg.toFixed(2)} verwacht)` : `Under (${totalXg.toFixed(2)} verwacht)`;

  document.getElementById("r-conf-fill").style.width = `${Math.round(r.confidence * 100)}%`;
  document.getElementById("r-conf-text").textContent =
    r.confidence > 0.66 ? "Hoog — duidelijke favoriet" :
    r.confidence > 0.33 ? "Gemiddeld — leunt één kant op" :
                          "Laag — toss-up, kies voorzichtig";

  document.getElementById("result").classList.remove("hidden");
  if (window.plausible) window.plausible("Eredivisie Prediction");
}

// ── Run F1 prediction ─────────────────────────────────────────────────────────
function runF1Prediction() {
  const raceId = document.getElementById("f1-race").value;
  const r = predictF1(raceId, _f1Data);
  if (!_f1Data) return;
  if (!r) return;

  const podiumDrivers = [r.top3[1], r.top3[0], r.top3[2]];
  ["p2","p1","p3"].forEach((pos, i) => {
    const d = podiumDrivers[i];
    document.getElementById(`f1-${pos}-name`).textContent = d.name;
    document.getElementById(`f1-${pos}-team`).textContent = d.team;
    document.getElementById(`f1-${pos}-block`).style.borderColor = d.teamColor;
  });

  document.getElementById("f1-win-probs").innerHTML = r.top5.map(d =>
    `<div class="stat-row">
      <span style="color:${d.teamColor};font-weight:600">${d.name}</span>
      <div class="prob-bar" style="flex:1;margin:0 8px"><div class="prob-fill home" style="width:${pct(d.winProb)};background:${d.teamColor}"></div></div>
      <span>${pct(d.winProb)}</span>
    </div>`
  ).join("");

  document.getElementById("f1-circuit-notes").innerHTML =
    `<p style="font-size:14px;color:var(--muted);margin:0">${r.race.notes}</p>
     <p style="font-size:13px;margin:8px 0 0"><strong>Type:</strong> ${r.race.circuitType}</p>`;

  document.getElementById("f1-driver-strength").innerHTML = r.top5.map(d =>
    `<div class="stat-row">
      <span>${d.name}</span>
      <span style="color:${d.teamColor};font-weight:600">${(d.totalScore * 100).toFixed(0)}</span>
    </div>`
  ).join("");

  document.getElementById("f1-conf-fill").style.width = `${Math.round(r.confidence * 100)}%`;
  document.getElementById("f1-conf-text").textContent =
    r.confidence > 0.5 ? `Hoog — ${r.top3[0].name} is duidelijke favoriet` :
    r.confidence > 0.2 ? "Gemiddeld — spannende race verwacht" :
                         "Laag — open race, verrassingen mogelijk";

  document.getElementById("f1-reasons").innerHTML = r.reasons.map(t => `<li>${t}</li>`).join("");
  document.getElementById("f1-result").classList.remove("hidden");
  if (window.plausible) window.plausible("F1 Prediction", { props: { race: r.race.name } });
}

// ── Run WK wedstrijd voorspelling ────────────────────────────────────────────
function runWKPrediction() {
  const thuisId = document.getElementById("wk-home-team").value;
  const uitId   = document.getElementById("wk-away-team").value;
  if (thuisId === uitId) { alert("Kies twee verschillende landen."); return; }

  const r = voorspelWK(thuisId, uitId);
  if (!r) return;

  document.getElementById("wk-r-home-name").textContent = `${r.thuis.vlag} ${r.thuis.naam}`;
  document.getElementById("wk-r-away-name").textContent = `${r.uit.vlag} ${r.uit.naam}`;
  document.getElementById("wk-r-score").textContent = `${r.predThuis} – ${r.predUit}`;
  document.getElementById("wk-r-home-name-2").textContent = r.thuis.naam;
  document.getElementById("wk-r-away-name-2").textContent = r.uit.naam;

  document.getElementById("wk-r-prob-home").textContent = pct(r.kansen.thuis);
  document.getElementById("wk-r-prob-draw").textContent = pct(r.kansen.gelijk);
  document.getElementById("wk-r-prob-away").textContent = pct(r.kansen.uit);
  document.getElementById("wk-r-prob-home-fill").style.width = pct(r.kansen.thuis);
  document.getElementById("wk-r-prob-draw-fill").style.width = pct(r.kansen.gelijk);
  document.getElementById("wk-r-prob-away-fill").style.width = pct(r.kansen.uit);

  document.getElementById("wk-r-reasons").innerHTML = r.redenen.map(t => `<li>${t}</li>`).join("");

  document.getElementById("wk-r-rankings").innerHTML = `
    <div class="stat-row">
      <span>${r.thuis.vlag} ${r.thuis.naam}</span>
      <span style="font-weight:600;color:var(--primary)">#${r.thuis.fifaRang}</span>
    </div>
    <div class="stat-row">
      <span>${r.uit.vlag} ${r.uit.naam}</span>
      <span style="font-weight:600;color:var(--primary)">#${r.uit.fifaRang}</span>
    </div>`;

  document.getElementById("wk-r-form").innerHTML = `
    <div style="margin-bottom:8px">
      <strong>${r.thuis.naam}</strong><br>
      <div style="margin-top:4px">${renderPills(r.thuis.vorm)}</div>
    </div>
    <div>
      <strong>${r.uit.naam}</strong><br>
      <div style="margin-top:4px">${renderPills(r.uit.vorm)}</div>
    </div>`;

  document.getElementById("wk-r-conf-fill").style.width = `${Math.round(r.vertrouwen * 100)}%`;
  document.getElementById("wk-r-conf-text").textContent =
    r.vertrouwen > 0.66 ? "Hoog — duidelijke favoriet" :
    r.vertrouwen > 0.33 ? "Gemiddeld — leunt één kant op" :
                          "Laag — toss-up, beide kanten mogelijk";

  document.getElementById("wk-result").classList.remove("hidden");
  if (window.plausible) window.plausible("WK Prediction", { props: { match: `${r.thuis.naam} vs ${r.uit.naam}` } });
}

// ── Run WK groep simulatie ────────────────────────────────────────────────────
function runWKGroep() {
  const groepKey = document.getElementById("wk-group-select").value;
  const resultaat = simuleerGroep(groepKey);
  if (!resultaat) return;

  // Standentabel
  const medailles = ["🥇", "🥈", "🥉", "4️⃣"];
  document.getElementById("wk-standings-table").innerHTML = `
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      <thead>
        <tr style="color:var(--muted);font-size:12px;text-transform:uppercase;letter-spacing:0.05em">
          <th style="padding:4px 8px;text-align:left">#</th>
          <th style="padding:4px 8px;text-align:left">Land</th>
          <th style="padding:4px 8px;text-align:center" title="Gespeeld">G</th>
          <th style="padding:4px 8px;text-align:center" title="Gescoord">GV</th>
          <th style="padding:4px 8px;text-align:center" title="Tegendoelpunten">GT</th>
          <th style="padding:4px 8px;text-align:center" title="Punten">Pts</th>
        </tr>
      </thead>
      <tbody>
        ${resultaat.stand.map((s, i) => `
          <tr style="border-top:1px solid var(--border);${i < 2 ? "background:rgba(16,185,129,0.07);" : ""}">
            <td style="padding:7px 8px;font-size:1.1em">${medailles[i]}</td>
            <td style="padding:7px 8px;font-weight:${i < 2 ? 600 : 400}">
              ${s.team.vlag} ${s.team.naam}
              ${s.team.gastland ? '<span style="font-size:11px;color:var(--muted)"> (gastland)</span>' : ""}
            </td>
            <td style="padding:7px 8px;text-align:center;color:var(--muted)">${s.gespeeld}</td>
            <td style="padding:7px 8px;text-align:center">${s.gv}</td>
            <td style="padding:7px 8px;text-align:center">${s.gt}</td>
            <td style="padding:7px 8px;text-align:center;font-weight:700;color:var(--primary);font-size:1.05em">${s.pts}</td>
          </tr>`).join("")}
      </tbody>
    </table>
    <p style="font-size:12px;color:var(--muted);margin:8px 0 0">
      ✅ Top 2 gaat door · beste nummers 3 maken ook kans
    </p>`;

  // Wedstrijduitslagen
  document.getElementById("wk-group-matches").innerHTML = resultaat.wedstrijden.map(w => `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 4px;border-bottom:1px solid var(--border);font-size:14px">
      <span style="flex:1;text-align:right">${w.resultaat.thuis.vlag} ${w.resultaat.thuis.naam}</span>
      <span style="margin:0 12px;font-size:1.2em;font-weight:700;color:var(--text);min-width:40px;text-align:center">
        ${w.resultaat.predThuis}–${w.resultaat.predUit}
      </span>
      <span style="flex:1">${w.resultaat.uit.vlag} ${w.resultaat.uit.naam}</span>
    </div>`).join("");

  document.getElementById("wk-group-result").classList.remove("hidden");
  if (window.plausible) window.plausible("WK Groep Sim", { props: { groep: groepKey } });
}

// ── Copy helpers ──────────────────────────────────────────────────────────────
function copyForScorito() {
  const homeId = Number(document.getElementById("home-team").value);
  const awayId = Number(document.getElementById("away-team").value);
  const h = _teamMap[homeId];
  const a = _teamMap[awayId];
  const h2h = getH2HById(_data, homeId, awayId);
  const r = predict(h, a, h2h);
  const text = `${h.name} ${r.predHome}-${r.predAway} ${a.name}`;
  navigator.clipboard.writeText(text).then(() => flashBtn("copy-btn", "Gekopieerd ✓", "Kopieer voor Scorito"));
}

function copyF1ForScorito() {
  const raceId = document.getElementById("f1-race").value;
  const r = predictF1(raceId, _f1Data);
  if (!_f1Data) return;
  if (!r) return;
  const text = `F1 ${r.race.name}: 1. ${r.top3[0].name} 2. ${r.top3[1].name} 3. ${r.top3[2].name}`;
  navigator.clipboard.writeText(text).then(() => flashBtn("f1-copy-btn", "Gekopieerd ✓", "Kopieer voor Scorito poule"));
}

function copyWKForScorito() {
  const thuisId = document.getElementById("wk-home-team").value;
  const uitId   = document.getElementById("wk-away-team").value;
  const r = voorspelWK(thuisId, uitId);
  if (!r) return;
  const text = `WK: ${r.thuis.vlag} ${r.thuis.naam} ${r.predThuis}-${r.predUit} ${r.uit.vlag} ${r.uit.naam}`;
  navigator.clipboard.writeText(text).then(() => flashBtn("wk-copy-btn", "Gekopieerd ✓", "Kopieer voor Scorito"));
}

function copyWKGroepForScorito() {
  const groepKey = document.getElementById("wk-group-select").value;
  const resultaat = simuleerGroep(groepKey);
  if (!resultaat) return;
  const regels = resultaat.stand.map((s, i) => `${i + 1}. ${s.team.vlag} ${s.team.naam} — ${s.pts} pts (${s.gv}-${s.gt})`);
  const text = `WK 2026 Groep ${groepKey} voorspelling:\n${regels.join("\n")}`;
  navigator.clipboard.writeText(text).then(() => flashBtn("wk-group-copy-btn", "Gekopieerd ✓", "Kopieer eindstand voor Scorito"));
}

function flashBtn(id, tempText, origText) {
  const btn = document.getElementById(id);
  btn.textContent = tempText;
  setTimeout(() => { btn.textContent = origText; }, 1500);
}

// ── Upcoming fixtures panel ───────────────────────────────────────────────────
function renderUpcoming(upcoming) {
  const section = document.createElement("section");
  section.className = "card info";
  section.innerHTML = `
    <h2>Aankomende wedstrijden</h2>
    <div class="upcoming-list">
      ${upcoming.slice(0, 10).map(f => `
        <div class="upcoming-row" data-home="${f.homeId}" data-away="${f.awayId}">
          <span class="upcoming-date">${new Date(f.date).toLocaleDateString("nl-NL", { weekday:"short", day:"numeric", month:"short" })}</span>
          <span class="upcoming-match">${f.homeName} – ${f.awayName}</span>
          <button class="ghost small" onclick="selectFixture(${f.homeId}, ${f.awayId})">Voorspel</button>
        </div>
      `).join("")}
    </div>`;
  const extras = document.getElementById("eredivisie-extras");
  extras.innerHTML = "";
  extras.appendChild(section);
}

function selectFixture(homeId, awayId) {
  document.getElementById("home-team").value = homeId;
  document.getElementById("away-team").value = awayId;
  runPrediction();
  document.getElementById("predictor").scrollIntoView({ behavior: "smooth" });
}

// ── Main init ─────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  initCookieBanner();
  initLeagueTabs();
  await initEredivisie();
  initF1();
  initWK();
});
