// PouleProff — WK 2026 data & prediction engine
// Officiële groepsindeling (FIFA loting 5 december 2025)
// Statistieken gebaseerd op FIFA-ranking + recente kwalificatievorm

// ── Officiële WK 2026 groepen ─────────────────────────────────────────────────
// A: Mexico, Zuid-Afrika, Zuid-Korea, Tsjechië
// B: Canada, Bosnië & Hercegovina, Qatar, Zwitserland
// C: Brazilië, Marokko, Haïti, Schotland
// D: VS, Paraguay, Australië, Turkije
// E: Duitsland, Curaçao, Ivoorkust, Ecuador
// F: Nederland, Japan, Zweden, Tunesië
// G: België, Egypte, Iran, Nieuw-Zeeland
// H: Spanje, Kaapverdië, Saoedi-Arabië, Uruguay
// I: Frankrijk, Senegal, Irak, Noorwegen
// J: Argentinië, Algerije, Oostenrijk, Jordanië
// K: Portugal, DR Congo, Oezbekistan, Colombia
// L: Engeland, Kroatië, Ghana, Panama

const WK_TEAMS = {
  // ── Groep A ──
  mexico:       { id:"mexico",       naam:"Mexico",              vlag:"🇲🇽", groep:"A", fifaRang:15, sterkte:73, vorm:["W","W","D","W","D"], aanval:1.9, verdediging:1.0, gastland:true  },
  zuidafrika:   { id:"zuidafrika",   naam:"Zuid-Afrika",         vlag:"🇿🇦", groep:"A", fifaRang:62, sterkte:54, vorm:["W","D","L","W","D"], aanval:1.3, verdediging:1.4, gastland:false },
  zuidkorea:    { id:"zuidkorea",    naam:"Zuid-Korea",          vlag:"🇰🇷", groep:"A", fifaRang:24, sterkte:68, vorm:["W","W","D","W","L"], aanval:1.8, verdediging:1.1, gastland:false },
  tsjechie:     { id:"tsjechie",     naam:"Tsjechië",            vlag:"🇨🇿", groep:"A", fifaRang:36, sterkte:63, vorm:["W","D","W","L","W"], aanval:1.6, verdediging:1.2, gastland:false },

  // ── Groep B ──
  canada:       { id:"canada",       naam:"Canada",              vlag:"🇨🇦", groep:"B", fifaRang:17, sterkte:72, vorm:["W","W","D","W","W"], aanval:2.0, verdediging:1.0, gastland:true  },
  bosnie:       { id:"bosnie",       naam:"Bosnië & Hercegovina",vlag:"🇧🇦", groep:"B", fifaRang:61, sterkte:56, vorm:["W","D","W","D","W"], aanval:1.4, verdediging:1.3, gastland:false },
  qatar:        { id:"qatar",        naam:"Qatar",               vlag:"🇶🇦", groep:"B", fifaRang:68, sterkte:52, vorm:["D","W","L","D","W"], aanval:1.2, verdediging:1.4, gastland:false },
  zwitserland:  { id:"zwitserland",  naam:"Zwitserland",         vlag:"🇨🇭", groep:"B", fifaRang:20, sterkte:70, vorm:["W","D","W","W","D"], aanval:1.8, verdediging:1.0, gastland:false },

  // ── Groep C ──
  brazilie:     { id:"brazilie",     naam:"Brazilië",            vlag:"🇧🇷", groep:"C", fifaRang:5,  sterkte:89, vorm:["W","W","W","D","W"], aanval:2.5, verdediging:0.7, gastland:false },
  marokko:      { id:"marokko",      naam:"Marokko",             vlag:"🇲🇦", groep:"C", fifaRang:14, sterkte:75, vorm:["W","D","W","W","D"], aanval:1.8, verdediging:0.8, gastland:false },
  haiti:        { id:"haiti",        naam:"Haïti",               vlag:"🇭🇹", groep:"C", fifaRang:88, sterkte:39, vorm:["L","L","D","W","L"], aanval:0.9, verdediging:1.8, gastland:false },
  schotland:    { id:"schotland",    naam:"Schotland",           vlag:"🏴󠁧󠁢󠁳󠁣󠁴󠁿", groep:"C", fifaRang:35, sterkte:62, vorm:["W","D","W","D","L"], aanval:1.5, verdediging:1.2, gastland:false },

  // ── Groep D ──
  vs:           { id:"vs",           naam:"Verenigde Staten",    vlag:"🇺🇸", groep:"D", fifaRang:16, sterkte:74, vorm:["W","W","D","W","L"], aanval:1.9, verdediging:1.1, gastland:true  },
  paraguay:     { id:"paraguay",     naam:"Paraguay",            vlag:"🇵🇾", groep:"D", fifaRang:57, sterkte:55, vorm:["D","W","L","W","D"], aanval:1.2, verdediging:1.4, gastland:false },
  australie:    { id:"australie",    naam:"Australië",           vlag:"🇦🇺", groep:"D", fifaRang:23, sterkte:66, vorm:["W","D","W","L","W"], aanval:1.6, verdediging:1.2, gastland:false },
  turkije:      { id:"turkije",      naam:"Turkije",             vlag:"🇹🇷", groep:"D", fifaRang:26, sterkte:67, vorm:["W","W","D","D","W"], aanval:1.7, verdediging:1.1, gastland:false },

  // ── Groep E ──
  duitsland:    { id:"duitsland",    naam:"Duitsland",           vlag:"🇩🇪", groep:"E", fifaRang:12, sterkte:83, vorm:["W","W","D","W","W"], aanval:2.2, verdediging:0.9, gastland:false },
  curacao:      { id:"curacao",      naam:"Curaçao",             vlag:"🇨🇼", groep:"E", fifaRang:81, sterkte:43, vorm:["D","W","D","L","W"], aanval:1.1, verdediging:1.6, gastland:false },
  ivoorkust:    { id:"ivoorkust",    naam:"Ivoorkust",           vlag:"🇨🇮", groep:"E", fifaRang:48, sterkte:61, vorm:["W","L","W","D","W"], aanval:1.5, verdediging:1.3, gastland:false },
  ecuador:      { id:"ecuador",      naam:"Ecuador",             vlag:"🇪🇨", groep:"E", fifaRang:32, sterkte:64, vorm:["W","D","W","L","W"], aanval:1.6, verdediging:1.2, gastland:false },

  // ── Groep F ──
  nederland:    { id:"nederland",    naam:"Nederland",           vlag:"🇳🇱", groep:"F", fifaRang:7,  sterkte:84, vorm:["W","W","D","W","W"], aanval:2.2, verdediging:0.8, gastland:false },
  japan:        { id:"japan",        naam:"Japan",               vlag:"🇯🇵", groep:"F", fifaRang:18, sterkte:73, vorm:["W","W","W","D","W"], aanval:2.0, verdediging:0.9, gastland:false },
  zweden:       { id:"zweden",       naam:"Zweden",              vlag:"🇸🇪", groep:"F", fifaRang:28, sterkte:65, vorm:["W","D","W","D","W"], aanval:1.6, verdediging:1.1, gastland:false },
  tunesie:      { id:"tunesie",      naam:"Tunesië",             vlag:"🇹🇳", groep:"F", fifaRang:34, sterkte:60, vorm:["D","W","L","W","D"], aanval:1.3, verdediging:1.3, gastland:false },

  // ── Groep G ──
  belgie:       { id:"belgie",       naam:"België",              vlag:"🇧🇪", groep:"G", fifaRang:3,  sterkte:83, vorm:["W","W","W","D","W"], aanval:2.3, verdediging:0.8, gastland:false },
  egypte:       { id:"egypte",       naam:"Egypte",              vlag:"🇪🇬", groep:"G", fifaRang:33, sterkte:62, vorm:["W","D","L","W","D"], aanval:1.4, verdediging:1.2, gastland:false },
  iran:         { id:"iran",         naam:"Iran",                vlag:"🇮🇷", groep:"G", fifaRang:22, sterkte:66, vorm:["W","D","W","D","L"], aanval:1.5, verdediging:1.2, gastland:false },
  nieuwzeeland: { id:"nieuwzeeland", naam:"Nieuw-Zeeland",       vlag:"🇳🇿", groep:"G", fifaRang:96, sterkte:45, vorm:["D","L","W","D","L"], aanval:1.0, verdediging:1.7, gastland:false },

  // ── Groep H ──
  spanje:       { id:"spanje",       naam:"Spanje",              vlag:"🇪🇸", groep:"H", fifaRang:2,  sterkte:91, vorm:["W","W","W","W","D"], aanval:2.6, verdediging:0.6, gastland:false },
  kaapverdie:   { id:"kaapverdie",   naam:"Kaapverdië",          vlag:"🇨🇻", groep:"H", fifaRang:73, sterkte:48, vorm:["W","D","L","W","D"], aanval:1.2, verdediging:1.4, gastland:false },
  saoediarabie: { id:"saoediarabie", naam:"Saoedi-Arabië",       vlag:"🇸🇦", groep:"H", fifaRang:56, sterkte:58, vorm:["W","L","D","W","W"], aanval:1.5, verdediging:1.3, gastland:false },
  uruguay:      { id:"uruguay",      naam:"Uruguay",             vlag:"🇺🇾", groep:"H", fifaRang:13, sterkte:77, vorm:["W","D","W","W","D"], aanval:1.9, verdediging:0.9, gastland:false },

  // ── Groep I ──
  frankrijk:    { id:"frankrijk",    naam:"Frankrijk",           vlag:"🇫🇷", groep:"I", fifaRang:2,  sterkte:93, vorm:["W","W","W","W","D"], aanval:2.7, verdediging:0.6, gastland:false },
  senegal:      { id:"senegal",      naam:"Senegal",             vlag:"🇸🇳", groep:"I", fifaRang:19, sterkte:72, vorm:["W","D","W","L","W"], aanval:1.8, verdediging:0.9, gastland:false },
  irak:         { id:"irak",         naam:"Irak",                vlag:"🇮🇶", groep:"I", fifaRang:58, sterkte:50, vorm:["D","W","L","D","L"], aanval:1.1, verdediging:1.5, gastland:false },
  noorwegen:    { id:"noorwegen",    naam:"Noorwegen",           vlag:"🇳🇴", groep:"I", fifaRang:29, sterkte:67, vorm:["W","W","D","W","L"], aanval:1.9, verdediging:1.0, gastland:false },

  // ── Groep J ──
  argentinie:   { id:"argentinie",   naam:"Argentinië",          vlag:"🇦🇷", groep:"J", fifaRang:1,  sterkte:95, vorm:["W","W","W","D","W"], aanval:2.6, verdediging:0.6, gastland:false },
  algerije:     { id:"algerije",     naam:"Algerije",            vlag:"🇩🇿", groep:"J", fifaRang:41, sterkte:61, vorm:["D","W","W","L","D"], aanval:1.4, verdediging:1.3, gastland:false },
  oostenrijk:   { id:"oostenrijk",   naam:"Oostenrijk",          vlag:"🇦🇹", groep:"J", fifaRang:30, sterkte:66, vorm:["W","W","D","W","D"], aanval:1.7, verdediging:1.1, gastland:false },
  jordanie:     { id:"jordanie",     naam:"Jordanië",            vlag:"🇯🇴", groep:"J", fifaRang:63, sterkte:50, vorm:["D","W","D","L","W"], aanval:1.2, verdediging:1.4, gastland:false },

  // ── Groep K ──
  portugal:     { id:"portugal",     naam:"Portugal",            vlag:"🇵🇹", groep:"K", fifaRang:6,  sterkte:87, vorm:["W","W","W","D","W"], aanval:2.5, verdediging:0.7, gastland:false },
  drcongo:      { id:"drcongo",      naam:"DR Congo",            vlag:"🇨🇩", groep:"K", fifaRang:50, sterkte:55, vorm:["D","W","L","W","D"], aanval:1.3, verdediging:1.4, gastland:false },
  oezbekistan:  { id:"oezbekistan",  naam:"Oezbekistan",         vlag:"🇺🇿", groep:"K", fifaRang:53, sterkte:53, vorm:["W","D","W","L","D"], aanval:1.2, verdediging:1.4, gastland:false },
  colombia:     { id:"colombia",     naam:"Colombia",            vlag:"🇨🇴", groep:"K", fifaRang:11, sterkte:78, vorm:["W","W","D","W","D"], aanval:2.0, verdediging:0.9, gastland:false },

  // ── Groep L ──
  engeland:     { id:"engeland",     naam:"Engeland",            vlag:"🏴󠁧󠁢󠁥󠁮󠁧󠁿", groep:"L", fifaRang:4,  sterkte:85, vorm:["W","W","D","W","W"], aanval:2.3, verdediging:0.8, gastland:false },
  kroatie:      { id:"kroatie",      naam:"Kroatië",             vlag:"🇭🇷", groep:"L", fifaRang:10, sterkte:78, vorm:["W","D","W","L","W"], aanval:1.8, verdediging:1.0, gastland:false },
  ghana:        { id:"ghana",        naam:"Ghana",               vlag:"🇬🇭", groep:"L", fifaRang:60, sterkte:56, vorm:["W","D","L","W","D"], aanval:1.4, verdediging:1.3, gastland:false },
  panama:       { id:"panama",       naam:"Panama",              vlag:"🇵🇦", groep:"L", fifaRang:44, sterkte:55, vorm:["D","W","L","W","D"], aanval:1.2, verdediging:1.4, gastland:false },
};

