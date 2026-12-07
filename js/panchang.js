"use strict";
/* ================= Telugu Panchangam (offline, computed) ================= */
// Sun & Moon from Meeus (low-precision series, ~0.01°), Lahiri ayanamsa, amanta months, sunrise-based (udaya) tithi.
// Sunrise for the user's location (if they allow it), else Hyderabad.
const PN = (() => {
  const R = Math.PI / 180, sn = x => Math.sin(x * R), cs = x => Math.cos(x * R), n360 = x => (x % 360 + 360) % 360;
  const HYD = { lat: 17.385, lon: 78.487 };
  const jd = ms => ms / 864e5 + 2440587.5, ms = j => (j - 2440587.5) * 864e5;
  function sun(j) {
    const T = (j - 2451545 + 69 / 86400) / 36525, M = 357.52911 + 35999.05029 * T;
    return n360(280.46646 + 36000.76983 * T + (1.914602 - .004817 * T) * sn(M) + .019993 * sn(2 * M) + .000289 * sn(3 * M) - .00569 - .00478 * sn(125.04 - 1934.136 * T) + .0018 * sn(297.85 + 445267.1115 * T));
  }
  const MT = [[6288774,0,0,1,0],[1274027,2,0,-1,0],[658314,2,0,0,0],[213618,0,0,2,0],[-185116,0,1,0,0],[-114332,0,0,0,2],[58793,2,0,-2,0],[57066,2,-1,-1,0],[53322,2,0,1,0],[45758,2,-1,0,0],[-40923,0,1,-1,0],[-34720,1,0,0,0],[-30383,0,1,1,0],[15327,2,0,0,-2],[-12528,0,0,1,2],[10980,0,0,1,-2],[10675,4,0,-1,0],[10034,0,0,3,0],[8548,4,0,-2,0],[-7888,2,1,-1,0],[-6766,2,1,0,0],[-5163,1,0,-1,0],[4987,1,1,0,0],[4036,2,-1,1,0],[3994,2,0,2,0],[3861,4,0,0,0],[3665,2,0,-3,0],[-2689,0,1,-2,0],[-2602,2,0,-1,2],[2390,2,-1,-2,0],[-2348,1,0,1,0],[2236,2,-2,0,0],[-2120,0,1,2,0],[-2069,0,2,0,0],[2048,2,-2,-1,0],[-1773,2,0,1,-2],[-1595,2,0,0,2],[1215,4,-1,-1,0],[-1110,0,0,2,2],[-892,3,0,-1,0],[-810,2,1,1,0],[759,4,-1,-2,0],[-713,0,2,-1,0],[-700,2,2,-1,0],[691,2,1,-2,0],[596,2,-1,0,-2],[549,4,0,1,0],[537,0,0,4,0],[520,4,-1,0,0],[-487,1,0,-2,0],[-399,2,1,0,-2],[-381,0,0,2,-2],[351,1,1,1,0],[-340,3,0,-2,0],[330,4,0,-3,0],[327,2,-1,2,0],[-323,0,2,1,0],[299,1,1,-1,0],[294,2,0,3,0]];
  function moon(j) {
    const T = (j - 2451545 + 69 / 86400) / 36525, L = 218.3164477 + 481267.88123421 * T, D = 297.8501921 + 445267.1114034 * T,
      M = 357.5291092 + 35999.0502909 * T, Mp = 134.9633964 + 477198.8675055 * T, F = 93.272095 + 483202.0175233 * T, E = 1 - .002516 * T;
    let s = 3958 * sn(119.75 + 131.849 * T) + 1962 * sn(L - F) + 318 * sn(53.09 + 479264.29 * T);
    for (const [c, d, m, mp, f] of MT) s += c * Math.pow(E, Math.abs(m)) * sn(d * D + m * M + mp * Mp + f * F);
    return n360(L + s / 1e6 - .00478 * sn(125.04 - 1934.136 * T));
  }
  const aya = j => 23.857 + (j - 2451545) / 365.25 * .013969;           // Lahiri, 50.29″/yr
  const sid = (f, j) => n360(f(j) - aya(j));
  const elong = j => n360(moon(j) - sun(j));
  // first moment after j0 where f crosses a multiple of `step` (f increasing, wraps at 360)
  function next(f, step, j0) {
    const rem = step - f(j0) % step;                                     // degrees still to go, (0, step]
    let a = j0, fa = f(j0), acc = 0;
    for (;;) {
      const b = a + .25, inc = n360(f(b) - fa);
      if (acc + inc >= rem) { let lo = a, hi = b; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; acc + n360(f(m) - fa) >= rem ? hi = m : lo = m; } return hi; }
      acc += inc; a = b; fa = f(b);
    }
  }
  // last new moon at or before j
  function newMoon(j) { let a = j - 31; let nm = next(elong, 360, a); while (true) { const n2 = next(elong, 360, nm + .5); if (n2 > j) return nm; nm = n2; } }
  function sunrise(d, { lat: LAT, lon: LON }, set) {                    // d: local Date (any time that day) → ms of sunrise (or sunset) at that place
    const j0 = Math.floor(jd(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12))) - LON / 360;
    let t = j0 + (set ? .25 : -.25);
    for (let i = 0; i < 3; i++) {
      const T = (t - 2451545) / 36525, ls = sun(t), e = 23.439 - .013 * T, dec = Math.asin(sn(e) * sn(ls)) / R,
        ra = n360(Math.atan2(cs(e) * sn(ls), cs(ls)) / R), gm = n360(280.46061837 + 360.98564736629 * (t - 2451545)),
        H = Math.acos((sn(-.833) - sn(LAT) * sn(dec)) / (cs(LAT) * cs(dec))) / R;
      t += ((n360(ra + (set ? H : -H) - LON - gm + 180) - 180) / 360) * .99727;
    }
    return ms(t);
  }
  const SAM = "ప్రభవ విభవ శుక్ల ప్రమోదూత ప్రజోత్పత్తి ఆంగీరస శ్రీముఖ భావ యువ ధాత ఈశ్వర బహుధాన్య ప్రమాది విక్రమ వృష చిత్రభాను స్వభాను తారణ పార్థివ వ్యయ సర్వజిత్ సర్వధారి విరోధి వికృతి ఖర నందన విజయ జయ మన్మథ దుర్ముఖి హేవిళంబి విళంబి వికారి శార్వరి ప్లవ శుభకృత్ శోభకృత్ క్రోధి విశ్వావసు పరాభవ ప్లవంగ కీలక సౌమ్య సాధారణ విరోధికృత్ పరీధావి ప్రమాదీచ ఆనంద రాక్షస నల పింగళ కాళయుక్తి సిద్ధార్థి రౌద్రి దుర్మతి దుందుభి రుధిరోద్గారి రక్తాక్షి క్రోధన అక్షయ".split(" "),
    MASA = "చైత్ర వైశాఖ జ్యేష్ఠ ఆషాఢ శ్రావణ భాద్రపద ఆశ్వయుజ కార్తీక మార్గశిర పుష్య మాఘ ఫాల్గుణ".split(" "),
    RITU = "వసంత గ్రీష్మ వర్ష శరత్ హేమంత శిశిర".split(" "),
    TITHI = "పాడ్యమి విదియ తదియ చవితి పంచమి షష్ఠి సప్తమి అష్టమి నవమి దశమి ఏకాదశి ద్వాదశి త్రయోదశి చతుర్దశి".split(" "),
    TITHI_S = "ప్రథమాయాం ద్వితీయాయాం తృతీయాయాం చతుర్థ్యాం పంచమ్యాం షష్ఠ్యాం సప్తమ్యాం అష్టమ్యాం నవమ్యాం దశమ్యాం ఏకాదశ్యాం ద్వాదశ్యాం త్రయోదశ్యాం చతుర్దశ్యాం".split(" "),
    NAK = "అశ్విని భరణి కృత్తిక రోహిణి మృగశిర ఆర్ద్ర పునర్వసు పుష్యమి ఆశ్లేష మఖ పుబ్బ ఉత్తర హస్త చిత్త స్వాతి విశాఖ అనూరాధ జ్యేష్ఠ మూల పూర్వాషాఢ ఉత్తరాషాఢ శ్రవణం ధనిష్ఠ శతభిషం పూర్వాభాద్ర ఉత్తరాభాద్ర రేవతి".split(" "),
    YOGA = "విష్కంభ ప్రీతి ఆయుష్మాన్ సౌభాగ్య శోభన అతిగండ సుకర్మ ధృతి శూల గండ వృద్ధి ధ్రువ వ్యాఘాత హర్షణ వజ్ర సిద్ధి వ్యతీపాత వరీయాన్ పరిఘ శివ సిద్ధ సాధ్య శుభ శుక్ల బ్రహ్మ ఐంద్ర వైధృతి".split(" "),
    KAR = "బవ బాలవ కౌలవ తైతుల గరజ వణిజ విష్టి".split(" "),
    VARA = [["ఆదివారం", "భాను"], ["సోమవారం", "ఇందు"], ["మంగళవారం", "భౌమ"], ["బుధవారం", "సౌమ్య"], ["గురువారం", "బృహస్పతి"], ["శుక్రవారం", "భృగు"], ["శనివారం", "స్థిర"]];
  const RASI = "మేష వృషభ మిథున కర్కాటక సింహ కన్య తుల వృశ్చిక ధనుస్సు మకర కుంభ మీన".split(" ");
  // Festivals & vratams. Each is fixed by the tithi prevailing at its traditional time of day (kala):
  // u = sunrise (udaya), m = midday (madhyahna), a = afternoon (aparahna), p = dusk (pradosha), n = midnight (nishita), c = moonrise (~2½ h after sunset).
  const FEST = [[0, 0, "u", "ఉగాది"], [0, 8, "m", "శ్రీరామ నవమి"], [1, 2, "u", "అక్షయ తృతీయ"], [1, 24, "u", "హనుమాన్ జయంతి"], [3, 10, "u", "తొలి ఏకాదశి"], [3, 14, "u", "గురు పౌర్ణమి"],
    [4, 4, "u", "నాగ పంచమి"], [4, 14, "u", "శ్రావణ పౌర్ణమి · రాఖీ"], [4, 22, "n", "శ్రీ కృష్ణాష్టమి"], [5, 3, "m", "వినాయక చవితి"], [6, 0, "u", "దేవీ నవరాత్రులు ప్రారంభం"], [6, 9, "a", "విజయదశమి"],
    [6, 28, "u", "నరక చతుర్దశి"], [6, 29, "p", "దీపావళి"], [7, 14, "u", "కార్తీక పౌర్ణమి"], [10, 6, "u", "రథ సప్తమి"], [10, 28, "n", "మహా శివరాత్రి"], [11, 14, "p", "హోళీ పౌర్ణమి"],
    [10, 4, "u", "శ్రీ పంచమి"], [10, 10, "u", "భీష్మ ఏకాదశి"], [1, 13, "p", "నృసింహ జయంతి"], [5, 4, "m", "ఋషి పంచమి"], [5, 13, "u", "అనంత చతుర్దశి"],
    [5, 17, "c", "ఉండ్రాళ్ల తద్దె"], [5, 29, "a", "మహాలయ అమావాస్య"], [6, 7, "u", "దుర్గాష్టమి · సద్దుల బతుకమ్మ"], [6, 8, "u", "మహర్నవమి"], [6, 17, "c", "అట్ల తద్దె"],
    [7, 0, "u", "కార్తీక మాసం ప్రారంభం"], [7, 3, "u", "నాగుల చవితి"], [7, 11, "u", "క్షీరాబ్ది ద్వాదశి"], [8, 5, "u", "సుబ్రహ్మణ్య షష్ఠి"], [8, 10, "u", "గీతా జయంతి"], [8, 14, "p", "దత్త జయంతి"]];
  const VRAT = [[10, "u", "ఏకాదశి"], [25, "u", "ఏకాదశి"], [14, "u", "పౌర్ణమి"], [29, "u", "అమావాస్య"], [18, "c", "సంకష్టహర చతుర్థి"], [12, "p", "ప్రదోషం"], [27, "p", "ప్రదోషం"], [28, "n", "మాస శివరాత్రి"]];
  function festivals(j, jss, masa, adhika, wd, rs, sank) {
    const T = { u: j, m: (j + jss) / 2, a: j + (jss - j) * .7, p: jss + .05, n: (jss + j + 1) / 2 - .02, c: jss + .1 }, t0 = Math.floor(elong(j) / 12), tNext = Math.floor(elong(j + 1) / 12);
    const at = k => { const x = Math.floor(elong(T[k]) / 12); return [x, x < t0 ? (masa + 1) % 12 : masa, x < t0 ? false : adhika]; };
    // a sunrise-tithi that starts and ends between two sunrises (kshaya) is kept on the day it begins
    // other kalas: the first day whose kala falls in the tithi (if it spans two, the earlier day is observed)
    const hit = (tt, k) => { const [x] = at(k); return k === "u" ? x === tt || ((tt + 29) % 30 === t0 && (tt + 1) % 30 === tNext) : x === tt && Math.floor(elong(T[k] - 1) / 12) !== tt; };
    const f = [];
    const tPrev = Math.floor(elong(j - 1) / 12);          // tithi at yesterday's sunrise: a festival tithi spanning two sunrises is kept on the first day
    for (const [m, tt, k, name] of FEST) { const mm = k === "u" && (tt + 29) % 30 === t0 && tt === 0 ? (masa + 1) % 12 : at(k)[1]; if (mm === m && !at(k)[2] && hit(tt, k) && !(k === "u" && tPrev === tt)) f.push(name); }
    if (!adhika && masa === 3 && t0 <= 8) f.push("వారాహీ నవరాత్రులు");
    if (!adhika && masa === 4 && wd === 5 && t0 >= 7 && t0 <= 13) f.push("వరలక్ష్మీ వ్రతం");
    if (!adhika && masa === 7 && wd === 1) f.push("కార్తీక సోమవారం");
    if (!adhika && masa === 3 && wd === 0) f.push("ఆషాఢ బోనాలు");
    for (const [tt, k, name] of VRAT) if (hit(tt, k) && !f.includes(name) && !(name === "ఏకాదశి" && f.some(x => /ఏకాదశి/.test(x)))) f.push(tt === 10 && rs === 8 ? "వైకుంఠ ఏకాదశి" : name);
    const big = ["మహా శివరాత్రి", "నరక చతుర్దశి", "దీపావళి", "మహాలయ అమావాస్య"]; if (f.some(x => big.includes(x))) for (const x of ["మాస శివరాత్రి", "అమావాస్య"]) f.includes(x) && f.splice(f.indexOf(x), 1);
    if (f.some(x => /పౌర్ణమి ·|గురు పౌర్ణమి|కార్తీక పౌర్ణమి|హోళీ/.test(x)) && f.includes("పౌర్ణమి")) f.splice(f.indexOf("పౌర్ణమి"), 1);
    if (sank >= 0) f.push(sank === 9 ? "మకర సంక్రాంతి · మకరజ్యోతి" : sank === 7 ? "వృశ్చిక సంక్రమణం · మండల కాలం ప్రారంభం" : sank === 8 ? "ధనుస్సు సంక్రమణం · ధనుర్మాసం ప్రారంభం" : RASI[sank] + " సంక్రమణం");
    // Sankranti festival days around Makara Sankranti: Bhogi the day before, Kanuma and Mukkanuma after
    const rAt = k => Math.floor(sid(sun, jss + k) / 30);
    if (rAt(1) === 9 && rAt(0) === 8) f.unshift("భోగి");
    if (rAt(-1) === 9 && rAt(-2) === 8) f.unshift("కనుమ");
    if (rAt(-2) === 9 && rAt(-3) === 8) f.unshift("ముక్కనుమ");
    // most important first: named festivals and the two Ayyappa sankrantis, then monthly vratams, then other sankramanams
    const rank = x => /వైకుంఠ|మకర సంక్రాంతి|దీపావళి/.test(x) ? -1 : FEST.some(e => e[3] === x) || /వరలక్ష్మీ|వారాహీ|మకర|మండల|వైకుంఠ|భోగి|కనుమ|ధనుర్మాసం|బోనాలు|కార్తీక సోమవారం/.test(x) ? 0 : /సంక్రమణం$/.test(x) ? 2 : 1;
    return [...new Set(f)].sort((a, b) => rank(a) - rank(b));
  }
  const tithiName = t => t === 14 ? "పౌర్ణమి" : t === 29 ? "అమావాస్య" : TITHI[t % 15];
  const tithiS = t => t === 14 ? "పూర్ణిమాయాం" : t === 29 ? "అమావాస్యాయాం" : TITHI_S[t % 15];
  const karName = k => k === 0 ? "కింస్తుఘ్న" : k === 57 ? "శకుని" : k === 58 ? "చతుష్పాద" : k === 59 ? "నాగవ" : KAR[(k - 1) % 7];

  // English display names, zipped with the Telugu lists above. The app keeps Telugu values (festival logic matches on them)
  // and translates only what it shows when its language is English: PN.en("కార్తీక") → "Kartika".
  const EN = {}, zip = (te, en) => te.forEach((w, i) => { EN[w] = en[i]; });
  zip(SAM, "Prabhava Vibhava Shukla Pramoduta Prajotpatti Angirasa Shrimukha Bhava Yuva Dhatu Ishvara Bahudhanya Pramadi Vikrama Vrisha Chitrabhanu Svabhanu Tarana Parthiva Vyaya Sarvajit Sarvadhari Virodhi Vikriti Khara Nandana Vijaya Jaya Manmatha Durmukhi Hevilambi Vilambi Vikari Sharvari Plava Shubhakrit Shobhakrit Krodhi Vishvavasu Parabhava Plavanga Kilaka Saumya Sadharana Virodhikrit Paridhavi Pramadicha Ananda Rakshasa Nala Pingala Kalayukti Siddharthi Raudri Durmati Dundubhi Rudhirodgari Raktakshi Krodhana Akshaya".split(" "));
  zip(MASA, "Chaitra Vaishakha Jyeshtha Ashadha Shravana Bhadrapada Ashvayuja Kartika Margashira Pushya Magha Phalguna".split(" "));
  zip(RITU, "Vasanta Grishma Varsha Sharad Hemanta Shishira".split(" "));
  zip(TITHI, "Padyami Vidiya Tadiya Chavithi Panchami Shashthi Saptami Ashtami Navami Dashami Ekadashi Dwadashi Trayodashi Chaturdashi".split(" "));
  zip(NAK, "Ashwini Bharani Krittika Rohini Mrigashira Ardra Punarvasu Pushyami Ashlesha Magha Pubba Uttara Hasta Chitta Swati Vishakha Anuradha Jyeshtha Moola Purvashadha Uttarashadha Shravanam Dhanishtha Shatabhisham Purvabhadra Uttarabhadra Revati".split(" "));
  zip(YOGA, "Vishkambha Priti Ayushman Saubhagya Shobhana Atiganda Sukarma Dhriti Shula Ganda Vriddhi Dhruva Vyaghata Harshana Vajra Siddhi Vyatipata Variyan Parigha Shiva Siddha Sadhya Shubha Shukla Brahma Aindra Vaidhriti".split(" "));
  zip(KAR, "Bava Balava Kaulava Taitila Garaja Vanija Vishti".split(" "));
  zip(RASI, "Mesha Vrishabha Mithuna Karkataka Simha Kanya Tula Vrishchika Dhanus Makara Kumbha Meena".split(" "));
  zip(VARA.map(v => v[0]), "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" "));
  Object.assign(EN, { "కింస్తుఘ్న": "Kimstughna", "శకుని": "Shakuni", "చతుష్పాద": "Chatushpada", "నాగవ": "Nagava", "పౌర్ణమి": "Pournami", "అమావాస్య": "Amavasya",
    "ఉత్తరాయణం": "Uttarayanam", "దక్షిణాయనం": "Dakshinayanam", "కృష్ణ": "Krishna", "ఉగాది": "Ugadi", "శ్రీరామ నవమి": "Sri Rama Navami", "అక్షయ తృతీయ": "Akshaya Tritiya",
    "హనుమాన్ జయంతి": "Hanuman Jayanti", "తొలి ఏకాదశి": "Toli Ekadashi", "గురు పౌర్ణమి": "Guru Pournami", "నాగ పంచమి": "Naga Panchami", "శ్రావణ పౌర్ణమి": "Shravana Pournami", "రాఖీ": "Rakhi",
    "శ్రీ కృష్ణాష్టమి": "Sri Krishnashtami", "వినాయక చవితి": "Vinayaka Chavithi", "దేవీ నవరాత్రులు ప్రారంభం": "Devi Navaratri begins", "విజయదశమి": "Vijayadashami",
    "నరక చతుర్దశి": "Naraka Chaturdashi", "దీపావళి": "Deepavali", "కార్తీక పౌర్ణమి": "Kartika Pournami", "రథ సప్తమి": "Ratha Saptami", "మహా శివరాత్రి": "Maha Shivaratri",
    "హోళీ పౌర్ణమి": "Holi Pournami", "శ్రీ పంచమి": "Sri Panchami", "భీష్మ ఏకాదశి": "Bhishma Ekadashi", "నృసింహ జయంతి": "Narasimha Jayanti", "ఋషి పంచమి": "Rishi Panchami",
    "అనంత చతుర్దశి": "Ananta Chaturdashi", "ఉండ్రాళ్ల తద్దె": "Undralla Tadde", "మహాలయ అమావాస్య": "Mahalaya Amavasya", "దుర్గాష్టమి": "Durgashtami", "సద్దుల బతుకమ్మ": "Saddula Bathukamma",
    "మహర్నవమి": "Maharnavami", "అట్ల తద్దె": "Atla Tadde", "కార్తీక మాసం ప్రారంభం": "Kartika Masam begins", "నాగుల చవితి": "Nagula Chavithi", "క్షీరాబ్ది ద్వాదశి": "Ksheerabdi Dwadashi",
    "సుబ్రహ్మణ్య షష్ఠి": "Subrahmanya Shashthi", "గీతా జయంతి": "Gita Jayanti", "దత్త జయంతి": "Datta Jayanti", "వారాహీ నవరాత్రులు": "Varahi Navaratri", "వరలక్ష్మీ వ్రతం": "Varalakshmi Vratam",
    "కార్తీక సోమవారం": "Kartika Somavaram", "ఆషాఢ బోనాలు": "Ashadha Bonalu", "సంకష్టహర చతుర్థి": "Sankashtahara Chaturthi", "ప్రదోషం": "Pradosham", "మాస శివరాత్రి": "Masa Shivaratri",
    "వైకుంఠ ఏకాదశి": "Vaikuntha Ekadashi", "మకర సంక్రాంతి": "Makara Sankranti", "మకరజ్యోతి": "Makarajyothi", "మండల కాలం ప్రారంభం": "Mandala Kalam begins",
    "ధనుర్మాసం ప్రారంభం": "Dhanurmasam begins", "భోగి": "Bhogi", "కనుమ": "Kanuma", "ముక్కనుమ": "Mukkanuma" });
  const en1 = w => EN[w] || (/^అధిక /.test(w) ? "Adhika " + (EN[w.replace(/^అధిక /, "")] || w) : / సంక్రమణం$/.test(w) ? (EN[w.replace(/ సంక్రమణం$/, "")] || w) + " Sankramanam" : w);
  const en = s => s == null ? s : String(s).split(" · ").map(en1).join(" · ");

  function today(now = new Date(), loc = HYD) {
    const sr = sunrise(now, loc), j = jd(sr), e = elong(j), t = Math.floor(e / 12), k = Math.floor(e / 6);
    const mS = sid(moon, j), sS = sid(sun, j), nk = Math.floor(mS / (360 / 27)), yg = Math.floor(n360(mS + sS) / (360 / 27));
    const nm = newMoon(j), nm2 = next(elong, 360, nm + .5), r0 = Math.floor(sid(sun, nm) / 30), r1 = Math.floor(sid(sun, nm2) / 30);
    const masa = (r0 + 1) % 12, adhika = r0 === r1, nd = new Date(ms(nm));
    const saka = nd.getFullYear() - 78 - ((masa >= 9 && nd.getMonth() < 4) || (adhika && masa === 0) ? 1 : 0);
    const ssMs = sunrise(now, loc, 1), rs = Math.floor(sS / 30), upto = (f, step) => new Date(ms(next(f, step, j)));
    return {
      sunrise: new Date(sr), sunset: new Date(ssMs), elong: e, t, masaIdx: masa, adhika, sunRasi: rs,
      fest: festivals(j, jd(+ssMs), masa, adhika, now.getDay(), rs, (() => {
        // sankranti is kept on the day it happens by sunset; one after sunset moves to the next day
        const a = Math.floor(sid(sun, jd(+ssMs) - 1) / 30), b = Math.floor(sid(sun, jd(+ssMs)) / 30); return a !== b ? b : -1; })()),
      samvatsara: SAM[(saka + 11) % 60], saka,
      ayana: rs >= 9 || rs <= 2 ? "ఉత్తరాయణం" : "దక్షిణాయనం",
      ritu: RITU[Math.floor(masa / 2)],
      masa: (adhika ? "అధిక " : "") + MASA[masa],
      paksha: t < 15 ? "శుక్ల" : "కృష్ణ",
      tithi: tithiName(t), tithiN: tithiName((t + 1) % 30), tithiS: tithiS(t), tithiEnd: upto(elong, 12),
      vara: VARA[now.getDay()],
      nak: NAK[nk], nakN: NAK[(nk + 1) % 27], nakEnd: upto(j2 => sid(moon, j2), 360 / 27),
      yoga: YOGA[yg], yogaN: YOGA[(yg + 1) % 27], yogaEnd: upto(j2 => n360(sid(moon, j2) + sid(sun, j2)), 360 / 27),
      karana: karName(k), karN: karName((k + 1) % 60), karEnd: upto(elong, 6)
    };
  }
  return { today, en };
})();