const WK_GROEPEN = {
  A: ["mexico","zuidafrika","zuidkorea","tsjechie"],
  B: ["canada","bosnie","qatar","zwitserland"],
  C: ["brazilie","marokko","haiti","schotland"],
  D: ["vs","paraguay","australie","turkije"],
  E: ["duitsland","curacao","ivoorkust","ecuador"],
  F: ["nederland","japan","zweden","tunesie"],
  G: ["belgie","egypte","iran","nieuwzeeland"],
  H: ["spanje","kaapverdie","saoediarabie","uruguay"],
  I: ["frankrijk","senegal","irak","noorwegen"],
  J: ["argentinie","algerije","oostenrijk","jordanie"],
  K: ["portugal","drcongo","oezbekistan","colombia"],
  L: ["engeland","kroatie","ghana","panama"],
};

// ── WK Prediction engine ──────────────────────────────────────────────────────
function voorspelWK(thuisId, uitId) {
  const t = WK_TEAMS[thuisId];
  const u = WK_TEAMS[uitId];
  if (!t || !u) return null;

  const tVorm = wkFormScore(t.vorm);
  const uVorm = wkFormScore(u.vorm);

  // Verwachte doelpunten (xG)
  let xgThuis = (t.aanval * 0.55) + ((1 - Math.min(u.verdediging / 2.5, 1)) * 1.5 * 0.45);
  let xgUit   = (u.aanval * 0.55) + ((1 - Math.min(t.verdediging / 2.5, 1)) * 1.5 * 0.45);

  // Vorm-modifier
  xgThuis *= (0.80 + tVorm * 0.40);
  xgUit   *= (0.80 + uVorm * 0.40);

  // Gastland bonus (Noord-Amerika)
  if (t.gastland) xgThuis *= 1.12;
  if (u.gastland) xgUit   *= 1.12;

  const predThuis = Math.max(0, Math.round(xgThuis));
  const predUit   = Math.max(0, Math.round(xgUit));

  // Kansen
  const verschil  = (t.sterkte + (t.gastland ? 5 : 0)) - (u.sterkte + (u.gastland ? 5 : 0));
  const thuisWinP = 1 / (1 + Math.exp(-verschil / 12));
  const uitWinP   = 1 / (1 + Math.exp( verschil / 12));
  const gelijkRaw = 0.28 - Math.abs(verschil) / 100;
  const gelijkP   = Math.max(0.08, gelijkRaw);
  const totaal    = thuisWinP + uitWinP + gelijkP;
  const kansen    = { thuis: thuisWinP/totaal, gelijk: gelijkP/totaal, uit: uitWinP/totaal };

  const top        = Math.max(kansen.thuis, kansen.gelijk, kansen.uit);
  const vertrouwen = Math.min(1, (top - 0.33) / 0.45);

  // Redenen
  const redenen = [];
  const rangVerschil = u.fifaRang - t.fifaRang;
  if (rangVerschil > 15)
    redenen.push(`${t.naam} staat aanzienlijk hoger op de FIFA-ranking (#${t.fifaRang} vs #${u.fifaRang}).`);
  else if (rangVerschil < -15)
    redenen.push(`${u.naam} staat aanzienlijk hoger op de FIFA-ranking (#${u.fifaRang} vs #${t.fifaRang}).`);
  else
    redenen.push(`Vergelijkbare FIFA-ranking: ${t.naam} #${t.fifaRang} vs ${u.naam} #${u.fifaRang}.`);

  if (tVorm > uVorm + 0.15) redenen.push(`${t.naam} is in betere WK-kwalificatievorm.`);
  else if (uVorm > tVorm + 0.15) redenen.push(`${u.naam} is in betere WK-kwalificatievorm.`);
  else redenen.push(`Beide ploegen hebben vergelijkbare recente vorm.`);

  if (t.aanval > u.aanval + 0.3) redenen.push(`${t.naam} scoort meer per wedstrijd (${t.aanval.toFixed(1)} vs ${u.aanval.toFixed(1)}).`);
  if (u.aanval > t.aanval + 0.3) redenen.push(`${u.naam} scoort meer per wedstrijd (${u.aanval.toFixed(1)} vs ${t.aanval.toFixed(1)}).`);
  if (t.gastland) redenen.push(`🏟️ ${t.naam} speelt op eigen bodem — gastland-boost van +12%.`);
  if (u.gastland) redenen.push(`🏟️ ${u.naam} speelt op eigen bodem — gastland-boost van +12%.`);

  return { predThuis, predUit, xgThuis, xgUit, kansen, vertrouwen, redenen, thuis: t, uit: u };
}

// ── Groepsfase simulatie ─────────────────────────────────────────────────────
function simuleerGroep(groepKey) {
  const teamIds = WK_GROEPEN[groepKey];
  if (!teamIds) return null;

  const stand = {};
  teamIds.forEach(id => {
    stand[id] = { id, team: WK_TEAMS[id], pts: 0, gv: 0, gt: 0, gs: 0, gespeeld: 0 };
  });

  const wedstrijden = [];
  for (let i = 0; i < teamIds.length; i++) {
    for (let j = i + 1; j < teamIds.length; j++) {
      const r = voorspelWK(teamIds[i], teamIds[j]);
      if (!r) continue;
      const tid = teamIds[i], uid = teamIds[j];
      wedstrijden.push({ thuis: tid, uit: uid, resultaat: r });

      stand[tid].gespeeld++; stand[uid].gespeeld++;
      stand[tid].gv += r.predThuis; stand[tid].gt += r.predUit;
      stand[uid].gv += r.predUit;  stand[uid].gt += r.predThuis;
      stand[tid].gs += r.predThuis - r.predUit;
      stand[uid].gs += r.predUit - r.predThuis;

      if (r.predThuis > r.predUit)       { stand[tid].pts += 3; }
      else if (r.predThuis < r.predUit)  { stand[uid].pts += 3; }
      else { stand[tid].pts += 1; stand[uid].pts += 1; }
    }
  }

  const gesorteerd = Object.values(stand).sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (b.gs  !== a.gs)  return b.gs  - a.gs;
    return b.gv - a.gv;
  });

  return { stand: gesorteerd, wedstrijden };
}

// ── Hulpfuncties ─────────────────────────────────────────────────────────────
function wkFormScore(vorm) {
  const pts = vorm.reduce((s, r) => s + (r === "W" ? 3 : r === "D" ? 1 : 0), 0);
  return pts / 15;
}
