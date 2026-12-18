"use strict";


/* ================= Helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
const dkey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const svg = (p, extra = "") => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" ${extra}>${p}</svg>`;
// Icons in place of emoji (emoji ignore the theme): line drawings in the current text colour. Defined after I below.
const ICONS2 = {
  share: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6.5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
  speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  install: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M12 7v6.5M9.5 11 12 13.5l2.5-2.5M10.5 18.5h3"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  minus: '<path d="M5 12h14"/>',
};
const FLIC = '<span class="flic" aria-hidden="true">🌸</span>';   // namarchana's flower: the one emoji kept in the app (chosen by the user over a drawn marigold)
const I = {
  back: svg('<path d="M15 18l-6-6 6-6"/>'), next: svg('<path d="M9 6l6 6-6 6"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'), stairs: svg('<path d="M3 20h5v-4.5h5V11h5V6.5h3"/><circle cx="18.5" cy="3.6" r="1.2"/>'),
  scroll: svg('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 7.5h6M9 10.5h6"/><path d="M12 13.5v4.5M9.8 16l2.2 2.2 2.2-2.2"/>'), search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  sliders: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  bell: svg('<path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0M12 3V2"/>'),
  play: svg('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>'), pause: svg('<path d="M8 5v14M16 5v14" stroke-width="3"/>'),
  list: svg('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" stroke-width="2.2"/>'),
  edit: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'),
  up: svg('<path d="M6 15l6-6 6 6"/>'), down: svg('<path d="M6 9l6 6 6-6"/>'), check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  trash: svg('<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>'), book: svg('<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19"/>'),
  leaf: svg('<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l7-7"/>'), clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  info: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01" stroke-width="2.2"/>')
};
// icons that stand beside a word (in place of an emoji) carry .ii, so their size rule never touches other icons (e.g. the Step-by-Step button)
const ii = x => x.replace('class="ic"', 'class="ic ii"');
for (const k in ICONS2) I[k] = ii(svg(ICONS2[k]));
// Lotus divider between home sections
const LSEP = `<div class="lsep" aria-hidden="true"><svg viewBox="0 0 240 34"><defs><linearGradient id="lsl" x1="0" x2="1"><stop offset="0" stop-color="var(--gold)" stop-opacity="0"/><stop offset="1" stop-color="var(--gold)"/></linearGradient><linearGradient id="lsr" x1="1" x2="0"><stop offset="0" stop-color="var(--gold)" stop-opacity="0"/><stop offset="1" stop-color="var(--gold)"/></linearGradient></defs>
  <path d="M8 24H90" stroke="url(#lsl)" stroke-width="1.2"/><path d="M150 24H232" stroke="url(#lsr)" stroke-width="1.2"/><circle cx="94" cy="24" r="1.8" fill="var(--gold)"/><circle cx="146" cy="24" r="1.8" fill="var(--gold)"/>
  <g stroke="var(--gold)" stroke-width="1" stroke-linejoin="round"><path d="M120 24c-14-2-22-9-24-16c9 0 18 6 24 16z" fill="color-mix(in srgb,var(--gold) 35%,transparent)"/><path d="M120 24c14-2 22-9 24-16c-9 0-18 6-24 16z" fill="color-mix(in srgb,var(--gold) 35%,transparent)"/>
  <path d="M120 24c-9-3-14-10-14-19c7 3 12 10 14 19z" fill="color-mix(in srgb,var(--acc) 45%,transparent)"/><path d="M120 24c9-3 14-10 14-19c-7 3-12 10-14 19z" fill="color-mix(in srgb,var(--acc) 45%,transparent)"/>
  <path d="M120 24c-5-6-5-14 0-22c5 8 5 16 0 22z" fill="var(--acc)"/></g><path d="M104 27h32" stroke="var(--gold)" stroke-width="1.2" stroke-linecap="round"/></svg></div>`;
const ORN = `<svg class="orn" viewBox="0 0 240 16" aria-hidden="true" fill="none" stroke="currentColor"><path d="M4 8H96M144 8H236" stroke-width=".8"/><path d="M120 1.5l6.5 6.5-6.5 6.5-6.5-6.5z"/><circle cx="120" cy="8" r="2" fill="currentColor" stroke="none"/><circle cx="104" cy="8" r="1.6" fill="currentColor" stroke="none"/><circle cx="136" cy="8" r="1.6" fill="currentColor" stroke="none"/></svg>`;
const MARK = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="none" stroke="var(--gold)" stroke-width="1.4" opacity=".7"/><path d="M32 13C32 13 25 22 25 28c0 3.9 3.1 7 7 7s7-3.1 7-7c0-6-7-15-7-15z" fill="var(--gold)"/><path d="M32 21c0 0-3 4-3 7 0 1.7 1.3 3 3 3s3-1.3 3-3c0-3-3-7-3-7z" fill="var(--card)"/><path d="M32 48c-8-3-13-10-13-18 5.5 2.5 10.2 8.5 13 18z" fill="var(--acc)"/><path d="M32 48c8-3 13-10 13-18-5.5 2.5-10.2 8.5-13 18z" fill="var(--acc)"/><path d="M21 52Q32 56.5 43 52" fill="none" stroke="var(--gold)" stroke-width="2.4" stroke-linecap="round"/></svg>`;
// Home sanctum (గర్భగుడి): temple doorway with kalasham, mango-leaf torana, pillars, prabhavali around the theme's deity and twin lamps. Tap to ring the bell.
const SHRINE = () => `<button class="shrine" id="shrine" data-a="shrine" aria-label="${L("ఘంటానాదం చేయండి", "Ring the bell")}"><span class="rays"></span><span class="halo"></span>
  <img class="frame" src="icons/shrine.webp" alt="" width="600" height="800" decoding="async">
  <span class="aura"></span><span class="floor"></span><img class="deity${S.deity === "own" ? " own" : ""}" src="${esc(deitySrc())}" alt="${esc(S.deity === "own" ? L("మీ ఇష్టదైవం", "Your deity") : godName(S.deity))}">
  <span class="glow gl-l"></span><span class="glow gl-r"></span>
</button>`;
const LOTUS = `<svg class="lotus" viewBox="0 0 220 170" aria-hidden="true"><defs><linearGradient id="lpa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FAD3DB"/><stop offset="1" stop-color="#D2557A"/></linearGradient><linearGradient id="lpb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0F2"/><stop offset="1" stop-color="#E88AA3"/></linearGradient><linearGradient id="llf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7DBB5A"/><stop offset="1" stop-color="#2F6B34"/></linearGradient></defs><circle cx="110" cy="92" r="70" fill="var(--halo)" opacity=".5"/><g class="lf"><path d="M110 144C92 126 46 124 4 150C42 172 94 170 110 144Z"/><path d="M110 144C128 126 174 124 216 150C178 172 126 170 110 144Z"/><path class="rib" d="M106 146Q60 146 12 150M114 146Q160 146 208 150M62 147l-16-10M62 148l-14 11M158 147l16-10M158 148l14 11"/></g>${[[-66, 0], [66, 0], [-44, 1], [44, 1], [-22, 2], [22, 2], [0, 3]].map(([r, k]) => `<path class="p" style="--r:${r}deg;--d:${k * 160}ms" d="M110 140C88 112 90 70 110 30C130 70 132 112 110 140Z" fill="url(#${Math.abs(r) > 40 ? "lpa" : "lpb"})" stroke="#B23A5C" stroke-opacity=".35"/>`).join("")}</svg>`;
// హారతి: the pooja's own deity (its tile picture; custom poojas use the sanctum deity), with a brass plate of camphor circling clockwise in front — the plate stays upright, the flame leaves a trail of light.
const AARTI = g => `<div class="aarti" aria-hidden="true"><span class="ad"><img src="${esc(godUrl(g, g === "own" ? 1 : 0))}" alt=""></span><span class="trail"></span>
  <span class="orbit"><span class="hp"><span class="flame"><i class="f"></i><i class="c"></i></span><span class="plate"></span></span></span></div>`;

/* ================= State ================= */
const KEY = "archana.v10";
const HAD_DATA = (() => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } })();   // existing user (before this load)?
const FONTS = {
  mandali: ["మండలి", "'Mandali',sans-serif"],
  ramabhadra: ["రామభద్ర", "'Ramabhadra','Mandali',sans-serif"],
  potti: ["పొట్టి శ్రీరాములు", "'Potti Sreeramulu','Mandali',sans-serif"],
  krishna: ["శ్రీ కృష్ణదేవరాయ", "'Sree Krushnadevaraya','Mandali',serif"]
};
const THEMES = { brahma: "బ్రహ్మ", vishnu: "విష్ణు", shiva: "శివ" };
const THEMES_EN = { brahma: "Brahma", vishnu: "Vishnu", shiva: "Shiva" };
const thName = k => L(THEMES[k], THEMES_EN[k]);
// Appearance: every theme has a light and a dark version. Auto follows the device's dark mode (phones and desktop browsers alike).
// New users start on Auto; users from before this setting keep the look their theme had (Vishnu dark, Brahma and Shiva light).
const THEME_MODE = { brahma: "light", vishnu: "dark", shiva: "light" };
const APPEAR = { light: ["లైట్", "Light", "ఎప్పుడూ లైట్ రూపం: వెలుగులో స్పష్టంగా, పగటి పూజకు", "Always light: bright and clear, for daytime pooja"],
  dark: ["డార్క్", "Dark", "ఎప్పుడూ డార్క్ రూపం: దీపకాంతిలా, సాయంత్రం పూజకు కళ్ళకు హాయిగా", "Always dark: like lamplight, easy on the eyes for evening pooja"],
  auto: ["ఆటో", "Auto", "మీ ఫోన్ / కంప్యూటర్ డార్క్ మోడ్‌ను బట్టి లైట్, డార్క్ రూపాలు తానే మారుతాయి", "Switches between light and dark with your device's dark mode"] };
const AP_ICON = { light: svg('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>'),
  dark: svg('<path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6z"/>'),
  auto: svg('<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6a8.4 8.4 0 0 1 0 16.8z" style="fill:currentColor"/>') };
const DARKQ = matchMedia("(prefers-color-scheme: dark)");
// The bell: a real Indian brass ghanta recording.
// The recording: audio/bell-brass.m4a, cut from Wikimedia Commons "274316 the-very-real-horst ghanta-leather-mallet" (CC0, public domain).
const modeOf = () => S.appear === "auto" ? (DARKQ.matches ? "dark" : "light") : S.appear;
// గర్భగుడి దైవం: images/<key>.webp. "own" = the user's uploaded picture (S.deityImg, stored on device).
const GODS = { venkateswara: "శ్రీ వేంకటేశ్వర", ganesha: "గణపతి", vinayaka: "మూషిక వాహన గణపతి", shiva: "శివ", vishnu: "శ్రీ మహావిష్ణు", narasimha: "శ్రీ నరసింహ స్వామి", lakshmi: "మహాలక్ష్మి", rama: "శ్రీ రామ", krishna: "శ్రీ కృష్ణ", hanuman: "హనుమాన్", durga: "దుర్గా దేవి", saraswati: "సరస్వతీ దేవి", gayatri: "గాయత్రీ దేవి", ayyappa: "అయ్యప్ప", subrahmanya: "సుబ్రహ్మణ్య స్వామి", surya: "సూర్య భగవాన్", brahma: "బ్రహ్మ", dattatreya: "దత్తాత్రేయ", goda: "గోదాదేవి", saibaba: "సాయి బాబా", varahi: "వారాహీ దేవి", shankara: "ఆది శంకరాచార్య", ramanuja: "రామానుజాచార్య", madhva: "మధ్వాచార్య", vyasa: "వేదవ్యాస", valmiki: "వాల్మీకి మహర్షి", chaitanya: "చైతన్య మహాప్రభు", ramakrishna: "రామకృష్ణ పరమహంస" };
const GODS_EN = { venkateswara: "Sri Venkateswara", ganesha: "Ganapati", vinayaka: "Mooshika Vahana Ganapati", shiva: "Shiva", vishnu: "Sri Maha Vishnu", narasimha: "Sri Narasimha Swamy", lakshmi: "Mahalakshmi", rama: "Sri Rama", krishna: "Sri Krishna", hanuman: "Hanuman", durga: "Durga Devi", saraswati: "Saraswati Devi", gayatri: "Gayatri Devi", ayyappa: "Ayyappa", subrahmanya: "Subrahmanya Swamy", surya: "Surya Bhagavan", brahma: "Brahma", dattatreya: "Dattatreya", goda: "Goda Devi", saibaba: "Sai Baba", varahi: "Varahi Devi", shankara: "Adi Shankaracharya", ramanuja: "Ramanujacharya", madhva: "Madhvacharya", vyasa: "Veda Vyasa", valmiki: "Valmiki Maharshi", chaitanya: "Chaitanya Mahaprabhu", ramakrishna: "Ramakrishna Paramahamsa" };
const godName = k => L(GODS[k], GODS_EN[k]);
const FONTS_EN = { mandali: "Mandali", ramabhadra: "Ramabhadra", potti: "Potti Sreeramulu", krishna: "Sree Krishnadevaraya" };
const deitySrc = () => S.deity === "own" ? S.deityImg : `images/${S.deity}.webp`;
const DEF = { v: 10, lang: "te", theme: "brahma", font: "mandali", size: 21, asp: 1, gotra: "", nama: "", prof: {}, sec: {}, sam: {}, session: null, done: [], recent: [], rq: [], pinned: [], loc: null, locAsked: 0, deity: "venkateswara", deityImg: "", deityAsked: 0, appear: "auto", rem: { daily: [], fest: false }, remSync: "", noVidhi: {}, pancho: {}, alt: {} };
const clone = o => JSON.parse(JSON.stringify(o));
function sanitize(x) {
  const s = { ...clone(DEF), ...x };
  s.size = Math.min(34, Math.max(16, +s.size || 21));
  s.asp = Math.min(4, Math.max(0, +s.asp || 0));
  if (!THEMES[s.theme]) s.theme = "brahma";
  if (!FONTS[s.font]) s.font = "mandali";
  if (s.lang !== "en") s.lang = "te";
  const rd = s.rem && s.rem.daily, hm = /^\d\d:\d\d$/;   // daily: list of {t, k} reminders; a lone "HH:MM" is the old single reminder, kept for migrate()
  s.rem = { daily: Array.isArray(rd) ? rd.filter(r => r && hm.test(r.t) && typeof r.k === "string").slice(0, 5).map(r => ({ t: r.t, k: r.k })) : hm.test(rd) ? rd : [], fest: !!(s.rem && s.rem.fest) };
  if (!APPEAR[x.appear]) s.appear = THEME_MODE[s.theme] || "light";   // saved before the Appearance setting: keep that look
  delete s.lyrT; delete s.sync; delete s.songs;
  for (const k of ["prof", "sec", "sam", "noVidhi", "pancho", "alt"]) if (!s[k] || typeof s[k] !== "object" || Array.isArray(s[k])) s[k] = {};
  if (!Array.isArray(s.done)) s.done = [];
  if (!Array.isArray(s.recent)) s.recent = [];
  if (!Array.isArray(s.rq)) s.rq = [];
  if (!Array.isArray(s.pinned)) s.pinned = [];
  if (!(GODS[s.deity] || (s.deity === "own" && /^data:image\//.test(s.deityImg)))) s.deity = "venkateswara";
  if (s.deity !== "own") s.deityImg = "";
  if (!(s.loc && isFinite(s.loc.lat) && isFinite(s.loc.lon))) s.loc = null;
  for (const k in s.prof) if (!Array.isArray(s.prof[k]?.steps)) delete s.prof[k];
  for (const k in s.sec) if (!Array.isArray(s.sec[k]?.b)) delete s.sec[k];
  return s;
}
function load() { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 10) return sanitize(x); } catch (e) {} return clone(DEF); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
let S = load();
let ED = null;            // section-editor draft
// App language: only labels switch to English; pooja content (slokas, names, section titles, panchangam terms) stays Telugu.
const L = (te, en) => S.lang === "en" ? en : te;

function applyPrefs() {
  const root = document.documentElement;
  root.dataset.theme = THEMES[S.theme] ? S.theme : "brahma";
  root.dataset.mode = modeOf();
  root.lang = S.lang;
  staticLabels();
  root.style.setProperty("--fs", S.size + "px");
  root.style.setProperty("--f-read", (FONTS[S.font] || FONTS.mandali)[1]);
  $("meta[name=theme-color]").content = getComputedStyle(root).getPropertyValue("--bg").trim();
}

/* ================= Content model ================= */
// Time for a step, from its own text: ~10 s for the action + recitation at ~6 aksharas a second (vowel signs are not counted);
// a namarchana link counts 2.5 min; a folded reading ("fold") is optional and adds nothing.
const recSec = bl => 10 + bl.reduce((a, [t, x]) => a + (t === "read" ? 150 : t === "vidhi" || t === "note" || t === "fold" ? 0 : (String(x).match(/[\p{L}\p{N}]/gu) || []).length / 6), 0);
const withTime = o => { const sx = recSec(o.b); return { ...o, sx, m: Math.max(1, Math.round(sx / 60)) }; };
const GROUP = {}, BASE = {};
SECTIONS.forEach(g => { GROUP[g.id] = g; g.subs.forEach(s => BASE[s.id] = withTime({ ...s, g: g.id })); });
GROUP.custom = { id: "custom", t: "సొంత విభాగాలు", subs: [] };
const GROUP_EN = { custom: "My own sections", purvanga: "Purvanga Pooja", pradhana: "Pradhana Pooja & Shodashopacharas", ashtottara: "Ashtottara Shatanamavalis",
  "stotra-parayanam": "Stotra Parayanam", uttaranga: "Uttaranga Pooja, Harati & Kshamaprarthana", dhanurmasa: "Dhanurmasa Vratam & Goda Kalyanam" };
const grpT = g => L(GROUP[g].t, GROUP_EN[g] || GROUP[g].t);
// Saved edits that now match the built-in text are dropped; a custom section whose text became built-in is swapped for it.
function prune() {
  const J = JSON.stringify, byBody = {};
  for (const id in BASE) byBody[J(BASE[id].b)] = id;
  for (const id in S.sec) {
    const o = S.sec[id], b = BASE[id], to = !b && byBody[J(o.b)];
    if (b ? o.t === b.t && J(o.b) === J(b.b) : to && o.t === BASE[to].t) delete S.sec[id];
    if (to && !S.sec[id]) for (const k in S.prof) S.prof[k].steps = S.prof[k].steps.map(x => x === id ? to : x);
  }
  for (const p of PROFILES) { const o = S.prof[p.id]; if (o && ["name", "inv", "sub", "steps"].every(k => J(o[k]) === J(p[k]))) delete S.prof[p.id]; }
  save();
}
prune();
function sec(id) {
  const b = BASE[id], o = S.sec[id];
  if (b) return o ? withTime({ ...b, t: o.t, b: o.b, edited: 1 }) : b;
  if (o) return withTime({ id, t: o.t, en: "", b: o.b, g: "custom", custom: 1 });
  return null;
}
const allSecs = () => [...Object.keys(BASE), ...Object.keys(S.sec).filter(id => !BASE[id])].map(sec);   // every section, any hour (HOURS only trims pooja steps)

/* ================= Illustrations (theme-aware vector art) ================= */
// Metal parts use var(--gold), accents var(--acc); natural colours (leaves, kumkum, flame) are fixed.
const G = "var(--gold)", HL = 'fill="#fff" fill-opacity=".28"', SHD = 'fill="#000" fill-opacity=".14"';
const FLAME = (x = 60, y = 63, s = 1) => `<g transform="translate(${x} ${y}) scale(${s}) translate(-60 -63)"><circle cx="60" cy="50" r="24" fill="var(--halo)"/><path class="anim-flame" d="M60 26c7 11 11 18 11 26a11 11 0 0 1-22 0c0-8 4-15 11-26z" fill="url(#gF)"/><path d="M60 41c3 5 4.5 8 4.5 11a4.5 4.5 0 0 1-9 0c0-3 1.5-6 4.5-11z" fill="#FFF8DD"/></g>`;
const LOTUS_P = (cx, cy, h, w) => `M${cx} ${cy}C${cx - w} ${cy - h * .3} ${cx - w} ${cy - h * .7} ${cx} ${cy - h}C${cx + w} ${cy - h * .7} ${cx + w} ${cy - h * .3} ${cx} ${cy}Z`;
const lotus = (cx, cy, h, w, cols) => [[62, cols[0]], [-62, cols[0]], [33, cols[1]], [-33, cols[1]], [0, cols[2]]]
  .map(([r, c]) => `<path d="${LOTUS_P(cx, cy, h, w)}" fill="${c}" transform="rotate(${r} ${cx} ${cy})"/>`).join("")
  + `<path d="M${cx} ${cy - 6}V${cy - h + 10}" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/><ellipse cx="${cx}" cy="${cy - 5}" rx="${w * .55}" ry="3" fill="#F2B90F"/>`;
const rays = (cx, cy, r1, r2, n, col, sw = 3) => `<g stroke="${col}" stroke-width="${sw}" stroke-linecap="round">${Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2; return `<path d="M${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)}L${(cx + Math.cos(a) * r2).toFixed(1)} ${(cy + Math.sin(a) * r2).toFixed(1)}"/>`; }).join("")}</g>`;
const SV = s => `<svg viewBox="0 0 120 120" aria-hidden="true">${s}</svg>`;

// Ritual-object illustrations: one sprite (icons/art.webp, 6 × 2 grid of 256 px pictures) in this order. Deities come from images/.
const SPR = "deepam panchapatra ghanta kalasham haldi pushpam dhoopam naivedyam harati om".split(" ");
const sprPos = k => { const i = Math.max(0, SPR.indexOf(k)); return `${(i % 6) * 20}% ${Math.floor(i / 6) * 100}%`; };
const ART_RULES = [
  [/^goda-kalyanam-(kankanam|kanyadanam)/, "kalasham"], [/^dhanur-naivedyam/, "naivedyam"], [/^dhanur-(mangalasasanam|kshamaprarthana)|^goda-kalyanam-mangalam/, "harati"],
  [/^dhanur-krishna|^krishnashtakam|^achyutashtakam|^madhurashtakam/, "krishna"], [/^dhanur-ranganatha|^dhanur-(prarambham|upacharalu|dwadasa|sevakalam|tiruppalliyezhuchi)/, "vishnu"], [/^dhanur-|^goda-kalyanam/, "goda"],
  [/ganesha|ganapati/, "ganesha"], [/prarthana-guru/, "saraswati"],
  [/^ayyappa-(dhyanam|avahanam|ashtottara|pancharatnam|kavacham|saranu|saranalu|mala|shodasha|anga)|ashtottara-ayyappa|harivarasanam|sankalpam-ayyappa/, "ayyappa"],
  [/^varahi-(dhyanam|avahanam|prana|stuti|anga|udvasana)|sankalpam-varahi/, "varahi"],
  [/lakshmi/, "lakshmi"], [/venkateswara/, "venkateswara"], [/subrahmanya/, "subrahmanya"], [/shirdisai/, "saibaba"], [/ramanuja/, "ramanuja"], [/narasimha/, "narasimha"], [/^kanakadhara/, "lakshmi"], [/^mahishasura/, "durga"], [/^govinda-namalu/, "venkateswara"], [/^aditya-hrudayam/, "surya"],
  [/shiva/, "shiva"], [/vishnu/, "vishnu"], [/nitya-dhyanam|nitya-avahanam/, "ishta"], [/brahma/, "brahma"],
  [/chalisa|anjaneya|hanuman/, "hanuman"], [/surya/, "surya"], [/^ashtottara-rama$|^rama-raksha/, "rama"],
  [/achaman/, "panchapatra"], [/ghanta|stotra|kavacham|stuti/, "ghanta"],
  [/kalasha|snanam|padyam|arghyam/, "kalasham"], [/harati|harathi|neerajanam|pradakshina/, "harati"],
  [/dhupam/, "dhoopam"], [/naivedyam|tambulam/, "naivedyam"],
  [/vastram|gandham|yajnopaveetam|sankalpam|niyamalu|kshama/, "haldi"],
  [/pushpam|ashtottara|anga-pooja|asanam/, "pushpam"]
];
const artFor = id => (ART_RULES.find(([r]) => r.test(id)) || [0, "deepam"])[1];
// Deity pictures come from images/: <key>-p.webp is the head-and-shoulders crop for small circles, <key>.webp the full figure.
// (absolute URL: a url() inside a CSS variable resolves against the stylesheet, not the page)
// "ishta" = the deity chosen for a nitya pooja (ISHTA), else the one in the sanctum. Everything else (deepam, kalasham, …) stays in the sprite.
const SPRGOD = { ganapati: "ganesha" };
const godOf = k => k === "ishta" ? (isIshta() ? ISHTA[ishta()][0] : S.deity) : GODS[k] ? k : SPRGOD[k];
const godUrl = (g, full) => g === "own" ? S.deityImg : `images/${g}${full ? "" : "-p"}.webp`;
const pic = (k, cls = "sart", full) => { const g = godOf(k);
  return g ? `<span class="${cls} spr gimg${g === "own" ? " own" : ""}" style="--gi:url('${esc(g === "own" ? S.deityImg : new URL(godUrl(g, full), document.baseURI).href)}')" aria-hidden="true"></span>` : `<span class="${cls} spr" style="--bp:${sprPos(k)}" aria-hidden="true"></span>`; };
const art = (id, cls) => pic(artFor(id), cls);
const SAM_IMG = { haldiKumkum: "haldi", karpooraHarati: "harati" };
const SAM_EN = { deepam: "Lamp", panchapatra: "Panchapatra & spoon", ghanta: "Bell", kalasham: "Kalasham", haldiKumkum: "Turmeric, kumkum & akshatas", pushpam: "Flowers", dhoopam: "Incense / sambrani", naivedyam: "Naivedyam & tambulam", karpooraHarati: "Camphor harati" };

const LOOK = {
  morning: ["surya", "linear-gradient(140deg,#6E1E0C 0%,#B9501A 52%,#E8A13A 100%)"],
  evening: ["lakshmi", "linear-gradient(140deg,#261434 0%,#62294A 52%,#C2672F 100%)"],
  ayyappa: ["ayyappa", "linear-gradient(140deg,#0D0A08 0%,#2B1C10 55%,#874012 100%)"],
  varahi: ["varahi", "linear-gradient(140deg,#330810 0%,#7A111B 55%,#B8402B 100%)"],
  dhanurmasa: ["goda", "linear-gradient(140deg,#0E2350 0%,#1F4FA0 55%,#C99A3A 100%)"],
  "goda-kalyanam": ["krishna", "linear-gradient(140deg,#5A0E2E 0%,#B0305A 55%,#E8A24A 100%)"]
};
// Custom poojas pick their own tile: p.god (a GODS key; "" = the sanctum deity) and p.tint (index into TINTS; 0 = the original green).
const TINTS = ["#14281F 0%,#2C5643 55%,#A48A3A 100%", "#6E1E0C 0%,#B9501A 52%,#E8A13A 100%", "#261434 0%,#62294A 52%,#C2672F 100%", "#0E2350 0%,#1F4FA0 55%,#C99A3A 100%",
  "#5A0E2E 0%,#B0305A 55%,#E8A24A 100%", "#330810 0%,#7A111B 55%,#B8402B 100%", "#0D0A08 0%,#2B1C10 55%,#874012 100%", "#1F4E5A 0%,#2F8C8C 58%,#F0CF7E 100%", "#22263F 0%,#4F4787 58%,#B892D6 100%"];
const lookOf = p => LOOK[p.id] || [GODS[p.god] ? p.god : "", `linear-gradient(140deg,${TINTS[p.tint | 0] || TINTS[0]})`];
const STARTER = ["prarthana-guru", "deeparadhana", "achamanam", "sankalpam-nitya", "nitya-dhyanam", "nitya-pushpam", "nitya-dhupam", "nitya-deepam", "nitya-naivedyam", "mangala-harati", "kshamaprarthana-swasti"];

// Sections offered only during certain hours [from, to) — Harivarasanam is the night song (6 PM – midnight).
const HOURS = { harivarasanam: [18, 24] };   // in a pooja, shown only in these hours; search & recent open it any time
const isOpen = id => { const w = HOURS[id], h = new Date().getHours(); return !w || h >= w[0] && h < w[1]; };
// Panchopachara: of the 16 numbered upacharas keep only gandham, pushpam, dhupam, deepam, naivedyam (9-13), mangala harati (15) and mantrapushpam (16);
// every other step (purvangam, dhyanam, namarchana, stotras, kshamaprarthana) stays. Chosen per pooja on its page.
const PANCHO = [9, 10, 11, 12, 13, 15, 16];
const upaN = id => +((/^(\d+)\.\s/.exec(sec(id)?.t || "") || [])[1] || 0);
const panchoCut = steps => steps.filter(x => upaN(x) && !PANCHO.includes(upaN(x)));
function profiles(all) {
  const out = PROFILES.map(p => ({ ...p, builtIn: 1, ...S.prof[p.id] }));
  for (const k in S.prof) if (S.prof[k].custom) out.push({ ...S.prof[k] });
  return out.map(p => {
    const ia = ISHTA_PROF.includes(p.id) && ishta() !== "ganesha" && "ashtottara-" + ishta();   // the chosen ishta deity's ashtottaram, beside Ganesha's
    const steps = p.steps.flatMap(x => x === "ashtottara-ganesha" && ia && !p.steps.includes(ia) ? [x, ia] : [x]).filter(x => sec(x) && (all || isOpen(x))), cut = p.id === "varahi" ? [] : panchoCut(steps);   // Varahi is done only as shodashopachara
    const quick = !all && p.quick && S.pancho[p.id] === 2 ? p.quick.filter(x => sec(x) && isOpen(x)) : null;   // సంక్షిప్త: the pooja's own short list for beginners
    return { ...p, steps: quick || (!all && cut.length && S.pancho[p.id] === 1 ? steps.filter(x => !cut.includes(x)) : steps), fullSteps: steps, canPancho: cut.length > 0 };
  });
}
const prof = (id, all) => profiles(all).find(p => p.id === id);
function setProf(p) { const { builtIn, ...r } = p; S.prof[p.id] = r; save(); }
const mins = p => Math.max(1, Math.round(p.steps.reduce((a, id) => a + sec(id).sx, 0) / 60));

// English mode: built-in section titles and pooja names from TITLES_EN / PROFILES_EN (data.js). Anything the user edited keeps their own text.
const secTitle = s => dispTitle(S.lang === "en" && !s.edited && !s.custom && TITLES_EN[s.id] || s.t);
const pEn = (p, k, i) => { const b = p.builtIn && PROFILES.find(x => x.id === p.id), e = S.lang === "en" && b && PROFILES_EN[p.id]; return e && p[k] === b[k] ? e[i] : p[k]; };
const pName = p => pEn(p, "name", 0), pSub = p => pEn(p, "sub", 1);
function dispTitle(t) {
  const m = String(t).match(/^(\d+)\.\s*(.*)$/);
  return { n: m ? +m[1] : null, title: (m ? m[2] : t).replace(/\s*\(నిత్య పూజ\)\s*$/, "") };
}

/* ================= Calendar ================= */
const WD = ["ఆది", "సోమ", "మంగళ", "బుధ", "గురు", "శుక్ర", "శని"], WD_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const wdShort = i => L(WD[i], WD_EN[i]);
const WDAY = [
  ["ఆదివారం", "శ్రీ సూర్య నారాయణుడు", "ashtottara-surya", "Sri Surya Narayana"], ["సోమవారం", "శ్రీ పరమేశ్వరుడు", "ashtottara-shiva", "Sri Parameswara"],
  ["మంగళవారం", "శ్రీ ఆంజనేయ స్వామి", "hanuman-chalisa", "Sri Anjaneya Swamy"], ["బుధవారం", "శ్రీ మహావిష్ణువు", "ashtottara-vishnu", "Sri Maha Vishnu"],
  ["గురువారం", "శ్రీ సాయినాథుడు", "ashtottara-shirdisai", "Sri Sainath"], ["శుక్రవారం", "శ్రీ మహాలక్ష్మీ", "ashtottara-lakshmi", "Sri Mahalakshmi"],
  ["శనివారం", "శ్రీ వేంకటేశ్వర స్వామి", "ashtottara-venkateswara", "Sri Venkateswara Swamy"]
];
function greet(h) {
  if (S.lang === "en") {
    if (h < 4) return ["Good Night", "Remember the Lord's name with a calm mind"];
    if (h < 6) return ["Brahmi Muhurtam", "The finest hour for worship"];
    if (h < 12) return ["Good Morning", "An auspicious time for the morning pooja"];
    if (h < 16) return ["Good Afternoon", "A peaceful time for stotra parayanam"];
    if (h < 21) return ["Good Evening", "Time to light the evening lamp"];
    return ["Good Night", "Time to offer the day to the Lord"];
  }
  if (h < 4) return ["శుభ రాత్రి", "ప్రశాంత మనస్సుతో భగవన్నామ స్మరణ"];
  if (h < 6) return ["బ్రాహ్మీ ముహూర్తం", "దేవతారాధనకు అత్యుత్తమ వేళ"];
  if (h < 12) return ["శుభోదయం", "నిత్య ప్రాతః పూజకు శుభ సమయం"];
  if (h < 16) return ["శుభ మధ్యాహ్నం", "స్తోత్ర పారాయణకు ప్రశాంత వేళ"];
  if (h < 21) return ["శుభ సాయంత్రం", "సంధ్యా దీపారాధన వేళ"];
  return ["శుభ రాత్రి", "రోజును భగవంతునికి సమర్పించే వేళ"];
}
function streak() {
  const set = new Set(S.done), d = new Date(); let n = 0;
  if (!set.has(dkey(d))) d.setDate(d.getDate() - 1);
  while (set.has(dkey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function samState(pid) { if (S.sam.d !== dkey()) S.sam = { d: dkey() }; return S.sam[pid] || (S.sam[pid] = {}); }

/* ================= Text rendering ================= */
function verseHtml(text) {
  return text.split("\n").map(l => {
    const t = l.trim();
    if (!t) return '<span class="gap"></span>';
    if (/:$/.test(t) && t.length < 48) return `<span class="vh">${esc(t.slice(0, -1))}</span>`;   // the colon only marks a heading
    return `<span class="vl">${esc(t).replace(/\|\|/g, '<b class="dd">॥</b>').replace(/\|/g, '<b class="dd">।</b>')}</span>`;
  }).join("");
}
function names(text) {
  const out = text.split(/\s*\|+\s*|\n+/).map(x => x.trim()).filter(x => x && !/^\(\d+\)$/.test(x))
    .map(x => /:$/.test(x) ? { h: x } : { n: x.replace(/^\d+\.\s*/, "") });   // "1. …" numbering: the list numbers itself
  // closing line ("… సర్వాణ్యంగాని పూజయామి", "… పూజాం సమర్పయామి"): the last line, not starting with ఓం where the names do.
  // It is shown at the end, unnumbered, but not counted and not offered as a name in the namarchana.
  const ns = out.filter(x => x.n), last = out[out.length - 1];
  if (ns.length > 2 && last && last.n && !/^ఓం/.test(last.n) && ns.filter(x => /^ఓం/.test(x.n)).length >= (ns.length - 1) * .9) { last.c = last.n; delete last.n; }
  return out;
}
function isNamavali(id, type, text) {
  if (type !== "mantra" && type !== "stotra") return false;
  if (id === "ayyappa-saranu-ghosha" && type === "stotra") return true;
  const p = names(text).filter(x => x.n);
  return p.length >= 12 && p.filter(x => /(నమః|పూజయామి)$/.test(x.n)).length / p.length >= 0.7;   // అంగ పూజ lines end in పూజయామి
}
// Namavali: a clean numbered list to read; counting happens in the full-screen archana helper (NVF below).
const NVX_OPEN = {};                               // పఠనం view: which namavalis are expanded (closed by default)
const NVPOS = {};                                   // names offered so far, per namavali (kept while the app is open)
function namavali(text, key) {
  const items = names(text), total = items.filter(x => x.n).length, done = NVPOS[key] || 0;
  let k = 0;
  const btn = done >= total ? L("మళ్ళీ నామార్చన", "Namarchana again") : done ? `${L("నామార్చన కొనసాగించు", "Continue namarchana")} · ${done}/${total}` : L("నామార్చన ప్రారంభించు", "Start namarchana");
  return `<div class="nv" data-k="${esc(key)}"><div class="nv-head"><span class="nv-c"><b>${total}</b> ${L("నామాలు", "names")}</span>
    <button class="btn pri nv-go" data-a="nvstart" data-k="${esc(key)}">${FLIC}${btn}</button></div>
    <p class="nv-tip">${L("చదవడానికి క్రింది జాబితా · ప్రతి నామానికి పుష్పం సమర్పిస్తూ లెక్కించడానికి పై బటన్ - స్క్రీన్‌పై ఎక్కడైనా తాకితే తదుపరి నామం", "Read the list below · use the button above to count, offering a flower for each name - tap anywhere on the screen for the next name")}</p>
    <ol class="nv-list">${items.map(x => {
      if (x.h) return `<li class="nv-h">${esc(x.h)}</li>`;
      if (x.c) return `<li class="nv-end">${esc(x.c)}</li>`;
      const i = k++; return `<li class="${i < done ? "on" : ""}${(i + 1) % 10 ? "" : " ten"}" data-i="${i}"><span class="nv-n">${i + 1}</span><span class="nv-t">${esc(x.n)}</span></li>`;
    }).join("")}</ol></div>`;
}
// "… (ఉదయం)" / "… (సాయంత్రం)" line pairs (naivedyam parishechanam): show only the one for now - morning until 3 pm.
const dayLine = t => t.replace(/(.+?)\s*\(ఉదయం\)\s*(?:\/|\n)\s*(.+?)\s*\(సాయంత్రం\)([ \t|]*)/g, (m, am, pm, end) => (new Date().getHours() < 15 ? am : pm) + end);
// Panchopachara wording for the sankalpam ("… షోడశోపచార పూజాం కరిష్యే") and the group heading.
const panchoText = t => t.replace(/ధ్యాన\s*ఆవాహనాది\s*షోడశోపచార\s*పూజాం/g, "ధ్యానాది పంచోపచార పూజాం");
const panchoGrp = (t, on) => on ? t.replace("షోడశోపచారాలు", "పంచోపచారాలు").replace("Shodashopacharas", "Panchopacharas") : t;
const isPancho = p => !!(p && p.canPancho && S.pancho[p.id] === 1);
// Steps that offer a choice of songs: the user picks one and only that stotra block shows (remembered per step).
const ALT = { "ayyappa-harathi-nitya": [["జయ శబరీశ హరే", "Jaya Shabareesha Hare"], ["శంకరాయ మంగళం", "Shankaraya Mangalam"]],
  "ashtottara-pathanam": [["నామార్చన", "Namarchana"], ["పఠనం", "Read"]],
  // a third entry picks blocks by type: here the 16-name lists, or the full ashtottarams folded (folds add no time)
  "ayyappa-shodasha-namavali": [["షోడశ నామావళి", "Shodasha Namavali", "mantra"], ["అష్టోత్తరాలు", "Ashtottarams", "fold"]] };   // ashtottaram cards: open the counter, or read each namavali right here
const ALT_IC = { "ashtottara-pathanam": [FLIC, ii(I.book)] };   // icons beside a choice's name
// అష్టోత్తర పఠనం: below its fixed cards, a chooser for more ashtottarams (any not already here, today's or a step of this pooja).
// Each chosen one is added as another "read" card (in the order picked), so it follows the Namarchana / Read choice like the rest.
let APICK_OPEN = false;                          // keep the chooser open while ticking several
const apicked = () => Array.isArray(S.apick) ? S.apick : [];
function pickMore(s) {
  if (s.id !== "ashtottara-pathanam") return s.b;
  const skip = [...s.b.filter(([t]) => t === "read").map(([, x]) => x), dayAsht(), ...(R.p && prof(R.p)?.steps || [])];
  const rest = [...Object.keys(BASE).filter(id => id.startsWith("ashtottara-") && id !== s.id), "dhanur-krishna-ashtottaram", "dhanur-goda-ashtottaram"].filter(id => BASE[id] && !skip.includes(id))   // Krishna & Goda live with Dhanurmasam
    .concat(Object.keys(S.sec).filter(id => !BASE[id] && !skip.includes(id) && nvList(id).length));   // and the user's own sections that hold a namavali
  if (!rest.length) return s.b;
  return [...s.b, ["pick", rest], ...apicked().filter(id => rest.includes(id)).map(id => ["read", id])];
}
const pickName = id => secTitle(sec(id)).title.replace(/\s*(అష్టోత్తర\s*|ాష్టోత్తర\s*)?శతనామావళి\s*$|\s*Ashtottara Shatanamavali\s*$/, "");
function pickBar(rest) {
  const on = apicked().filter(id => rest.includes(id)), n = on.length;
  const face = (n ? on : rest).slice(0, 3).map(id => art(id)).join("");
  const title = n ? on.map(pickName).join(", ") : L("ఎంచుకుని చదవండి", "Choose to read");
  const sub = n ? L(`${n} ఎంచుకున్నారు · మార్చడానికి తాకండి`, `${n} chosen · tap to change`) : L(`ఒకటి లేదా ఎక్కువ · ${rest.length} అష్టోత్తరాల నుండి`, `One or more · from ${rest.length} ashtottarams`);
  return `<details class="apick${n ? " has" : ""}"${APICK_OPEN ? " open" : ""} ontoggle="APICK_OPEN=this.open"><summary><span class="apick-stack" aria-hidden="true">${face}</span><span class="readx-t"><small>${L("మరిన్ని అష్టోత్తరాలు", "More ashtottarams")}</small><b>${esc(title)}</b><i>${sub}</i></span><span class="readx-go" aria-hidden="true">${I.down}</span></summary>
  <div class="apick-grid" role="listbox" aria-multiselectable="true" aria-label="${L("అష్టోత్తరాలు ఎంచుకోండి", "Choose ashtottarams")}">${rest.map(id => { const k = on.indexOf(id); return `<button class="apick-o${k >= 0 ? " on" : ""}" data-a="apick" data-id="${esc(id)}" role="option" aria-selected="${k >= 0}">${art(id)}<span>${esc(pickName(id))}</span>${k >= 0 ? `<em aria-hidden="true">${k + 1}</em>` : ""}</button>`; }).join("")}</div>
  <div class="apick-bar">${n ? `<button class="apick-clr" data-a="apickclr">${L("అన్నీ తీసివేయి", "Clear all")}</button>` : "<span></span>"}<button class="btn apick-done" data-a="apickdone">${I.check} ${L("పూర్తయింది", "Done")}</button></div></details>`;
}
function blocks(s, bare, pancho) {               // bare: this pooja hides its procedure & notes; pancho: panchopachara wording
  const dd = /^dhanur-(tiruppavai|sattumurai)$/.test(s.id) && dhanurDay(), inHere = dd && s.b.some(([ty, tx]) => ty === "stotra" && new RegExp(`॥\\s*${dd}\\s*(\\n|$)`).test(tx));
  const alt = ALT[s.id], pick = alt ? Math.min(alt.length - 1, S.alt[s.id] | 0) : 0, altTy = alt && alt[0][2] ? alt.map(a => a[2]) : null; let si = -1;
  const altBar = alt ? `<div class="apseg altseg" role="radiogroup" aria-label="${L("ఎంచుకోండి", "Choose")}">${alt.map((n, i) => `<button class="${i === pick ? "on" : ""}" data-a="alt" data-id="${esc(s.id)}" data-v="${i}" role="radio" aria-checked="${i === pick}">${(ALT_IC[s.id] || [])[i] || ""}<b>${L(n[0], n[1])}</b></button>`).join("")}</div>` : "";
  const altAt = s.b[0]?.[0] === "vidhi" ? 0 : -1;   // the choice sits just below the opening procedure, else on top
  return (altAt < 0 ? altBar : "") + (hasSong(s.id) ? songCard(s.id) : "") + (inHere ? `<button class="pill pasu-jump" data-a="pasu">✦ ${L(`నేడు ${dd}వ పాశురం - చూడండి`, `Today's pasuram ${dd} - view`)}</button>` : "") + pickMore(s).map(([type, text], bi) => {
    if (type === "pick") return pickBar(text);
    if (altTy ? altTy.includes(type) && type !== altTy[pick] : alt && type === "stotra" && ++si !== pick) return "";
    if (isNamavali(s.id, type, text)) return namavali(text, s.id + ":" + bi);
    if (type === "fold") {                          // another section, closed until tapped (e.g. Hanuman Chalisa in Ayyappa prarthana)
      const r = sec(text); if (!r) return "";
      return `<details class="nvx"><summary class="readx">${art(r.id)}<span class="readx-t"><b>${esc(secTitle(r).title)}</b><i>${L("తాకి చదవండి", "Tap to read")}</i></span><span class="readx-go" aria-hidden="true">${I.down}</span></summary>${blocks(r, bare, pancho)}</details>`;
    }
    if (type === "read") {                          // link card: do this ashtottaram's namarchana without leaving the pooja
      const tid = dayAsht(), id = text === "today" ? tid : text, r = sec(id);
      if (!r || (text === "today" && s.b.some(([t, x]) => t === "read" && x === tid))) return "";
      const today = id === tid, done = NVPOS[nvKey(id)] | 0, total = nvList(id).length;
      const sl = nvSloka(id), ns = sl && s.b.some(([t, x]) => t === "mantra" && x.includes(sl.split("\n")[0]));   // this page already shows the prayer
      if (alt && pick === 1 && total) return `<details class="nvx" data-t="${esc(secTitle(r).title)}"${NVX_OPEN[id] ? " open" : ""} ontoggle="NVX_OPEN['${id}']=this.open"><summary class="readx${today ? " today" : ""}">${art(id)}<span class="readx-t">${today ? `<small>✦ ${L("నేటి దైవం", "Today's deity")} · ${wdLong(new Date().getDay())}</small>` : ""}<b>${esc(secTitle(r).title)}</b><i>${done && done < total ? `${L("నామార్చన కొనసాగించు", "Continue namarchana")} · ${done}/${total}` : done >= total ? L("✓ నామార్చన పూర్తయింది", "✓ Namarchana complete") : `${total} ${L("నామాలు · తాకి చదవండి", "names · tap to read")}`}</i></span><span class="readx-go" aria-hidden="true">${I.down}</span></summary>${sl && !ns ? `<div class="verse mantra">${verseHtml(sl)}</div>` : ""}${namavali(r.b[nvBlock(id)][1], nvKey(id))}</details>`;
      return `<button class="readx${today ? " today" : ""}" data-a="nvread" data-id="${esc(id)}"${ns ? ' data-ns="1"' : ""}>${art(id)}<span class="readx-t">${today ? `<small>✦ ${L("నేటి దైవం", "Today's deity")} · ${wdLong(new Date().getDay())}</small>` : ""}<b>${esc(secTitle(r).title)}</b><i>${done && done < total ? `${L("నామార్చన కొనసాగించు", "Continue namarchana")} · ${done}/${total}` : done >= total && total ? L("✓ నామార్చన పూర్తయింది - మళ్ళీ చేయవచ్చు", "✓ Namarchana complete - you can do it again") : `${total} ${L("నామాలు · తాకి నామార్చన చేయండి", "names · tap to do namarchana")}`}</i></span><span class="readx-go">${FLIC}</span></button>`;
    }
    if (bare && (type === "vidhi" || type === "note")) return bi === altAt ? altBar : "";
    if (type === "vidhi") return `<div class="vidhi"><span class="lbl">${I.leaf} ${L("విధానం", "Procedure")}</span>${esc(text)}</div>` + (bi === altAt ? altBar : "");
    text = dayLine(text).replace(/\{దైవం\}/g, daivam()).replace(/\{ఇష్టాయ\}/g, isIshta() ? ISHTA[ishta()][2] : "శ్రీ ఇష్టదేవతాభ్యో");
    if (s.g === "ashtottara" && (R.v === "rit" || R.v === "read")) text = text.replace(/\n?[^\n]*షోడశోపచారాన్ మనసా సమర్పయామి[^\n]*/g, "");   // inside a pooja the upacharas are done for real
    if (pancho) text = panchoText(text);
    if (type === "note") return `<div class="note"><span class="lbl">${I.info} ${L("సూచన", "Note")}</span>${esc(text)}</div>`;
    if (s.id.startsWith("sankalpam") && type === "mantra" && bi === s.b.findIndex(x => x[0] === "mantra")) {
      const p = panchToday(), ln = text.split("\n"), head = /^పూర్వోక్త/.test(ln[0]) ? ln.shift() : "";
      const pan = p ? `<span class="mine pan"><small>${L("నేటి పంచాంగం", "Today's panchangam")}</small>${sankalpaLine(p)}</span>` : "";
      if (text.includes("{యజమాని}")) {               // full sankalpam with placeholders (see sankalpam-ayyappa)
        const who = S.gotra || S.nama
          ? `<span class="mine">శ్రీమతః ${esc(S.gotra || "______")} గోత్రోద్భవస్య, ${esc(S.nama || "______")} నామధేయస్య, సకుటుంబస్య,</span>`
          : `<button class="addme" data-a="settings" data-v="sank">${L("+ మీ గోత్రం, పేరు సంకల్పంలో చేర్చండి", "+ Add your gotram and name to the sankalpam")}</button>`;
        return `<div class="verse ${type}">${text.split(/^\{(పంచాంగం|యజమాని|స్థలం)\}$/m).map((x, k) => k % 2 ? (x === "పంచాంగం" ? pan : x === "స్థలం" ? `<span class="mine">${placeLine()}</span>` : who) : verseHtml(x.replace(/^\n+|\n+$/g, ""))).join("")}</div>`;
      }
      const me = S.gotra || S.nama
        ? `<span class="mine">శ్రీమతః ${esc(S.gotra || "______")} గోత్రస్య, ${esc(S.nama || "______")} నామధేయస్య, సకుటుంబస్య,</span>`
        : `<button class="addme" data-a="settings" data-v="sank">${L("+ మీ గోత్రం, పేరు సంకల్పంలో చేర్చండి", "+ Add your gotram and name to the sankalpam")}</button>`;
      return `<div class="verse ${type}">${pan}${head ? verseHtml(p ? head.replace(/^పూర్వోక్త\s*/, "") : head) : ""}${me}${verseHtml(ln.join("\n"))}</div>`;
    }
    // Tiruppavai / Sattumurai: each pasuram its own verse; today's (by day of Dhanurmasam) is highlighted
    if (type === "stotra" && /^dhanur-(tiruppavai|sattumurai)$/.test(s.id)) {
      const dd = dhanurDay(), parts = text.split(/\n\s*\n/), num = v => +((v.match(/॥\s*(\d+)\s*$/) || [])[1] || 0);
      return parts.map(v => num(v) && num(v) === dd
        ? `<div class="verse ${type} pasu-today" id="pasu-today"><span class="pasu-tag">✦ ${L("నేటి పాశురం", "Today's pasuram")} · ${dd} · ${L("హారతితో రెండుసార్లు", "twice with harati")}</span>${verseHtml(v)}</div>`
        : `<div class="verse ${type}">${verseHtml(v)}</div>`).join("");
    }
    // "1. ధ్యానం: ఓం … ధ్యాయామి." on every line: an upachara list - number, the upachara's name as a small heading, its mantra below,
    // the words every line shares ("ఓం శ్రీ హరిహరపుత్రాయ నమః") on their own line, the offering below it
    const ul = text.split("\n").filter(x => x.trim()), um = ul.map(x => /^(\d+)\.\s*([^:]{2,30}):\s*(.+)$/.exec(x.trim()));
    if (ul.length >= 4 && um.every(Boolean)) {
      const w = um.map(m => m[3].split(" ")); let c = 0;
      while (c < w[0].length - 1 && w.every(x => x[c] === w[0][c] && c < x.length - 1)) c++;
      const pre = c >= 2 ? w[0].slice(0, c).join(" ") : "";
      return `<ol class="upal">${um.map((m, k) => `<li><span class="upn">${m[1]}</span><div><b>${esc(m[2])}</b><span class="upm">${pre ? `<span class="upc">${esc(pre)}</span>${esc(w[k].slice(c).join(" "))}` : esc(m[3])}</span></div></li>`).join("")}</ol>`;
    }
    return `<div class="verse ${type}">${verseHtml(text)}</div>`;
  }).join("");
}

/* ================= Song player (bundled, offline) ================= */
// Songs ship with the app in the audio/ folder next to index.html, so they play without internet.
const SONGS = { harivarasanam: { src: "audio/Harivarasanam.m4a", title: "హరివరాసనం", by: "కె.జె. ఏసుదాసు", titleEn: "Harivarasanam", byEn: "K. J. Yesudas",
  // exact line start times (seconds) recorded by ear against audio/Harivarasanam.mp3 (same timeline as the .m4a)
  times: [[25.86, 0], [36.14, 1], [46.1, 2], [50.87, 3], [66.4, 4], [75.51, 5], [85.78, 6], [95.01, 7], [125.04, 8], [134.76, 9], [145.23, 10], [154.44, 11], [189.93, 12], [199.21, 13], [208.79, 14], [218.3, 15], [248.73, 16], [258.03, 17], [267.93, 18], [272.48, 19]] } };
const timesOf = id => SONGS[id]?.times;
const hasSong = id => !!SONGS[id];
const songTitle = id => SONGS[id] ? L(SONGS[id].title, SONGS[id].titleEn) : "";
const songBy = id => SONGS[id] ? L(SONGS[id].by, SONGS[id].byEn) : "";
const fmt = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00";
const AU = new Audio(); AU.preload = "none";
let SONG = null;

function playSong(id) {
  if (!SONGS[id]) return;
  if (SONG && SONG.id === id) { AU.paused ? AU.play().catch(() => {}) : AU.pause(); return; }
  SONG = { id }; AU.src = SONGS[id].src; AU.loop = !!S.songLoop;
  AU.play().catch(() => {});
  mpRender(); mediaSession();
}
function stopSong() {
  document.querySelectorAll(".verse.sing").forEach(v => v.classList.remove("sing"));
  document.querySelectorAll(".vl.now,.vl.sung").forEach(l => l.classList.remove("now", "sung"));
  AU.pause(); SONG = null; AU.removeAttribute("src"); AU.load();
  mpRender();
}
AU.addEventListener("error", () => { if (!SONG) return; stopSong(); toast(L("పాట ఫైల్ దొరకలేదు - యాప్ ఫోల్డర్‌లోని ఫైళ్లు అన్నీ కలిపే ఉంచండి", "Song file not found - keep all the app's files together")); });

function songCard(id) {
  const playing = SONG && SONG.id === id && !AU.paused;
  return `<div class="song has${playing ? " playing" : ""}" id="song-${esc(id)}" role="region" aria-label="${L("పాట", "Song")} · ${esc(songTitle(id))}" data-song="${esc(id)}"><span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
    <div class="song-t"><small>${L("పాట · కలిసి పాడండి", "Song · sing along")}</small><b>${esc(songTitle(id))}</b><span>${esc(songBy(id))}</span></div>
    <button class="songplay" data-a="song" data-id="${esc(id)}" aria-label="${L("ప్లే / పాజ్", "Play / pause")}">${playing ? I.pause : I.play}</button>
    </div>`;
}

/* ---- Exact lyric sync: timings are [seconds, lineIndex] events, recorded once by ear ---- */
let singIdx = -2, singHold = 0;
function singLines() {
  if (!SONG) return [];
  const root = R.v === "rit" ? (prof(R.p)?.steps[R.i] === SONG.id ? $(".rit-body") : null) : document.getElementById("s-" + SONG.id);
  return root ? [...root.querySelectorAll(".verse .vl")] : [];
}
function sing(force) {
  const ls = singLines();
  if (!ls.length) return;
  const ev = timesOf(SONG.id);
  if (!ev) return;
  const t = AU.currentTime; let i = -1, last = -1;
  for (const [et, ei] of ev) { if (et > t) break; i = ei; if (ei > last) last = ei; }
  if (i === singIdx && !force) return;
  singIdx = i;
  ls.forEach((l, j) => { l.closest(".verse").classList.add("sing"); l.classList.toggle("now", j === i); l.classList.toggle("sung", j <= last && j !== i); });
  if (i >= 0 && !AU.paused && Date.now() > singHold) ls[i].scrollIntoView({ block: "center", behavior: RM ? "auto" : "smooth" });
}
function lineTap(line) {          // tap a lyric line: play from where that line is sung
  const ev = timesOf(SONG.id), j = singLines().indexOf(line), e = ev && ev.find(x => x[1] === j);
  if (!e) return;
  AU.currentTime = e[0]; AU.play().catch(() => {});
}
function mpRender() {
  const m = $("#mp");
  document.querySelectorAll(".song").forEach(c => {
    const on = SONG && SONG.id === c.dataset.song && !AU.paused;
    c.classList.toggle("playing", !!on);
    const b = c.querySelector(".songplay"); if (b) b.innerHTML = on ? I.pause : I.play;
  });
  if (!SONG) { m.hidden = true; m.classList.remove("open"); m.dataset.id = ""; return; }
  m.hidden = false;
  if (m.dataset.id !== SONG.id) {
    m.dataset.id = SONG.id;
    m.innerHTML = `<div class="mp-row"><button class="mp-open" data-a="mpopen" aria-label="${L("ప్లేయర్ వివరాలు", "Player details")}"><span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></button>
      <button class="mp-info" data-a="mpopen"><b>${esc(songTitle(SONG.id))}</b><small id="mpt">0:00</small></button>
      <button class="icbtn mp-pp" data-a="mppp" aria-label="${L("ప్లే / పాజ్", "Play / pause")}"></button><button class="icbtn" data-a="mpx" aria-label="${L("పాట ఆపు", "Stop song")}">${I.close}</button></div>
      <div class="mp-more"><input type="range" id="mps" min="0" max="1000" value="0" aria-label="${L("పాట స్థానం", "Song position")}">
      <div class="mp-ctl"><button class="pill" data-a="mpskip" data-d="-10">−10 ${L("సె.", "s")}</button><button class="pill" data-a="mploop" id="mpl"></button><button class="pill" data-a="mpskip" data-d="10">+10 ${L("సె.", "s")}</button></div></div><i class="mp-bar"><i id="mpb"></i></i>`;
  }
  m.classList.toggle("playing", !AU.paused);
  m.querySelector(".mp-pp").innerHTML = AU.paused ? I.play : I.pause;
  $("#mpl").textContent = (S.songLoop ? "✓ " : "") + L("మళ్ళీ మళ్ళీ", "Repeat");
}
function mediaSession() {
  if (!("mediaSession" in navigator) || !SONG) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({ title: songTitle(SONG.id), artist: songBy(SONG.id) || L("అర్చన", "Archana"), album: L("అర్చన · పూజా సంగీతం", "Archana · Pooja music") });
    [["play", () => AU.play()], ["pause", () => AU.pause()], ["seekbackward", () => { AU.currentTime -= 10; }], ["seekforward", () => { AU.currentTime += 10; }]]
      .forEach(([a, f]) => { try { navigator.mediaSession.setActionHandler(a, f); } catch (e) {} });
  } catch (e) {}
}

AU.addEventListener("timeupdate", () => {
  const d = AU.duration, t = AU.currentTime, b = $("#mpb"), s = $("#mps"), tt = $("#mpt");
  if (b && d) b.style.width = t / d * 100 + "%";
  if (s && d && document.activeElement !== s) s.value = Math.round(t / d * 1000);
  if (tt) tt.textContent = `${fmt(t)} / ${fmt(d)}`;
  sing();
});
["touchstart", "wheel"].forEach(ev => addEventListener(ev, () => { singHold = Date.now() + 3000; }, { passive: true }));
["play", "pause"].forEach(ev => AU.addEventListener(ev, mpRender));
AU.addEventListener("ended", () => { if (!AU.loop) stopSong(); });   // song finished (repeat off): close the player

/* ================= Views ================= */
const bar = (t, right = "", extra = "", sub = "") => `<header class="bar" id="page-header"><button class="icbtn" data-a="back" aria-label="${L("వెనుకకు", "Back")}">${I.back}</button><div class="ttl">${esc(t)}${sub}</div>${right}${extra}</header>`;
const fsBtns = () => `<button class="icbtn" data-a="fs" data-d="-1" aria-label="${L("అక్షరం చిన్నది", "Smaller text")}">A−</button><button class="icbtn" data-a="fs" data-d="1" aria-label="${L("అక్షరం పెద్దది", "Larger text")}">A+</button>`;

// Horizontal scroller with ‹ › arrows; an arrow hides at its end (hsSync), so users see there is more to swipe.
const hs = inner => `<div class="hs"><button class="hs-a l" data-a="hs" data-d="-1" aria-label="${L("వెనుకకు", "Scroll left")}">${I.back}</button>${inner}<button class="hs-a r" data-a="hs" data-d="1" aria-label="${L("ముందుకు", "Scroll right")}">${I.next}</button></div>`;
function hsSync(sc) {
  const w = sc.parentElement, x = Math.abs(sc.scrollLeft);
  w.querySelector(".l").classList.toggle("off", x < 8);
  w.querySelector(".r").classList.toggle("off", x + sc.clientWidth >= sc.scrollWidth - 8);
}
const PIN_SVG = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6l-1 6 3 3v2h-4v7l-1 1-1-1v-7H7v-2l3-3z"/></svg>`;
// Pooja tile. `sug` = reason it is suggested today (season/time) — shown quietly in the meta row; users pin tiles themselves.
const pinTxt = on => on ? L("మొదటి స్థానం నుండి తీసివేయి", "Unpin from the top") : L("ఎప్పుడూ మొదట చూపించు", "Always show first");
function tile(p, sug, big) {
  const [icon, grad] = lookOf(p), tag = "div", pinned = S.pinned.includes(p.id);
  const why = sug === true ? L("ఈ వేళకు అనుకూలం", "Suits this hour") : sug;
  return `<${tag} class="tile${big ? " big" : ""}${pinned ? " pinned" : ""}" style="--g:${grad}" ${big ? "" : `data-a="prof" data-id="${esc(p.id)}" role="button" tabindex="0" aria-label="${esc(pName(p))}"`}>
    <span><span class="inv">${esc(p.inv)}</span><span class="nm">${esc(pName(p) || L("నా పూజ", "My pooja"))}</span><span class="sub">${esc(pSub(p) || "")}</span></span>
    <span class="meta"><span>${I.clock} ${mins(p)} ${L("నిమిషాలు", "min")}</span>${why ? `<span class="why">✦ ${esc(why)}</span>` : ""}</span>
    ${GODS[icon] || !icon ? `<img class="art gart" src="${esc(icon ? `images/${icon}.webp` : deitySrc())}" alt="" loading="lazy">` : pic(icon, "art")}${big ? "" : `<span class="tacts"><button class="pill tpin${pinned ? " on" : ""}" data-a="pin" data-id="${esc(p.id)}" aria-pressed="${pinned}" aria-label="${esc(pName(p))} - ${pinTxt(pinned)}" title="${pinTxt(pinned)}">${PIN_SVG}</button></span>`}</${tag}>`;
}
const DIYA = `<svg class="diya" viewBox="0 0 32 32" aria-hidden="true"><path class="fl" d="M16 3C19.5 8.5 21 11.5 21 14A5 5 0 0 1 11 14C11 11.5 12.5 8.5 16 3Z"/><path class="fc" d="M16 9.5C17.4 12 18 13.2 18 14.4A2 2 0 0 1 14 14.4C14 13.2 14.6 12 16 9.5Z"/><path class="wk" d="M16 18.5V16"/><path class="bw" d="M3 18.5H29C27.8 25 22.6 28.5 16 28.5S4.2 25 3 18.5Z"/><path class="rm" d="M3.5 18.5H28.5"/></svg>`;
function week() {
  const set = new Set(S.done), out = [], t = new Date();
  for (let w = 0; w < 7; w++) {                                           // this week, ఆది → శని
    const d = new Date(t); d.setDate(t.getDate() - t.getDay() + w);
    out.push(`<div class="day${set.has(dkey(d)) ? " lit" : ""}${w === t.getDay() ? " now" : ""}${w > t.getDay() ? " fut" : ""}">${DIYA}<span>${wdShort(w)}</span></div>`);
  }
  const n = streak();
  return `<div class="wk"><div class="week" aria-label="${L("ఈ వారం పూజలు", "This week's poojas")}">${out.join("")}</div><p class="streak">${n ? L(`వరుసగా <b>${n}</b> ${n === 1 ? "రోజు" : "రోజులు"} మీ దీపం వెలిగింది`, `Your lamp has been lit <b>${n}</b> ${n === 1 ? "day" : "days"} in a row`) : L("పూజ పూర్తి చేసిన రోజున ఇక్కడ దీపం వెలుగుతుంది", "A lamp lights up here on each day you complete a pooja")}</p></div>`;
}
function timeline(p, cur = -1, act = "start") {
  let last = "";
  return `<ol class="tl">${p.steps.map((id, i) => {
    const s = sec(id), gh = s.g !== last ? (last = s.g, `<li class="tl-g">${esc(grpT(s.g))}</li>`) : "";
    return gh + `<li><button class="tl-i${i === cur ? " cur" : ""}" data-a="${act}" data-id="${esc(p.id)}" data-i="${i}"><span class="n">${i + 1}</span><span class="t">${esc(secTitle(s).title)}</span><span class="m">${s.m} ${L("ని.", "min")}</span></button></li>`;
  }).join("")}</ol>`;
}
const upaBadge = (p, n, long) => !n || p && p.quick && S.pancho[p.id] === 2 ? "" : p && S.pancho[p.id] === 1 && p.canPancho
  ? (PANCHO.indexOf(n) < 5 ? `${L(long ? "పంచోపచారం" : "ఉపచారం", long ? "Panchopachara" : "Upachara")} ${long ? "· " : ""}${PANCHO.indexOf(n) + 1}` : "")
  : `${L(long ? "షోడశోపచారం" : "ఉపచారం", long ? "Shodashopachara" : "Upachara")} ${long ? "· " : ""}${n}`;
function article(s, i, bare, p) {
  const d = secTitle(s);
  return `<article class="step" id="s-${esc(s.id)}" data-i="${i ?? ""}">
    <div class="step-k">${i != null ? `<span class="no">${String(i + 1).padStart(2, "0")}</span>` : ""}${upaBadge(p, d.n) ? `<span class="badge">${upaBadge(p, d.n)}</span>` : ""}<span>${s.m} ${L("నిమి.", "min")}</span><button class="pill" data-a="edit" data-id="${esc(s.id)}" aria-label="${L("ఈ విభాగాన్ని సవరించు", "Edit this section")}">${I.edit} ${L("సవరించు", "Edit")}</button></div>
    <div class="step-hd">${art(s.id)}<h2>${esc(d.title)}</h2></div>${blocks(s, bare, isPancho(p))}</article>`;
}

const V = {};
// Today's panchangam in the order recited in sankalpam: samvatsara, ayana, ritu, masa, paksha, then the five limbs (tithi, vara, nakshatra, yoga, karana).
let PANCH_OPEN = false, PANCH_DAY = 0;                    // card closed by default; PANCH_DAY = selected day offset (−7 … +7)
function moonSvg(e) {                                     // lit part of the moon for elongation e (0 = new, 180 = full)
  const r = 20, rx = Math.abs(r * Math.cos(e * Math.PI / 180)).toFixed(2), wax = e < 180, s = wax ? (e < 90 ? 0 : 1) : (e > 270 ? 1 : 0);
  return `<svg class="pmoon" viewBox="-24 -24 48 48" aria-hidden="true"><circle r="${r}" class="m-dark"/><path class="m-lit" d="M0,-${r} A${r},${r} 0 0,${wax ? 1 : 0} 0,${r} A${rx},${r} 0 0,${s} 0,-${r}Z"/><circle r="${r}" class="m-rim"/></svg>`;
}
function panchDay(off = 0) {                              // panchangam for today + off days; cached per day & place
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + off);
  const k = d.toDateString() + JSON.stringify(S.loc), c = panchDay.c || (panchDay.c = {});
  if (!(k in c)) { try { c[k] = PN.today(d, S.loc || undefined); c[k].date = d; } catch (e) { c[k] = null; } }
  return c[k];
}
const panchToday = () => panchDay(0);
const sankalpaLine = p => `శ్రీ ${p.samvatsara} నామ సంవత్సరే, ${p.ayana.replace(/ం$/, "ే")}, ${p.ritu === "శరత్" ? "శరదృతౌ" : p.ritu + " ఋతౌ"}, ${p.masa} మాసే, ${p.paksha} పక్షే, ${p.tithiS}, ${p.vara[1]} వాసరే, ${p.nak} నక్షత్రే, ${p.yoga} యోగే, ${p.karana} కరణే,`;
// Sankalpam place, from the user's location (Hyderabad when none): direction from Srisailam, and the rivers it lies between.
// ponytail: rivers by latitude bands (Godavari line from 18.8° at 78°E to 17° at 81.8°E), not real river courses.
function placeLine() {
  const { lat, lon } = S.loc || { lat: 17.385, lon: 78.487 }, SL = { lat: 16.074, lon: 78.868 };
  if (lat < 6 || lat > 37 || lon < 68 || lon > 98) return "స్వగృహే,";                 // outside Bharatam: no Srisaila / river line
  const dy = lat - SL.lat, dx = (lon - SL.lon) * Math.cos(lat * Math.PI / 360 + SL.lat * Math.PI / 360);
  const dirs = ["ఉత్తర", "ఈశాన్య", "పూర్వ", "ఆగ్నేయ", "దక్షిణ", "నైరృతి", "పశ్చిమ", "వాయవ్య"];
  const near = Math.hypot(dx, dy) < .15, dir = dirs[Math.round(((Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360) / 45) % 8];
  const god = 18.8 - Math.max(0, Math.min(1, (lon - 78) / 3.8)) * 1.8;
  const river = lat > god ? "గోదావర్యాః ఉత్తర తీరే" : lat > 16.2 ? "కృష్ణా గోదావర్యోః మధ్యదేశే" : lat > 11 ? "కృష్ణా కావేర్యోః మధ్యదేశే" : "కావేర్యాః దక్షిణ తీరే";
  return `${near ? "శ్రీశైల క్షేత్రే" : `శ్రీశైలస్య ${dir} ప్రదేశే`}, ${river}, స్వగృహే,`;
}
// "{దైవం}" in shared steps (తీర్థం): the deity of the pooja being done.
const DAIVAM = { ayyappa: "శ్రీ అయ్యప్ప", varahi: "శ్రీ వారాహీ" };
// Ishta deity for the nitya poojas: only deities with an ashtottaram. key: [picture, name stem, dative for "... నమః"]
const ISHTA = { venkateswara: ["venkateswara", "శ్రీ వేంకటేశ్వర స్వామి", "శ్రీ వేంకటేశ్వరాయ"], shiva: ["shiva", "శ్రీ పరమేశ్వర", "శ్రీ పరమేశ్వరాయ"],
  vishnu: ["vishnu", "శ్రీ మహావిష్ణు", "శ్రీ మహావిష్ణవే"], lakshmi: ["lakshmi", "శ్రీ మహాలక్ష్మీ", "శ్రీ మహాలక్ష్మ్యై"], anjaneya: ["hanuman", "శ్రీ ఆంజనేయ స్వామి", "శ్రీ ఆంజనేయాయ"],
  subrahmanya: ["subrahmanya", "శ్రీ సుబ్రహ్మణ్యేశ్వర స్వామి", "శ్రీ సుబ్రహ్మణ్యేశ్వరాయ"], surya: ["surya", "శ్రీ సూర్యనారాయణ స్వామి", "శ్రీ సూర్యనారాయణాయ"],
  shirdisai: ["saibaba", "శ్రీ సాయినాథ", "శ్రీ సాయినాథాయ"], ayyappa: ["ayyappa", "శ్రీ ధర్మశాస్తా", "శ్రీ ధర్మశాస్త్రే"], ganesha: ["ganesha", "శ్రీ మహాగణపతి", "శ్రీ మహాగణాధిపతయే"] };
const ISHTA_PROF = ["morning", "evening"];
const ishta = () => ISHTA[S.ishta] ? S.ishta : Object.keys(ISHTA).find(k => ISHTA[k][0] === S.deity) || "venkateswara";   // default: the sanctum deity
const isIshta = () => ISHTA_PROF.includes(R.p);
const daivam = () => { const p = R.p && prof(R.p); return (isIshta() && ISHTA[ishta()][1]) || (p && (DAIVAM[p.id] || (GODS[p.god] && (/^శ్రీ/.test(GODS[p.god]) ? GODS[p.god] : "శ్రీ " + GODS[p.god])))) || "శ్రీ పరమేశ్వర"; };
const teDate = d => { try { return new Intl.DateTimeFormat(L("te-IN", "en-IN"), { day: "numeric", month: "long", year: "numeric" }).format(d); } catch (e) { return d.toLocaleDateString(); } };
const pTime = (d, base) => { const h = d.getHours(), t = ((h + 11) % 12 + 1) + ":" + String(d.getMinutes()).padStart(2, "0");
  return (d.toDateString() === base.toDateString() ? "" : L("మరునాడు ", "next day ")) + (S.lang === "en" ? t + (h < 12 ? " AM" : " PM") : (h < 12 ? "ఉ. " : h < 16 ? "మ. " : h < 19 ? "సా. " : "రా. ") + t); };
// Festival banner: colour, picture and a one-line meaning for each festival/vratam
const FEST_LOOK = [
  [/భోగి|కనుమ/, "surya", "#7A1F06,#D4561A 58%,#F7B23B"], [/గురు పౌర్ణమి/, "vyasa", "#5A2A0C,#A8551B 58%,#F2C46B"],
  [/శ్రీరామ/, "rama", "#16306E,#2F5FC4 58%,#D9A441"], [/కృష్ణాష్టమి|గీతా/, "krishna", "#16306E,#2F5FC4 58%,#D9A441"], [/ధనుర్మాస/, "goda", "#5A0E2E,#B0305A 58%,#E8A24A"],
  [/నృసింహ/, "narasimha", "#7A2A0C,#C8551B 58%,#F2B544"], [/ఏకాదశి|క్షీరాబ్ది/, "vishnu", "#16306E,#2F5FC4 58%,#D9A441"], [/హనుమాన్/, "hanuman", "#7A2A0C,#C8551B 58%,#F2B544"],
  [/శివరాత్రి|ప్రదోషం|కార్తీక|నాగుల/, "shiva", "#22263F,#4F4787 58%,#B892D6"], [/వారాహీ/, "varahi", "#5A0B16,#A3172B 58%,#E2733A"],
  [/వరలక్ష్మీ|దీపావళి|నరక|అక్షయ/, "lakshmi", "#7C1235,#C8325A 58%,#F2A541"], [/నవరాత్రులు|విజయదశమి|దుర్గాష్టమి|మహర్నవమి|బోనాలు/, "durga", "#7C1235,#C8325A 58%,#F2A541"],
  [/బతుకమ్మ|తద్దె/, "kalasham", "#7C1235,#C8325A 58%,#F2A541"],
  [/వినాయక|సంకష్టహర|అనంత/, "ganesha", "#9A3412,#E0662A 58%,#F5C84B"], [/శ్రీ పంచమి/, "saraswati", "#1F4E5A,#2F8C8C 58%,#F0CF7E"],
  [/దత్త/, "dattatreya", "#1F4E5A,#2F8C8C 58%,#F0CF7E"], [/సుబ్రహ్మణ్య/, "subrahmanya", "#1F4E5A,#2F8C8C 58%,#F0CF7E"], [/ఋషి/, "valmiki", "#1F4E5A,#2F8C8C 58%,#F0CF7E"],
  [/మండల|మకర/, "ayyappa", "#1B1410,#5A3418 58%,#D4822B"], [/పౌర్ణమి|రాఖీ|హోళీ/, "harati", "#2E245E,#6A4FB6 58%,#F0CF7E"],
  [/అమావాస్య/, "deepam", "#151B26,#3A4456 58%,#C99A4A"], [/సంక్రాంతి|సంక్రమణం|రథ సప్తమి|ఉగాది|నాగ/, "surya", "#8A3A06,#DB7A12 58%,#F7D25A"]];
const FEST_NOTE = { "ఏకాదశి": "ఉపవాసం · శ్రీ మహావిష్ణు ఆరాధన", "వైకుంఠ ఏకాదశి": "ఉత్తర ద్వార దర్శనం · ఉపవాసం", "తొలి ఏకాదశి": "శయన ఏకాదశి · చాతుర్మాస్య ప్రారంభం",
  "పౌర్ణమి": "సత్యనారాయణ వ్రతం · చంద్ర దర్శనం", "అమావాస్య": "పితృ తర్పణం · దీపారాధన", "సంకష్టహర చతుర్థి": "గణపతి ఆరాధన · చంద్రోదయ దర్శనం",
  "ప్రదోషం": "సాయంకాల శివారాధన", "మాస శివరాత్రి": "శివ అభిషేకం · జాగరణ", "మహా శివరాత్రి": "ఉపవాసం · జాగరణ · రుద్రాభిషేకం",
  "ఉగాది": "ఉగాది పచ్చడి · పంచాంగ శ్రవణం", "శ్రీరామ నవమి": "సీతారామ కల్యాణం", "అక్షయ తృతీయ": "దానం · శుభారంభం", "హనుమాన్ జయంతి": "హనుమాన్ చాలీసా పారాయణం",
  "గురు పౌర్ణమి": "గురు పూజ · వ్యాస పూర్ణిమ", "నాగ పంచమి": "నాగదేవత ఆరాధన", "శ్రావణ పౌర్ణమి · రాఖీ": "రక్షాబంధనం · యజ్ఞోపవీత ధారణ",
  "వరలక్ష్మీ వ్రతం": "శ్రీ వరలక్ష్మీ అమ్మవారి వ్రతం", "శ్రీ కృష్ణాష్టమి": "ఉపవాసం · అర్ధరాత్రి కృష్ణ జననం", "వినాయక చవితి": "మట్టి గణపతి పూజ · పత్రి పూజ",
  "దేవీ నవరాత్రులు ప్రారంభం": "కలశ స్థాపన · దేవీ ఆరాధన", "విజయదశమి": "శమీ పూజ · విజయ యాత్ర", "నరక చతుర్దశి": "అభ్యంగన స్నానం", "దీపావళి": "లక్ష్మీ పూజ · దీపాలంకరణ",
  "కార్తీక పౌర్ణమి": "జ్వాలా తోరణం · దీపదానం", "రథ సప్తమి": "సూర్యారాధన · జిల్లేడు స్నానం", "హోళీ పౌర్ణమి": "కామ దహనం", "వారాహీ నవరాత్రులు": "శ్రీ వారాహీ అమ్మవారి ఆరాధన",
  "మకర సంక్రాంతి · మకరజ్యోతి": "మకరజ్యోతి దర్శనం · పొంగలి", "వృశ్చిక సంక్రమణం · మండల కాలం ప్రారంభం": "అయ్యప్ప మాలధారణ ప్రారంభం",
  "భోగి": "భోగి మంటలు · భోగి పళ్ళు", "కనుమ": "పశువుల పూజ · కనుమ పండుగ", "ముక్కనుమ": "ముక్కనుమ · సంక్రాంతి ముగింపు", "శ్రీ పంచమి": "సరస్వతీ పూజ · అక్షరాభ్యాసం",
  "భీష్మ ఏకాదశి": "విష్ణు సహస్రనామ పారాయణం", "నృసింహ జయంతి": "శ్రీ లక్ష్మీ నృసింహ ఆరాధన", "ఋషి పంచమి": "సప్త ఋషుల పూజ", "అనంత చతుర్దశి": "అనంత వ్రతం · గణేశ నిమజ్జనం",
  "ఉండ్రాళ్ల తద్దె": "ఉండ్రాళ్ల తద్దె నోము", "మహాలయ అమావాస్య": "పితృ తర్పణం · ఎంగిలి పూల బతుకమ్మ", "దుర్గాష్టమి · సద్దుల బతుకమ్మ": "దుర్గా పూజ · సద్దుల బతుకమ్మ",
  "మహర్నవమి": "ఆయుధ పూజ · సరస్వతీ పూజ", "అట్ల తద్దె": "అట్ల తద్దె నోము · చంద్ర దర్శనం", "కార్తీక మాసం ప్రారంభం": "కార్తీక స్నానం · దీపారాధన",
  "కార్తీక సోమవారం": "శివ అభిషేకం · ఉపవాసం", "నాగుల చవితి": "పుట్టలో పాలు పోయడం · నాగదేవత పూజ", "క్షీరాబ్ది ద్వాదశి": "తులసి కల్యాణం · దీపారాధన",
  "సుబ్రహ్మణ్య షష్ఠి": "సుబ్రహ్మణ్య స్వామి ఆరాధన", "గీతా జయంతి": "భగవద్గీతా పారాయణం", "దత్త జయంతి": "శ్రీ దత్తాత్రేయ ఆరాధన",
  "ఆషాఢ బోనాలు": "మహంకాళి అమ్మవారికి బోనం", "ధనుస్సు సంక్రమణం · ధనుర్మాసం ప్రారంభం": "తిరుప్పావై · ధనుర్మాస పూజ" };
const FEST_NOTE_EN = { "ఏకాదశి": "Fasting · worship of Sri Maha Vishnu", "వైకుంఠ ఏకాదశి": "Uttara dwara darshanam · fasting", "తొలి ఏకాదశి": "Shayana Ekadashi · Chaturmasya begins",
  "పౌర్ణమి": "Satyanarayana Vratam · moon darshan", "అమావాస్య": "Pitru tarpanam · lamp lighting", "సంకష్టహర చతుర్థి": "Ganapati worship · moonrise darshan",
  "ప్రదోషం": "Evening Shiva worship", "మాస శివరాత్రి": "Shiva abhishekam · night vigil", "మహా శివరాత్రి": "Fasting · night vigil · Rudrabhishekam",
  "ఉగాది": "Ugadi pachadi · panchanga shravanam", "శ్రీరామ నవమి": "Sita Rama Kalyanam", "అక్షయ తృతీయ": "Charity · auspicious beginnings", "హనుమాన్ జయంతి": "Hanuman Chalisa parayanam",
  "గురు పౌర్ణమి": "Guru pooja · Vyasa Purnima", "నాగ పంచమి": "Worship of the Naga devatas", "శ్రావణ పౌర్ణమి · రాఖీ": "Rakshabandhan · sacred thread ceremony",
  "వరలక్ష్మీ వ్రతం": "Sri Varalakshmi Ammavari Vratam", "శ్రీ కృష్ణాష్టమి": "Fasting · Krishna's midnight birth", "వినాయక చవితి": "Clay Ganapati pooja · patri pooja",
  "దేవీ నవరాత్రులు ప్రారంభం": "Kalasha sthapana · Devi worship", "విజయదశమి": "Shami pooja · Vijaya yatra", "నరక చతుర్దశి": "Abhyanga snanam", "దీపావళి": "Lakshmi pooja · lamps everywhere",
  "కార్తీక పౌర్ణమి": "Jwala toranam · deepa danam", "రథ సప్తమి": "Surya worship · jilledu snanam", "హోళీ పౌర్ణమి": "Kama dahanam", "వారాహీ నవరాత్రులు": "Worship of Sri Varahi Ammavaru",
  "మకర సంక్రాంతి · మకరజ్యోతి": "Makarajyothi darshan · pongali", "వృశ్చిక సంక్రమణం · మండల కాలం ప్రారంభం": "Ayyappa mala dharana begins",
  "భోగి": "Bhogi bonfire · bhogi pallu", "కనుమ": "Cattle pooja · Kanuma festival", "ముక్కనుమ": "Mukkanuma · end of Sankranti", "శ్రీ పంచమి": "Saraswati pooja · Aksharabhyasam",
  "భీష్మ ఏకాదశి": "Vishnu Sahasranama parayanam", "నృసింహ జయంతి": "Sri Lakshmi Narasimha worship", "ఋషి పంచమి": "Worship of the Sapta Rishis", "అనంత చతుర్దశి": "Ananta Vratam · Ganesha nimajjanam",
  "ఉండ్రాళ్ల తద్దె": "Undralla Tadde nomu", "మహాలయ అమావాస్య": "Pitru tarpanam · Engili Pula Bathukamma", "దుర్గాష్టమి · సద్దుల బతుకమ్మ": "Durga pooja · Saddula Bathukamma",
  "మహర్నవమి": "Ayudha pooja · Saraswati pooja", "అట్ల తద్దె": "Atla Tadde nomu · moon darshan", "కార్తీక మాసం ప్రారంభం": "Kartika snanam · lamp lighting",
  "కార్తీక సోమవారం": "Shiva abhishekam · fasting", "నాగుల చవితి": "Milk offered at the anthill · Naga pooja", "క్షీరాబ్ది ద్వాదశి": "Tulasi Kalyanam · lamp lighting",
  "సుబ్రహ్మణ్య షష్ఠి": "Worship of Subrahmanya Swamy", "గీతా జయంతి": "Bhagavad Gita parayanam", "దత్త జయంతి": "Worship of Sri Dattatreya",
  "ఆషాఢ బోనాలు": "Bonam offered to Mahankali Ammavaru", "ధనుస్సు సంక్రమణం · ధనుర్మాసం ప్రారంభం": "Tiruppavai · Dhanurmasa pooja" };
const festNote = f => S.lang === "en" ? FEST_NOTE_EN[f] || (/సంక్రమణం$/.test(f) ? `Sun enters ${PN.en(f.replace(" సంక్రమణం", ""))} · punyakalam` : "")
  : FEST_NOTE[f] || (/సంక్రమణం$/.test(f) ? `సూర్యుడు ${f.replace(" సంక్రమణం", "")} రాశిలోకి · పుణ్యకాలం` : "");
const pv = s => S.lang === "en" ? PN.en(s) : s;            // panchangam value / festival name for display
function festBanner(list, when) {
  const [, art, g] = FEST_LOOK.find(([re]) => re.test(list[0])) || [0, "deepam", "#7A2A0C,#C8551B 58%,#F2B544"];
  return `<span class="fx${when ? " soon" : ""}" style="--fx:linear-gradient(120deg,${g})">${pic(art, "fx-ic")}
    <span class="fx-t"><small>${when || L("ఈరోజు విశేషం", "Today's occasion")}</small><b>${pv(list[0])}</b>${festNote(list[0]) ? `<i>${festNote(list[0])}</i>` : ""}
    ${list.length > 1 ? `<span class="fx-more">${list.slice(1).map(f => `<em>${pv(f)}</em>`).join("")}</span>` : ""}</span></span>`;
}
// Day of Dhanurmasam (1–30, counted from Dhanu sankranti) — tells which Tiruppavai pasuram is sung today; 0 outside the month.
function dhanurDay() {
  const p = panchDay(0); if (!p || p.sunRasi !== 8 && !p.fest.some(f => /ధనుస్సు/.test(f))) return 0;
  for (let k = 0; k <= 31; k++) { const q = panchDay(-k); if (q && q.fest.some(f => /ధనుస్సు/.test(f))) return Math.min(30, k + 1); }
  return 0;
}
// Where sunrise is computed for (panchangam card and settings)
const locWhere = () => S.loc ? `${L("మీ ప్రాంతం", "Your location")} (${Math.abs(S.loc.lat).toFixed(2)}°${S.loc.lat < 0 ? L("ద", "S") : L("ఉ", "N")}, ${Math.abs(S.loc.lon).toFixed(2)}°${S.loc.lon < 0 ? L("ప", "W") : L("తూ", "E")})` : L("హైదరాబాద్", "Hyderabad");
function panchCard() {
  const p = panchDay(PANCH_DAY); if (!p) return "";
  const tm = d => pTime(d, p.date), isToday = PANCH_DAY === 0;
  const limb = (k, v, end, nx) => `<li><small>${k}</small><b>${pv(v)}</b>${end ? `<span><em>${L(`${tm(end)} వరకు`, `until ${tm(end)}`)}</em>${L("తర్వాత", "then")} ${pv(nx)}</span>` : "<span></span>"}</li>`;
  const where = locWhere();
  const tmr = isToday && panchDay(1);
  const days = [];
  for (let o = PANCH_DAY - 7; o <= PANCH_DAY + 7; o++) {          // a week either side of the selected day
    const q = panchDay(o); if (!q) continue;
    days.push(`<button class="pday${o === PANCH_DAY ? " on" : ""}${o === 0 ? " now" : ""}${q.fest.length ? " fest" : ""}" data-a="pday" data-d="${o}" aria-label="${teDate(q.date)}"><small>${o === 0 ? L("నేడు", "Today") : wdShort(q.date.getDay())}</small><b>${q.date.getDate()}</b><span>${pv(q.tithi)}</span></button>`);
  }
  return `<details class="panch" id="panchangam-card"${PANCH_OPEN ? " open" : ""} ontoggle="PANCH_OPEN=this.open;if(this.open)centerDay()"><summary>${moonSvg(p.elong)}
      <span class="panch-sum"><small>${L(p.vara[0], WD_LONG_EN[p.date.getDay()])} · ${esc(teDate(p.date))}${isToday ? "" : L(" · ఎంచుకున్న రోజు", " · selected day")}</small><b>${pv(p.masa)} ${p.paksha === "శుక్ల" ? L("శుద్ధ", "Shuddha") : L("బహుళ", "Bahula")} ${pv(p.tithi)}</b><i>${L(`${p.nak} నక్షత్రం · ${p.samvatsara} నామ సంవత్సరం`, `Nakshatra ${pv(p.nak)} · ${pv(p.samvatsara)} Samvatsaram`)}</i>
      </span><span class="panch-chev">${I.down}</span>
      ${p.fest.length ? festBanner(p.fest, isToday ? "" : L("ఆ రోజు విశేషం", "Occasion that day")) : tmr && tmr.fest.length ? festBanner(tmr.fest, L("రేపు", "Tomorrow")) : ""}
      <span class="pmini"><span><small>${L("సూర్యోదయం", "Sunrise")}</small>${pTime(p.sunrise, p.date)}</span><span><small>${pv(p.tithi)}</small>${L(`${pTime(p.tithiEnd, p.date)} వరకు`, `until ${pTime(p.tithiEnd, p.date)}`)}</span><span><small>${L("సూర్యాస్తమయం", "Sunset")}</small>${pTime(p.sunset, p.date)}</span></span>
      ${p.fest.length && tmr && tmr.fest.length ? `<span class="fx-next">${L("రేపు", "Tomorrow")} · <b>${pv(tmr.fest[0])}</b></span>` : ""}</summary>
    <div class="panch-b">
      <div class="pdate" id="panchangam-date"><label>${I.cal} ${L("తేదీ ఎంచుకోండి", "Pick a date")}<input type="date" value="${dkey(p.date)}" min="${dkey(new Date(Date.now() - 365 * 864e5))}" max="${dkey(new Date(Date.now() + 365 * 864e5))}" onchange="pickDate(this.value)"></label>
        ${isToday ? "" : `<button class="pill ptoday" data-a="pday" data-d="0">← ${L("నేడు", "Today")}</button>`}</div>
      <div class="pdays" id="panchangam-days" role="tablist" aria-label="${L("ఎంచుకున్న రోజుకు ముందు, తర్వాత వారం", "A week before and after the selected day")}">${days.join("")}</div>
      <div class="panch-c"><div><small>${L("ఆయనం", "Ayanam")}</small><b>${pv(p.ayana)}</b></div><div><small>${L("ఋతువు", "Ritu")}</small><b>${pv(p.ritu)}</b></div><div><small>${L("మాసం", "Masam")}</small><b>${pv(p.masa)}</b></div><div><small>${L("పక్షం", "Paksham")}</small><b>${pv(p.paksha)}</b></div></div>
      <ul class="panch-l" id="pancha-angalu" aria-label="${L("పంచ అంగాలు", "Five limbs")}">${limb(L("తిథి", "Tithi"), p.tithi, p.tithiEnd, p.tithiN)}${limb(L("వారం", "Varam"), p.vara[0])}${limb(L("నక్షత్రం", "Nakshatram"), p.nak, p.nakEnd, p.nakN)}${limb(L("యోగం", "Yogam"), p.yoga, p.yogaEnd, p.yogaN)}${limb(L("కరణం", "Karanam"), p.karana, p.karEnd, p.karN)}</ul>
      <div class="psun"><div><small>${L("సూర్యోదయం", "Sunrise")}</small><b>${tm(p.sunrise)}</b></div><div><small>${L("సూర్యాస్తమయం", "Sunset")}</small><b>${tm(p.sunset)}</b></div></div>
      <p class="panch-s" id="panchangam-sankalpam"><small>${L("సంకల్పంలో చెప్పుకోవలసినది", "To recite in the sankalpam")}</small>${sankalpaLine(p).slice(0, -1)}</p>
      <div class="panch-f"><span>${where}</span><span><button class="pill" data-a="loc">${I.pin} ${S.loc ? L("నవీకరించు", "Update") : L("నా ప్రాంతం", "My location")}</button> <button class="pill" data-a="pshare">${I.share} ${L("పంచుకోండి", "Share")}</button></span></div>
    </div></details>`;
}
// Show the panchangam of any day within a year before or after today.
function showPanchDay(off) {
  PANCH_DAY = Math.max(-365, Math.min(365, off | 0)); PANCH_OPEN = true; render({ keep: 1 });
}
function centerDay() {                            // scroll the 15-day strip so the selected day sits in the middle
  requestAnimationFrame(() => { const b = $(".pday.on"), s = $(".pdays"); if (b && s) s.scrollLeft = b.offsetLeft - s.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; });
}
function pickDate(v) {
  const [y, m, d] = String(v).split("-").map(Number); if (!y) return;
  const t0 = new Date(); t0.setHours(12, 0, 0, 0);
  showPanchDay(Math.round((new Date(y, m - 1, d, 12) - t0) / 864e5));
}
async function sharePanch() {
  const p = panchDay(PANCH_DAY); if (!p) return;
  const tm = d => pTime(d, p.date);
  const text = (S.lang === "en" ? [`🪔 ${WD_LONG_EN[p.date.getDay()]}, ${teDate(p.date)} - Panchangam`, `Sri ${pv(p.samvatsara)} Samvatsaram · ${pv(p.ayana)} · ${pv(p.ritu)} Ritu · ${pv(p.masa)} Masam · ${pv(p.paksha)} Paksham`,
    `Tithi: ${pv(p.tithi)} (until ${tm(p.tithiEnd)})`, `Nakshatram: ${pv(p.nak)} (until ${tm(p.nakEnd)})`, `Yogam: ${pv(p.yoga)} · Karanam: ${pv(p.karana)}`,
    `Sunrise ${tm(p.sunrise)} · Sunset ${tm(p.sunset)}`, ...(p.fest.length ? [`${p.fest.map(pv).join(", ")}`] : []), "- Archana"] : [`🪔 ${p.vara[0]}, ${teDate(p.date)} - పంచాంగం`, `శ్రీ ${p.samvatsara} నామ సంవత్సరం · ${p.ayana} · ${p.ritu} ఋతువు · ${p.masa} మాసం · ${p.paksha} పక్షం`,
    `తిథి: ${p.tithi} (${tm(p.tithiEnd)} వరకు)`, `నక్షత్రం: ${p.nak} (${tm(p.nakEnd)} వరకు)`, `యోగం: ${p.yoga} · కరణం: ${p.karana}`,
    `సూర్యోదయం ${tm(p.sunrise)} · సూర్యాస్తమయం ${tm(p.sunset)}`, ...(p.fest.length ? [`${p.fest.join(", ")}`] : []), "- అర్చన"]).join("\n");
  shareText(L("నేటి పంచాంగం", "Today's Panchangam"), text, L("పంచాంగం కాపీ అయింది - ఎక్కడైనా పేస్ట్ చేయండి", "Panchangam copied - paste it anywhere"));
}
// Phone share sheet (text only: apps like WhatsApp put a title above the text, and our text already starts with one), else copy, else a box to copy from. True when it was shared or copied.
async function shareText(title, text, copied) {
  try { if (navigator.share) { await navigator.share({ text }); return true; } } catch (e) { if (e.name === "AbortError") return false; }
  try { await navigator.clipboard.writeText(text); toast(copied); return true; }
  catch (e) { ask({ t: title, m: L("కాపీ చేసి పంపండి", "Copy and share"), input: text, ok: L("సరే", "OK") }); return false; }
}
/* ================= Share Archana with others (settings, pooja complete, home card, footer) ================= */
const APP_URL = "https://archanatelugu.github.io/archana/";
async function shareApp() {
  const text = (S.lang === "en" ? ["🪔 Archana - Vaidika Pooja Margadarshi",
    "Step-by-step Telugu pooja guide, ashtottarams with count tracking, daily panchangam, sankalpam and a daily Gita sloka, all in one place.",
    "Works offline and completely free.", `${APP_URL}`]
    : ["🪔 అర్చన - వైదిక పూజా మార్గదర్శి",
    "దశలవారీ పూజా విధానం, అష్టోత్తరాలు, పంచాంగం, సంకల్పం, రోజుకో గీతా శ్లోకం - అన్నీ తెలుగులో, ఒకేచోట.",
    "ఆఫ్‌లైన్‌లోనూ పనిచేస్తుంది & పూర్తిగా ఉచితం.", `${APP_URL}`]).join("\n");
  if (await shareText(L("అర్చన", "Archana"), text, L("సందేశం కాపీ అయింది - వాట్సాప్‌లో పేస్ట్ చేయండి", "Message copied - paste it in WhatsApp"))) { S.shareHide = Date.now(); save(); if (R.v === "home") render({ keep: 1 }); }
}
// Home card: only after 3 days of pooja (the app has proven itself), never with the install card; ✕ or a share hides it for 60 days.
function shareCard() {
  if (S.done.length < 3 || Date.now() - (+S.shareHide || 0) < 60 * 864e5) return "";
  return `<div class="inst" id="share-app"><span class="inst-logo" aria-hidden="true"></span><div class="inst-t"><b>${L("అర్చనను మీ వారికి పంపండి", "Share Archana with your family")}</b><small>${L("తెలుగులో పూజా మార్గదర్శి, ఇంటర్నెట్ లేకున్నా పనిచేస్తుంది", "A Telugu pooja guide that works even offline")}</small></div>
    <button class="btn pri" data-a="shareapp">${L("ఇతరులకు పంపండి", "Share")}</button><button class="icbtn inst-x" data-a="sharehide" aria-label="${L("ఇప్పుడు వద్దు", "Not now")}">${I.close}</button></div>`;
}
// Ask the browser/phone for location (it shows its own permission prompt); only rough coordinates are kept, on this device.
function askLoc(quiet) {
  S.locAsked = 1; save();
  if (!navigator.geolocation) { quiet || toast(L("ఈ బ్రౌజర్‌లో ప్రాంతం అందుబాటులో లేదు", "Location is not available in this browser")); return; }
  navigator.geolocation.getCurrentPosition(pos => {
    S.loc = { lat: +pos.coords.latitude.toFixed(3), lon: +pos.coords.longitude.toFixed(3) }; save();
    const w = $("#locwhere"); if (w) w.textContent = locWhere();
    if (R.v === "home") render({ keep: 1 }); quiet || toast(L("మీ ప్రాంతం ప్రకారం సూర్యోదయం", "Sunrise now follows your location"));
  }, err => {
    if (err.code === 1) { S.loc = null; save(); if (R.v === "home") render({ keep: 1 }); }       // permission refused → back to Hyderabad
    const w = $("#locwhere"); if (w) w.textContent = locWhere();
    // once refused, the browser never asks again by itself: say where to allow it
    quiet || toast(err.code === 1 ? L("ప్రాంతం అనుమతి నిలిపివేయబడింది. బ్రౌజర్ లేదా ఫోన్ సెట్టింగ్స్‌లో అర్చనకు ప్రాంతం అనుమతి ఇచ్చి (చిరునామా పక్కన ఉన్న తాళం గుర్తు), మళ్ళీ నొక్కండి. అప్పటివరకు హైదరాబాద్ సూర్యోదయం.", "Location is blocked for Archana. Allow it in your browser or phone settings (the lock icon next to the address), then tap again. Until then, Hyderabad sunrise.") : L("ప్రాంతం దొరకలేదు - మళ్ళీ ప్రయత్నించండి", "Location not found - please try again"), err.code === 1 ? 7000 : 2300);
  },
    { enableHighAccuracy: false, timeout: 15000, maximumAge: 6 * 36e5 });
}
V.home = () => {
  const now = new Date(), h = now.getHours(), [g, gs] = greet(h), wd = WDAY[now.getDay()], ps = profiles();
    const sugg = h >= 15 && h < 22 ? "evening" : "morning", pt = panchToday();
  // season beats time of day: Goda Kalyanam on Bhogi, Dhanurmasa (Sun in Dhanu), Ayyappa mandala (Vrischika/Dhanu → Makara Sankranti), Varahi in Ashadha navaratri
  const dd = dhanurDay(), season = [];
  if (pt && pt.fest.includes("భోగి")) season.push(["goda-kalyanam", L("నేడు భోగి · గోదా కళ్యాణం", "Bhogi today · Goda Kalyanam")]);
  if (dd) season.push(["dhanurmasa", L(`ధనుర్మాసం · నేడు ${dd}వ పాశురం`, `Dhanurmasam · pasuram ${dd} today`)]);
  if (pt && (pt.sunRasi === 7 || pt.sunRasi === 8)) season.push(["ayyappa", L("మండల కాలం · స్వామియే శరణం", "Mandala kalam · Swamiye Saranam")]);
  if (pt && pt.masaIdx === 3 && !pt.adhika && pt.t <= 8) season.push(["varahi", L("ఆషాఢ వారాహీ నవరాత్రులు", "Ashadha Varahi Navaratri")]);
  for (const id of ["varahi"]) if (!season.some(x => x[0] === id)) { const i = ps.findIndex(p => p.id === id); if (i >= 0) ps.splice(i, 1); }   // seasonal poojas show only in their season (search still finds them)
  for (const [id] of [...season].reverse()) { const i = ps.findIndex(p => p.id === id); if (i > 0) ps.unshift(ps.splice(i, 1)[0]); }
  const seasonOf = id => (season.find(s => s[0] === id) || [])[1];
  for (const id of [...S.pinned].reverse()) { const i = ps.findIndex(p => p.id === id); if (i > 0) ps.unshift(ps.splice(i, 1)[0]); }
  if (S.session && (Date.now() - S.session.start > 18 * 36e5 || !prof(S.session.pid))) { S.session = null; save(); }
  const ses = S.session && prof(S.session.pid), ts = sec(wd[2]);
  let resume = "";
  if (ses) {
    const i = Math.min(S.session.i, ses.steps.length - 1), n = ses.steps.length;
    resume = `<button class="resume" id="resume-pooja" data-a="resume"><div class="ring" style="--p:${Math.round(i / n * 100)}"><span>${i + 1}/${n}</span></div><div class="t"><small>${L("పూజ కొనసాగించండి", "Continue your pooja")}</small><b>${esc(pName(ses))}</b><span>${esc(secTitle(sec(ses.steps[i])).title)}</span></div>${I.next}</button>`;
  }
  const shelfOf = (title, ids) => `<p class="shelf-t">${esc(title)}<small>${ids.length}</small></p>${hs(`<div class="shelf">${ids.map(id => { const s = sec(id); return `<button class="book" data-a="sec" data-id="${s.id}">${art(s.id)}<b>${esc(secTitle(s).title)}</b><small>${I.clock} ${s.m} ${L("ని.", "min")}</small></button>`; }).join("")}</div>`)}`;
  const shelf = gid => shelfOf(grpT(gid), GROUP[gid].subs.map(b => b.id));
  const recent = S.recent.filter(id => sec(id));
  return `<div class="home" id="home"><header id="app-header" aria-label="${L("అర్చన", "Archana")}" class="topbar${scrollY > 8 && !$("#guide") ? " scrolled" : ""}"><div class="brand" id="brand" data-a="brandhome" role="link" tabindex="0" aria-label="${L("అర్చన - ప్రధాన పేజీ", "Archana - home")}"><span class="brand-logo" aria-hidden="true"></span><div><b>${L("అర్చన", "Archana")}</b><small>${L("వైదిక పూజా మార్గదర్శి", "Vaidika Pooja Margadarshi")}</small></div></div><div class="acts" id="header-actions"><button class="icbtn" data-a="search" aria-label="${L("వెతకండి", "Search")}">${I.search}</button><button class="icbtn" data-a="settings" aria-label="${L("అమరికలు", "Settings")}">${I.sliders}</button></div></header>
  <main class="wrap" id="home-main">
    <section class="hero" id="hero" aria-label="${L("స్వాగతం", "Welcome")}"><div class="hero-text" id="greeting"><h1>${g}</h1><p class="lead">${gs}.<br>${L("భక్తితో దీపం వెలిగించి, మీ పూజ ప్రారంభించండి.", "Light the lamp with devotion and begin your pooja.")}</p>
      ${ts ? `<button class="today" id="todays-stotram" data-a="sec" data-id="${ts.id}">${art(ts.id)}<span><small>${L("నేటి స్తోత్రం", "Today's stotram")} · ${L(wd[1], wd[3])}</small><b>${esc(secTitle(ts).title)}</b></span>${I.next}</button>` : ""}
      ${week()}</div>${SHRINE()}</section>
    <button class="cue" id="scroll-cue" data-a="cue" aria-label="${L("పూజలకు వెళ్ళండి", "Go to poojas")}"><i>${I.down}</i>${L("పూజలకు వెళ్ళండి", "Go to poojas")}</button>
    ${resume}
    ${installCard() || shareCard()}
    ${LSEP}
    ${gitaCard()}
    ${LSEP}
    <section id="panchangam" aria-label="${L("నేటి పంచాంగం", "Today's Panchangam")}">
    <div class="sh"><h2>${L("నేటి పంచాంగం", "Today's Panchangam")}</h2></div>
    ${panchCard()}
    </section>
    <section id="poojas" aria-label="${L("మీ పూజలు", "Your Poojas")}">
    ${LSEP}
    <div class="sh"><h2>${L("మీ పూజలు", "Your Poojas")}</h2><small>${ps.length}</small></div>
    <div class="tiles" id="pooja-tiles">${ps.map(p => tile(p, seasonOf(p.id) || (!season.length && p.id === sugg))).join("")}<button class="tile new" data-a="newprof">${I.plus}<b>${L("కొత్త పూజ రూపొందించండి", "Create a new pooja")}</b><span>${L("మీకు నచ్చిన విభాగాలు, మీ క్రమంలో", "Sections you like, in your order")}</span></button></div>
    </section>
    <section id="library" aria-label="${L("గ్రంథాలయం", "Library")}">
    ${LSEP}
    <div class="sh"><h2>${L("గ్రంథాలయం", "Library")}</h2><small>${allSecs().length}</small></div>
    ${recent.length ? shelfOf(L("ఇటీవల చూసినవి", "Recently viewed"), recent) : ""}${shelf("ashtottara")}${shelf("stotra-parayanam")}
    <button class="btn block" id="all-sections" data-a="search" style="margin-top:6px">${I.book} ${L(`అన్ని ${allSecs().length} విభాగాలు చూడండి`, `View all ${allSecs().length} sections`)}</button>
    </section>
    ${LSEP}
    <footer class="foot" id="shanti" aria-label="${L("శాంతి మంత్రం", "Shanti mantram")}"><p class="foot-v">${L("సర్వే జనాః సుఖినో భవంతు", "Sarve Janāḥ Sukhino Bhavantu")}</p><p>${L("లోకాః సమస్తాః సుఖినో భవంతు", "Lokāḥ Samastāḥ Sukhino Bhavantu")}</p><div class="contact" id="contact"><b>${L("మీ సూచనలు మాకు విలువైనవి", "Your suggestions matter to us")}</b><small>${L("కొత్త పూజ, స్తోత్రం, సవరణ లేదా ఏదైనా సమస్య - మాకు తెలియజేయండి", "A new pooja, stotram, correction or any problem - let us know")}</small>
      <span class="contact-b"><a class="btn" href="${contactMail()}">${I.mail} ${L("రాయండి", "Write to us")}</a><button class="btn" data-a="shareapp">${I.share} ${L("ఇతరులకు పంపండి", "Share")}</button></span></div>
    <span class="foot-brand">${L("అర్చన · వైదిక పూజా మార్గదర్శి", "Archana · Vaidika Pooja Margadarshi")}</span><span class="foot-ver">${L("వెర్షన్", "Version")} ${RELEASE.v}</span></footer>
  </main></div>`;
};

V.prof = () => {
  const p = prof(R.p); if (!p) return V.home();
  const sam = samState(p.id), ready = SAMAGRI.filter(x => sam[x.key]).length;
  return `${bar(pName(p), `<button class="icbtn" data-a="cust" data-id="${esc(p.id)}" aria-label="${L("పూజను సవరించు", "Edit Pooja")}">${I.edit}</button>`)}
  <main class="wrap narrow" id="pooja-overview" aria-label="${esc(pName(p))}">${tile(p, 0, 1)}
    <section class="pstart" id="pooja-start" aria-labelledby="pstart-q"><h2 class="pstart-q" id="pstart-q">${L("పూజ ఎలా ప్రారంభిస్తారు?", "How Would You Like to Start the Pooja?")}</h2>
      ${p.canPancho || p.quick ? `<div class="pseg${p.quick ? " three" : ""}" role="radiogroup" aria-label="${L("పూజా విధం", "Pooja Style")}">${(p.quick ? [0, 1, 2] : [0, 1]).map(v => {
        const on = (S.pancho[p.id] || 0) === v;   // no minutes here: the pooja card above shows the chosen style's time
        const nm = [L("షోడశోపచార", "Shodashopachara"), L("పంచోపచార", "Panchopachara"), L("సంక్షిప్త", "Quick")][v], sub = v === 2 ? L("ప్రారంభకులకు", "For beginners") : `${v ? 5 : 16} ${L("ఉపచారాలు", "Upacharas")}`;
        return `<button class="${on ? "on" : ""}" data-a="pancho" data-id="${esc(p.id)}" data-v="${v}" role="radio" aria-checked="${on}"><b>${nm}</b><small>${sub}</small></button>`; }).join("")}</div>` : ""}
      ${ISHTA_PROF.includes(p.id) ? `<p class="lab">${L("మీ ఇష్టదైవం", "Your Ishta Deity")}</p>${hs(`<div class="gods strip">${Object.keys(ISHTA).map(k => { const on = ishta() === k;
        return `<button class="god${on ? " on" : ""}" data-a="ishta" data-v="${k}" aria-pressed="${on}"><img src="images/${ISHTA[k][0]}.webp" alt="" loading="lazy"><b>${godName(ISHTA[k][0])}</b></button>`; }).join("")}</div>`)}` : ""}
      <button class="prow" data-a="novidhi" data-id="${esc(p.id)}" role="switch" aria-checked="${!!S.noVidhi[p.id]}"><span>${L("విధానం, సూచనలు దాచు", "Hide Procedure & Notes")}</span><span class="tgl-s" aria-hidden="true"><i></i></span></button>
    <div class="cta" id="pooja-actions"><button class="btn pri mode" data-a="start" data-id="${esc(p.id)}" ${p.steps.length ? "" : "disabled"}><span class="mode-i">${I.stairs}</span><b>${L("దశలవారీగా పూజించండి", "Step-by-Step")}</b><small>${L("పుస్తకంలా, ఒక్కో పేజీలో ఒక దశ", "Like a book, one step per page")}</small><span class="mode-go" aria-hidden="true">${I.next}</span></button><button class="btn mode" data-a="read" data-id="${esc(p.id)}" ${p.steps.length ? "" : "disabled"}><span class="mode-i">${I.scroll}</span><b>${L("చదువుతూ పూజించండి", "Read Along")}</b><small>${L("పూర్తి పూజ ఒకే పేజీలో, ఆటో-స్క్రోల్\u00a0తో", "Whole pooja on one page with auto-scroll")}</small><span class="mode-go" aria-hidden="true">${I.next}</span></button></div>
    </section>
    <section id="samagri" aria-label="${L("పూజా సామగ్రి", "Pooja items")}"><div class="sh"><h2>${L("పూజా సామగ్రి", "Pooja Items")}</h2><small>${ready}/${SAMAGRI.length} ${L("సిద్ధం", "Ready")}</small></div>
    <div class="sam">${SAMAGRI.map(x => `<button class="si${sam[x.key] ? " on" : ""}" data-a="sam" data-p="${esc(p.id)}" data-k="${x.key}" aria-pressed="${!!sam[x.key]}">${pic(SAM_IMG[x.key] || x.key)}<span>${esc(L(x.labelTe, SAM_EN[x.key] || x.labelTe))}</span></button>`).join("")}</div>
    </section>
    <section id="pooja-order" aria-label="${L("పూజా క్రమం", "Pooja Order")}"><div class="sh"><h2>${L("పూజా క్రమం", "Pooja Order")}</h2><button class="pill" data-a="cust" data-id="${esc(p.id)}">${I.edit} ${p.builtIn ? L("విభాగం జోడించు", "Add Section") : L("క్రమం మార్చు", "Change Order")}</button></div>
    ${p.steps.length ? timeline(p) : `<p class="empty">${L("ఈ పూజలో విభాగాలు లేవు. పైన సవరణ బటన్ నొక్కి జోడించండి.", "This pooja has no sections yet. Tap the edit button above to add some.")}</p>`}</section>
    <div style="height:60px"></div></main>`;
};

let RITT = false;                                   // step header: text-size/edit row open
V.rit = dir => {
  const p = prof(R.p); if (!p || !p.steps.length) return V.home();
  const n = p.steps.length, i = Math.min(Math.max(R.i | 0, 0), n - 1); R.i = i;
  const s = sec(p.steps[i]), d = secTitle(s);
  if (!S.session || S.session.pid !== p.id) S.session = { pid: p.id, i, start: Date.now() };
  S.session.i = i; save();
  const aarti = /harati|harathi|neerajanam/.test(s.id), bell = s.id === "ghantanadam" || /(^|-)(dhupam|deepam|naivedyam)$/.test(s.id);   // steps where the ghanta is rung
  return `<div class="rit" id="pooja-steps"><header class="rit-top${RITT ? " tools" : ""}" id="step-header"><div class="rit-row"><button class="icbtn" data-a="back" aria-label="${L("పూజ నుండి బయటకు", "Leave the pooja")}">${I.close}</button>
    <div class="rit-meta"><b>${esc(pName(p))}</b>${i + 1} / ${n} · ${esc(panchoGrp(grpT(s.g), isPancho(p)))}</div><button class="icbtn aa${S.lang === "en" ? "" : " aa-te"}" data-a="ritaa" aria-expanded="${RITT}" aria-label="${L("అక్షర పరిమాణం, సవరణ", "Text size & edit")}">${L("అఆ", "Aa")}</button><button class="icbtn" data-a="toc" aria-label="${L("పూజా క్రమం", "Pooja order")}">${I.list}</button></div>
    <div class="rit-tools">${fsBtns()}<span class="fsn" id="fsn">${S.size}</span><span class="grow"></span><button class="pill" data-a="edit" data-id="${esc(s.id)}">${I.edit} ${L("ఈ అడుగు సవరించు", "Edit this step")}</button></div>
    <div class="mala" id="japamala" role="navigation" aria-label="${L("పూజా జపమాల", "Pooja japamala")}"><div class="mala-in" style="--n:${n};--pr:${n > 1 ? i / n : 0}">${p.steps.map((_, j) => `<button class="bead${j < i ? " done" : ""}${j === i ? " cur" : ""}" data-a="jump" data-i="${j}" aria-label="${L("అడుగు", "Step")} ${j + 1}"${j === i ? ' aria-current="step"' : ""}></button>`).join("")}<span class="meru"></span></div></div></header>
  <div class="nb" id="nbook"><span class="spiral" aria-hidden="true"></span><main class="rit-body" id="step-content" aria-label="${esc(d.title)}">
    <div class="sh1">${aarti ? AARTI(isIshta() ? ISHTA[ishta()][0] : GODS[lookOf(p)[0]] ? lookOf(p)[0] : S.deity) : art(s.id)}${upaBadge(p, d.n, 1) ? `<span class="badge">${upaBadge(p, d.n, 1)}</span>` : ""}<h1>${esc(d.title)}</h1><small>${I.clock} ${s.m} ${L("నిమిషాలు", "min")}</small></div>
    ${blocks(s, !!S.noVidhi[p.id], isPancho(p))}
  </main></div>
  <nav class="rit-bar" id="step-controls" aria-label="${L("అడుగుల నియంత్రణ", "Step controls")}"><div><button class="btn" data-a="prev" ${i ? "" : "disabled"}>${I.back} ${L("వెనుకకు", "Back")}</button>${bell || aarti ? `<button class="bigbell" data-a="bell" aria-label="${aarti ? L("హారతి ఘంటానాదం", "Harati bell") : L("ఘంటానాదం", "Ring the bell")}"><span class="bb-i">${I.bell}</span></button>` : ""}<button class="btn pri" data-a="next">${i === n - 1 ? L("సంపూర్ణం", "Complete") : L("తరువాత", "Next")} ${I.next}</button></div></nav></div>`;
};

V.read = () => {
  const p = prof(R.p); if (!p) return V.home();
  let last = "";
  return `${bar(pName(p), `${fsBtns()}<button class="icbtn" data-a="as" aria-label="${L("స్వయంగా స్క్రోల్ చేయి", "Auto-scroll")}">${I.play}</button><button class="icbtn" data-a="toc" aria-label="${L("విషయ సూచిక", "Contents")}">${I.list}</button>`, '<i class="prog" id="prog"></i>', '<small><span id="grpLbl"></span></small>')}
  <main class="read" id="pooja-reading" aria-label="${esc(pName(p))}"><div class="read-hero" id="reading-title"><p class="inv">${esc(p.inv)}</p><h1>${esc(pName(p))}</h1><p>${esc(pSub(p) || "")}</p>${ORN}</div>
    ${p.steps.map((id, i) => { const s = sec(id), gh = s.g !== last ? (last = s.g, `<div class="grp">${ORN}<b>${esc(panchoGrp(grpT(s.g), isPancho(p)))}</b></div>`) : ""; return gh + article(s, i, !!S.noVidhi[p.id], p); }).join("")}
    <div class="closing">${ORN}<p>${L("సర్వం శ్రీ పరమేశ్వరార్పణమస్తు", "Sarvam Sri Parameshvararpanamastu")}</p><button class="btn pri" data-a="finish" data-id="${esc(p.id)}">${I.check} ${L("పూజ సంపూర్ణం", "Pooja complete")}</button></div></main>
  <div class="asc" id="asc" hidden><button class="icbtn" data-a="asd" data-d="-1" aria-label="${L("నెమ్మది", "Slower")}">−</button><span id="asv"></span><button class="icbtn" data-a="asd" data-d="1" aria-label="${L("వేగం", "Faster")}">+</button><button class="icbtn" data-a="as" aria-label="${L("ఆపు", "Stop")}">${I.pause}</button></div>`;
};

V.sec = () => {
  const s = sec(R.id); if (!s) return V.home();   // HOURS only trims pooja steps; opened from search / recent it reads any time
  return `${bar(grpT(s.g), fsBtns())}<main class="read" id="section-reading" aria-label="${esc(secTitle(s).title)}">${article(s, null)}<div class="closing">${ORN}</div></main>`;
};

V.done = () => {
  const p = prof(R.p);
  return `<main class="fin" id="pooja-complete" aria-label="${L("పూజ సంపూర్ణం", "Pooja complete")}"><div><div class="sp-l">${LOTUS}${SP_DIYA}</div><p class="eyebrow${S.lang === "en" ? " iast" : ""}">${L("ఓం శాంతిః శాంతిః శాంతిః", "Oṃ Śāntiḥ Śāntiḥ Śāntiḥ")}</p><h1>${L("పూజ సంపూర్ణం", "Pooja Complete")}</h1>
    <p class="lead" style="margin:0 auto">${p ? esc(pName(p)) : ""}${R.m ? ` · ${L(`${R.m} నిమిషాల భక్తి సమర్పణ`, `${R.m} ${R.m === 1 ? "minute" : "minutes"} of devotion`)}` : ""}</p>
    ${week()}
    ${R.rt ? remAskCard(R.rt) : ""}
    <div class="cta fin-cta"><button class="btn pri block" data-a="home">${L("ప్రధాన పేజీకి", "Back to home")}</button><button class="btn block" data-a="shareapp">${I.share} ${L("మీ వారికి పంపండి", "Share with family")}</button></div></div></main>`;
};

V.cust = () => {
  const p = prof(R.p, 1); if (!p) return V.home();
  const inSet = new Set(p.steps), list = allSecs(), fixed = fixedSteps(p);
  const groups = Object.values(GROUP).map(g => ({ g, items: list.filter(s => s.g === g.id) })).filter(x => x.items.length);
  return `${bar(L("పూజను సవరించు", "Edit pooja"))}<main class="wrap narrow" id="pooja-editor" aria-label="${L("పూజను సవరించు", "Edit pooja")}">
    <div class="card"><label class="fld"><span>${L("పూజ పేరు", "Pooja name")}</span><input type="text" data-f="name" value="${esc(pName(p))}" maxlength="60"></label>
      <label class="fld"><span>${L("ప్రార్థన (పైన కనిపించే మంత్రం)", "Invocation (mantra shown at the top)")}</span><input type="text" data-f="inv" value="${esc(p.inv)}" maxlength="80"></label>
      <label class="fld"><span>${L("వివరణ", "Description")}</span><input type="text" data-f="sub" value="${esc(pSub(p) || "")}" maxlength="100"></label></div>
    ${p.builtIn ? "" : `<div class="sh"><h2>${L("టైల్ రూపం", "Tile look")}</h2></div>${tile(p, 0, 1)}
    <p class="lab">${L("దైవ చిత్రం", "Deity picture")}</p>${hs(`<div class="gods strip">${["", ...Object.keys(GODS)].map(k => { const on = (GODS[p.god] ? p.god : "") === k, own = !k && S.deity === "own";
      return `<button class="god${own ? " up" : ""}${on ? " on" : ""}" data-a="pgod" data-v="${k}" aria-pressed="${on}"><img src="${esc(k ? `images/${k}.webp` : deitySrc())}" alt="" loading="lazy"><b>${k ? godName(k) : L("గర్భగుడి దైవం", "Sanctum deity")}</b></button>`; }).join("")}</div>`)}
    <p class="lab">${L("రంగు", "Colour")}</p><div class="tints">${TINTS.map((g, i) => `<button class="tint${(TINTS[p.tint | 0] ? p.tint | 0 : 0) === i ? " on" : ""}" style="--g:linear-gradient(140deg,${g})" data-a="ptint" data-v="${i}" aria-label="${L("రంగు", "Colour")} ${i + 1}" aria-pressed="${(p.tint | 0) === i}"></button>`).join("")}</div>`}
    <div class="sh"><h2>${L("పూజా క్రమం", "Pooja order")}</h2><small>${p.steps.length} · ${mins(p)} ${L("ని.", "min")}</small></div>
    ${p.builtIn ? `<p class="hint">${L("ఇది సంప్రదాయ పూజా క్రమం - దీని విభాగాలు, వాటి వరుస మారవు. మీరు జోడించే విభాగాలు చివరన చేరుతాయి: ⠿ పట్టి లాగి లేదా బాణాలతో వాటిని ఎక్కడైనా ఉంచవచ్చు, తీసివేయవచ్చు.", "This is the traditional pooja order - its sections and their sequence stay fixed. Sections you add go at the end: drag ⠿ or use the arrows to place them anywhere, and you can remove them.")}</p>` : ""}
    <ol class="rows" id="pooja-order-list">${p.steps.map((id, i) => `<li class="row" data-i="${i}">${fixed.has(id) ? "" : `<span class="grip" aria-hidden="true" title="${L("లాగి కదపండి", "Drag to move")}">⠿</span>`}<span class="n">${i + 1}</span><span class="t">${esc(secTitle(sec(id)).title)}</span>
      ${fixed.has(id) ? "" : `<button class="icbtn" data-a="mv" data-i="${i}" data-d="-1" ${i ? "" : "disabled"} aria-label="${L("పైకి", "Move up")}">${I.up}</button><button class="icbtn" data-a="mv" data-i="${i}" data-d="1" ${i < p.steps.length - 1 ? "" : "disabled"} aria-label="${L("క్రిందికి", "Move down")}">${I.down}</button>`}${fixed.has(id) ? "" : `<button class="icbtn" data-a="rm" data-i="${i}" aria-label="${L("తొలగించు", "Remove")}">${I.close}</button>`}</li>`).join("") || `<p class="empty">${L("ఇంకా విభాగాలు లేవు - క్రింద నుండి జోడించండి", "No sections yet - add them from below")}</p>`}</ol>
    <div class="sh"><h2>${L("విభాగాలు జోడించండి", "Add sections")}</h2></div>
    ${groups.map(({ g, items }) => `<details class="grpd" data-g="${g.id}"><summary><span>${esc(grpT(g.id))}</span><small>${items.filter(s => inSet.has(s.id)).length}/${items.length}</small></summary>
      ${items.map(s => `<div class="row"><span class="t">${esc(secTitle(s).title)}${s.custom ? ` <em>· ${L("సొంతం", "own")}</em>` : ""}</span><button class="icbtn" data-a="sec" data-id="${esc(s.id)}" aria-label="${L("చదవండి", "Read")}">${I.book}</button>${inSet.has(s.id) ? `<span class="icbtn ok" aria-label="${L("జోడించబడింది", "Added")}">${I.check}</span>` : `<button class="icbtn" data-a="add" data-id="${esc(s.id)}" aria-label="${L("జోడించు", "Add")}">${I.plus}</button>`}</div>`).join("")}</details>`).join("")}
    <div class="cta" style="margin-top:18px"><button class="btn block" data-a="newsec">${I.plus} ${L("సొంత మంత్రం / స్తోత్రం రాయండి", "Write your own mantra / stotram")}</button></div>
    <div class="danger">${p.builtIn ? `<button class="btn" data-a="resetprof">${L("అసలు క్రమానికి మార్చు", "Restore original")}</button>` : `<button class="btn warn" data-a="delprof">${L("ఈ పూజను తొలగించు", "Delete this pooja")}</button>`}<button class="btn" data-a="dupprof">${L("నకలు చేయి", "Duplicate")}</button></div></main>`;
};

// Built-in pooja: its own steps can't be removed or reordered (sections the user added can be removed).
const fixedSteps = p => new Set(p.builtIn ? (PROFILES.find(x => x.id === p.id) || { steps: [] }).steps : []);
const BT = () => S.lang === "en" ? { vidhi: "Procedure (instructions)", mantra: "Mantram", stotra: "Stotram", note: "Note", read: "Ashtottara link (section id)", fold: "Closed reading (section id)" } : { vidhi: "విధానం (సూచనలు)", mantra: "మంత్రం", stotra: "స్తోత్రం", note: "గమనిక", read: "అష్టోత్తర లింక్ (విభాగం id)", fold: "మూసిన పఠనం (విభాగం id)" };
V.edit = () => {
  if (!ED || ED.id !== R.id) {
    const s = sec(R.id);
    ED = s ? { id: s.id, t: s.t, b: s.b.map(x => [...x]), custom: !!s.custom, edited: !!s.edited } : { id: R.id, t: "", b: [["mantra", ""]], custom: true, isNew: true };
  }
  return `${bar(ED.isNew ? L("కొత్త విభాగం", "New section") : L("విభాగం సవరణ", "Edit section"))}<main class="wrap narrow" id="section-editor" aria-label="${L("విభాగం సవరణ", "Edit section")}">
    <label class="fld"><span>${L("శీర్షిక", "Title")}</span><input type="text" data-e="t" value="${esc(ED.t)}" placeholder="${L("ఉదా: శ్రీ దుర్గా స్తుతి", "e.g. శ్రీ దుర్గా స్తుతి")}" maxlength="120"></label>
    ${ED.b.map(([ty, tx], i) => `<div class="eblk"><div class="eblk-h"><select data-e="ty" data-i="${i}" aria-label="${L("భాగం రకం", "Part type")}">${Object.entries(BT()).map(([k, v]) => `<option value="${k}"${k === ty ? " selected" : ""}>${v}</option>`).join("")}</select><button class="icbtn" data-a="emv" data-i="${i}" data-d="-1" ${i ? "" : "disabled"} aria-label="${L("పైకి", "Move up")}">${I.up}</button><button class="icbtn" data-a="emv" data-i="${i}" data-d="1" ${i < ED.b.length - 1 ? "" : "disabled"} aria-label="${L("క్రిందికి", "Move down")}">${I.down}</button><button class="icbtn" data-a="edel" data-i="${i}" aria-label="${L("ఈ భాగం తొలగించు", "Delete this part")}">${I.trash}</button></div><textarea data-e="tx" data-i="${i}" rows="7">${esc(tx)}</textarea></div>`).join("")}
    <button class="btn block" data-a="eadd">${I.plus} ${L("భాగం జోడించు", "Add part")}</button>
    <p class="hint">${L(`మంత్రాలలో | మరియు || దండాలుగా (। ॥) కనిపిస్తాయి. "ఓం … నమః |" రూపంలో 12 కంటే ఎక్కువ నామాలు ఉంటే నామార్చన లెక్కింపు స్వయంగా వస్తుంది.`, `In mantras, | and || show as dandas (। ॥). With more than 12 names in the form "ఓం … నమః |", the namarchana counter appears on its own.`)}</p>
    <div class="cta"><button class="btn pri block" data-a="esave">${I.check} ${L("భద్రపరచు", "Save")}</button></div>
    <div class="danger">${!ED.custom && ED.edited ? `<button class="btn" data-a="erevert">${L("అసలు పాఠానికి మార్చు", "Restore original text")}</button>` : ""}${ED.custom && !ED.isNew ? `<button class="btn warn" data-a="edelsec">${L("ఈ విభాగాన్ని తొలగించు", "Delete this section")}</button>` : ""}</div></main>`;
};

/* ================= Router ================= */
let R = { v: "home" }, depth = 0, sheetPop = false, afterPop = null;
// Today's Gita sloka: day 0 is 2026-12-05 and the 365 slokas run in a loop, so none repeats within a year.
const GITA_T = [["ధైర్యం", "Courage", "bow", "#D9480F"], ["కర్తవ్యం", "Duty", "chakra", "#B26A00"], ["శాంతి", "Peace", "diya", "#0B8A7D"], ["భక్తి", "Devotion", "lotus", "#C2255C"], ["ఆత్మనిగ్రహం", "Self-control", "kurma", "#6741D9"]];
// Theme marks, drawn in the theme colour inside the tag's white disc: Arjuna's bow, the dharma chakra, a still lamp flame, a lotus, and the tortoise drawing in its limbs (Gita 2.58).
const GITA_I = {
  bow: '<path d="M9 3c6.2 4 6.2 14 0 18"/><path d="M9 3 5 12l4 9" stroke-width="1.2"/><path d="M5 12h16M18 9l3 3-3 3M5 12 3 10M5 12l-2 2"/>',
  chakra: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 3.5V10M12 14v6.5M3.5 12H10M14 12h6.5M13.4 10.6 18 6M10.6 13.4 6 18M10.6 10.6 6 6M13.4 13.4 18 18"/>',
  diya: '<path d="M12 3c2.2 2.6 2.8 4.6 2.8 6.2a2.8 2.8 0 0 1-5.6 0C9.2 7.6 9.8 5.6 12 3z"/><path d="M3.5 14h17c-1 4-4.6 6-8.5 6s-7.5-2-8.5-6z"/><path d="M12 14v-2"/>',
  lotus: '<path d="M12 4.5c2.3 2.5 2.9 5.6 0 10-2.9-4.4-2.3-7.5 0-10z"/><path d="M12 14.5c-.6-3.6-3.3-6-7.3-6 0 3.9 3 6 7.3 6zM12 14.5c.6-3.6 3.3-6 7.3-6 0 3.9-3 6-7.3 6z"/><path d="M5 11.6c-1.4.3-2.4.8-3 1.4 1.7 2.4 5.4 3 10 1.5 4.6 1.5 8.3.9 10-1.5-.6-.6-1.6-1.1-3-1.4"/><path d="M7 19h10"/>',
  kurma: '<ellipse cx="12" cy="13" rx="5.5" ry="6.5"/><circle cx="12" cy="4.4" r="1.8"/><path d="M12 10l2.5 1.5v3L12 16l-2.5-1.5v-3zM7.8 8.6 5 6.5M16.2 8.6 19 6.5M7.8 17.4 5 19.5M16.2 17.4 19 19.5M12 19.5v2"/>'
};
function gitaToday() {
  const t = new Date(), day = Math.round((Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Date.UTC(2026, 11, 5)) / 864e5);
  const i = ((day % GITA.length) + GITA.length) % GITA.length, [ref, th, sloka, meaning] = GITA[i], [ch, v] = ref.split(".");
  return { i, ch, v, th: GITA_T[th], sloka, meaning };
}
function gitaCard() {
  if (typeof GITA === "undefined") return "";
  const g = gitaToday();
  return `<section id="gita" aria-label="${L("నేటి గీతా శ్లోకం", "Today's Gita sloka")}"><div class="sh"><h2>${L("నేటి గీతా శ్లోకం", "Today's Gita sloka")}</h2></div>
    <article class="gita" style="--gc:${g.th[3]}"><img src="images/gita.webp" alt="${L("శ్రీకృష్ణుడు అర్జునునికి గీతోపదేశం చేస్తున్న దృశ్యం", "Krishna teaching the Gita to Arjuna")}" loading="lazy" decoding="async">
      <div class="gita-top"><span class="gita-tag"><i>${svg(GITA_I[g.th[2]])}</i>${L(g.th[0], g.th[1])}</span></div>
      <div class="gita-v"><small class="gita-ref">${L(`అధ్యాయం ${g.ch} · శ్లోకం ${g.v}`, `Chapter ${g.ch} · Verse ${g.v}`)}</small>${verseHtml(g.sloka.replace(/ (\|+)/g, "\u00a0$1"))}</div>
      <p class="gita-msg">${esc(g.meaning)}</p>
    </article></section>`;
}
// Long compound names (ఓం శైలేంద్రతనుజోత్సంగఖేలనోత్సుకమానసాయ నమః): shrink the text until its longest word fits a line,
// so words never break in the middle; only below the minimum size does it fall back to wrapping anywhere.
function fitWords(el, min) {
  el.style.fontSize = ""; el.style.overflowWrap = "normal";
  let f = parseFloat(getComputedStyle(el).fontSize);
  while (el.scrollWidth > el.clientWidth + 1 && f > min) el.style.fontSize = (f -= 1) + "px";
  el.style.overflowWrap = "";
}
function fitNames() {
  document.querySelectorAll(".nv-t,.nvf-next").forEach(e => fitWords(e, 12));
  document.querySelectorAll(".nvf-name").forEach(e => fitWords(e, 18));
}
// Step-by-step: Next / Back / swipe / corner taps / japamala silently turn the page of a spiral-bound book (turn() below).
function render(o = {}) {
  if (o.dir && R.v === "rit" && $("#nbook")) return turn(o.dir, () => draw(o));
  draw(o);
}
function draw(o) {
  const y = scrollY, py = $(".rit-body")?.scrollTop | 0, open = [...document.querySelectorAll("details[open]")].map(d => d.dataset.g);
  stopAS();
  const v = V[R.v] ? R.v : "home";
  document.body.dataset.view = document.documentElement.dataset.view = v;   // html[data-view] lets the painted scene step aside on reading screens
  $("#app").innerHTML = V[v](o.dir);
  fitNames();
  if (o.keep) { open.forEach(g => { const d = $(`details[data-g="${g}"]`); if (d) d.open = true; }); scrollTo(0, y); if (v === "rit") $(".rit-body").scrollTop = py; }
  else scrollTo(0, 0);
  wake(v === "rit" || v === "read" || v === "sec");
  if (v === "home") maybeGuide();
  if (v === "rit" && !(S.seen || []).includes("book-hint")) {     // one-time: how to turn the book's pages
    S.seen = [...(S.seen || []), "book-hint"]; save();
    setTimeout(() => toast(L("పేజీ అంచును తాకి లేదా లాగి పేజీ తిప్పండి", "Tap or drag the page edge to turn"), 4200), 600);
  }
  motion(v);
  mpRender(); singIdx = -2; sing(true);
  document.querySelectorAll(".hs>:not(button)").forEach(sc => { sc.addEventListener("scroll", () => hsSync(sc), { passive: true }); hsSync(sc); });
  onScroll();
  offerUpdate();
  if (PANCH_OPEN) centerDay();
}
// Scroll is ours, not the browser's: its restore on history.back() (closing a sheet) landed after render and threw a freshly opened page to the old spot.
history.scrollRestoration = "manual";
function go(r, replace) { R = r; if (replace) history.replaceState(R, ""); else { history.replaceState({ ...history.state, y: scrollY }, ""); history.pushState(R, ""); depth++; } render(); }
function back() { if (depth > 0) history.back(); else go({ v: "home" }, true); }
addEventListener("popstate", e => {
  const d = $("#sheet");
  if (sheetPop) { sheetPop = false; const f = afterPop; afterPop = null; f && f(); return; }
  if (d.open && SET_PUSH) { SET_PUSH--; SET_PG = (history.state && history.state.pg) || ""; setShow(); return; }   // phone back on a settings page → the page before
  if (d.open) { d.close(); return; }
  depth = Math.max(0, depth - 1);
  const { y = 0, sheet, pg, ...r } = e.state || { v: "home" };   // back returns to where this page was left
  R = r; render(); scrollTo(0, y);
});
function nav(fn) { const d = $("#sheet"); if (d.open) { afterPop = fn; d.close(); } else fn(); }

/* ================= Sheets & dialogs ================= */
function sheet(title, body, cls = "") {
  const d = $("#sheet");
  d.className = "sheet " + cls;
  d.innerHTML = `<div class="sin"><div class="grab"></div><div class="sh-h"><h3 tabindex="-1" autofocus style="outline:none">${title}</h3><button class="icbtn" data-a="xsheet" aria-label="${L("మూసివేయి", "Close")}">${I.close}</button></div><div class="sh-b">${body}</div></div>`;
  if (!d.open) { d.showModal(); history.pushState({ ...R, sheet: 1 }, ""); }
}
$("#sheet").addEventListener("close", () => {
  setTimeout(maybeGuide, 400);
  const n = 1 + SET_PUSH; SET_PG = ""; SET_PUSH = 0;   // a settings page added its own history entry: drop both
  if (history.state && history.state.sheet) { sheetPop = true; history.go(-n); }
  else if (afterPop) { const f = afterPop; afterPop = null; f(); }
});
function ask({ t, m = "", input = null, ok = L("సరే", "OK"), danger = false }) {
  return new Promise(res => {
    const d = $("#ask");
    d.innerHTML = `<form method="dialog" class="ask-in"><h3>${esc(t)}</h3>${m ? `<p>${esc(m)}</p>` : ""}${input !== null ? `<input type="text" name="v" value="${esc(input)}" required maxlength="${input && input.length > 60 ? 20000 : 60}" autocomplete="off">` : ""}<div class="cta"><button class="btn pri block${danger ? " warn" : ""}" value="ok">${esc(ok)}</button><button class="btn block" value="no" formnovalidate>${L("రద్దు", "Cancel")}</button></div></form>`;
    d.returnValue = "";
    d.onclose = () => res(d.returnValue === "ok" ? (input !== null ? d.querySelector("input").value.trim() : true) : null);
    d.showModal();
    if (input !== null) setTimeout(() => d.querySelector("input").focus(), 50);
  });
}
function toast(m, ms = 2300) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), ms); }

// "add your own picture": an empty golden arch-frame with a + — matches the niche cards
const UP_ICON = `<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M12 66V30a20 20 0 0 1 40 0v36z" fill="rgba(255,226,160,.08)" stroke="#F1C661" stroke-width="2.2"/><path d="M6 66h52" stroke="#F1C661" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M18 60l9-11 6 7 4-5 9 9z" fill="#F1C661" opacity=".55"/><circle cx="40" cy="34" r="3.2" fill="#F1C661" opacity=".55"/>
  <circle cx="48" cy="18" r="11" fill="#F5C95E"/><path d="M48 12.5v11M42.5 18h11" stroke="#5A0B0E" stroke-width="2.6" stroke-linecap="round"/></svg>`;
function deityBody() {
  return `<p class="hint">${L("మీ గర్భగుడిలో కొలువుదీరే దైవాన్ని ఎంచుకోండి - లేదా మీ ఇంటి దేవుని చిత్రాన్ని చేర్చండి. ఎప్పుడైనా అమరికల్లో మార్చుకోవచ్చు.", "Choose the deity for your sanctum - or add a picture of your family deity. You can change it any time in Settings.")}</p>
  <div class="gods">${Object.keys(GODS).map(k => `<button class="god${S.deity === k ? " on" : ""}" data-a="deity" data-v="${k}" aria-pressed="${S.deity === k}"><img src="images/${k}.webp" alt="" loading="lazy"><b>${godName(k)}</b></button>`).join("")}
  <button class="god up${S.deity === "own" ? " on" : ""}" data-a="deityup" aria-pressed="${S.deity === "own"}">${S.deity === "own" ? `<img src="${esc(S.deityImg)}" alt="">` : `<span class="upi">${UP_ICON}</span>`}<b>${S.deity === "own" ? L("మీ చిత్రం · మార్చు", "Your picture · change") : L("మీ చిత్రం చేర్చండి", "Add your picture")}</b></button></div>`;
}
function deityPick() { S.deityAsked = 1; save(); sheet(L("గర్భగుడిలో మీ ఇష్టదైవం", "Your deity in the sanctum"), deityBody(), "gsheet"); }
function setDeity(k, img = "") {
  S.deity = k; S.deityImg = img; save();
  if (R.v === "home") render({ keep: 1 });
  if (SET_PG === "deity") A.setback(); else $("#sheet").close();
  toast(`${k === "own" ? L("మీ ఇష్టదైవం", "Your deity") : godName(k)} ${L("గర్భగుడిలో కొలువుదీరారు", "now graces your sanctum")}`);
}
// Settings: a short menu (each row shows its current choice) → one page per topic. Back (in-sheet or the phone's) returns to the menu.
let SET_PG = "", SET_PUSH = 0;   // open page ("" = menu); how many history entries the open pages added
const SET_PAGES = {
  look: [I.sliders, ["రూపం", "Look"], () => `${thName(S.theme)} · ${L(APPEAR[S.appear][0], APPEAR[S.appear][1])} · ${S.deity === "own" ? L("మీ ఇష్టదైవం", "Your deity") : godName(S.deity)}`, () => `<div class="sg-b">
  <p class="lab">${L("వర్ణ శైలి", "Colour theme")}</p><div class="look">
    <div class="seg three">${Object.keys(THEMES).map(k => `<button class="opt th${S.theme === k ? " on" : ""}" data-a="theme" data-v="${k}" aria-pressed="${S.theme === k}"><span class="thimg" data-theme="${k}" data-mode="${modeOf()}">${pic(k, "", 1)}</span><b>${thName(k)}</b></button>`).join("")}</div>
    <div class="apseg" role="radiogroup" aria-label="${L("రూపం", "Appearance")}">${Object.keys(APPEAR).map(k => `<button class="${S.appear === k ? "on" : ""}" data-a="appear" data-v="${k}" role="radio" aria-checked="${S.appear === k}">${AP_ICON[k]}<b>${L(APPEAR[k][0], APPEAR[k][1])}</b></button>`).join("")}</div>
    <p class="aphint" aria-live="polite">${L(APPEAR[S.appear][2], APPEAR[S.appear][3])}</p></div>
  <p class="lab">${L("గర్భగుడి దైవం", "Sanctum deity")}</p><button class="gcur" data-a="setpg" data-v="deity"><span class="gcur-n"><img src="${esc(godUrl(S.deity, 1))}" alt=""${S.deity === "own" ? ' class="own"' : ""}></span>
    <span class="gcur-t"><b>${S.deity === "own" ? L("మీ ఇష్టదైవం", "Your deity") : godName(S.deity)}</b><small>${L("మీ గర్భగుడిలో కొలువుదీరిన దైవం", "The deity in your sanctum")}</small></span><span class="gcur-c">${L("మార్చండి ›", "Change ›")}</span></button>
  </div>`],
  read: [I.book, ["పఠనం", "Reading"], () => `${L(FONTS[S.font][0], FONTS_EN[S.font])} · ${L("అక్షర పరిమాణం", "text size")} ${S.size}`, () => `<div class="sg-b">
  <p class="lab">${L("పఠన లిపి", "Reading font")}</p><div class="seg">${Object.entries(FONTS).map(([k, [n, f]]) => `<button class="opt${S.font === k ? " on" : ""}" data-a="font" data-v="${k}" aria-pressed="${S.font === k}"><b style="font-family:${f};font-size:19px;font-weight:400">ఓం నమః శివాయ</b><small>${L(n, FONTS_EN[k])}</small></button>`).join("")}</div>
  <p class="lab">${L("అక్షర పరిమాణం", "Text size")}</p><div class="fsz" role="group" aria-label="${L("అక్షర పరిమాణం", "Text size")}"><button data-a="fsz" data-d="-1" aria-label="${L("చిన్నది", "Smaller")}" ${S.size <= 16 ? "disabled" : ""}><span style="font-size:15px">అ</span>−</button><output id="fsv" aria-live="polite">${S.size}</output><button data-a="fsz" data-d="1" aria-label="${L("పెద్దది", "Larger")}" ${S.size >= 34 ? "disabled" : ""}><span style="font-size:21px">అ</span>+</button></div>
  <p class="preview">శుక్లాంబరధరం విష్ణుం శశివర్ణం చతుర్భుజమ్ <b class="dd">।</b></p>
  </div>`],
  sank: [I.edit, ["సంకల్పం", "Sankalpam"], () => [S.gotra, S.nama].filter(Boolean).join(" · ") || L("గోత్రం, పేరు, ప్రాంతం", "Gotram, name, location"), () => `<div class="sg-b">
  <p class="hint">${L("సంకల్పంలో మీ గోత్రం, పేరు స్వయంగా చేరుతాయి. ఈ వివరాలు మీ పరికరంలో మాత్రమే ఉంటాయి.", "Your gotram and name are added to the sankalpam automatically. They stay only on this device.")}</p>
  ${gotraFields("")}
  <p class="lab">${L("ప్రాంతం", "Location")}</p>
  <p class="hint">${L("సూర్యోదయం, పంచాంగం, సంకల్పంలో ప్రదేశం దీని ప్రకారం:", "Sunrise, panchangam and the sankalpam place follow this:")} <b id="locwhere">${locWhere()}</b></p>
  <button class="btn block" data-a="loc">${I.pin} ${L("నా ప్రాంతం వాడండి", "Use my location")}</button>
  </div>`],
  rem: [I.bell, ["రిమైండర్లు", "Reminders"], () => [S.rem.daily.length ? L(`రోజూ ${S.rem.daily.length}`, `${S.rem.daily.length} daily`) : "", S.rem.fest ? L("పండుగలు", "festivals") : ""].filter(Boolean).join(" · ") || L("ఆఫ్‌లో ఉన్నాయి", "Off"), () => remSection()],
  deity: ["", ["గర్భగుడిలో మీ ఇష్టదైవం", "Your deity in the sanctum"], null, () => deityBody(), "look"],
  data: [I.list, ["బ్యాకప్", "Backup & restore"], () => L("ఎగుమతి, దిగుమతి", "Export, import"), () => `<div class="sg-b">
  <p class="lab">${L("బ్యాకప్", "Backup")}</p><div class="seg"><button class="opt" data-a="export"><b>${L("ఎగుమతి", "Export")}</b><small>${L("మీ పూజలను ఫైల్‌గా దాచుకోండి", "Save your poojas as a file")}</small></button><button class="opt" data-a="import"><b>${L("దిగుమతి", "Import")}</b><small>${L("బ్యాకప్ ఫైల్ నుండి తిరిగి పొందండి", "Restore from a backup file")}</small></button></div>
  <div class="cta" style="margin-top:14px"><button class="btn warn block" data-a="wipe">${L("అన్ని మార్పులు తుడిచివేయి", "Erase all changes")}</button></div>
  </div>`],
  help: [I.info, ["సహాయం", "Help"], () => L("మార్గదర్శి, పరిచయం, సూచనలు", "Guide, tour, suggestions"), () => `<div class="sg-b">
  ${canInstall() ? `<button class="btn block" data-a="install" style="margin-top:10px">${I.install} ${L("అర్చనను యాప్‌గా జోడించండి", "Add Archana as an app")}</button>` : ""}
  <a class="btn block" href="${contactMail()}" style="margin-top:12px">${I.mail} ${L("సూచనలు / కొత్త ఫీచర్ కోరండి", "Suggestions / request a feature")}</a>
  <button class="btn block" data-a="guide" style="margin-top:12px">${I.compass} ${L("యాప్ మార్గదర్శి", "App guide")}</button>
  <button class="btn block" data-a="tour" style="margin-top:12px">${ii(I.book)} ${L("యాప్ పరిచయం చూడండి", "View the app tour")}</button>
  </div>`]
};
function settingsBody() {
  const up = SET_PAGES[SET_PG] && SET_PAGES[SET_PG][4] || "";   // the page Back returns to
  if (SET_PG) return `<button class="sg-back" data-a="setback">${I.back} ${up ? L(...SET_PAGES[up][1]) : L("అమరికలు", "Settings")}</button>${SET_PAGES[SET_PG][3]()}`;
  const row = k => { const [ic, t, sum] = SET_PAGES[k]; return `<button class="srow" data-a="setpg" data-v="${k}">${ic}<span><b>${L(...t)}</b><small>${esc(sum())}</small></span>${I.next}</button>`; };
  return `<div class="sg-b smenu"><button class="tgl" data-a="lang" role="switch" aria-checked="${S.lang === "en"}"><span class="tgl-t"><b>English</b><small>${L("బటన్లు, శీర్షికలు ఇంగ్లీషులో · మంత్రాలు, స్తోత్రాలు తెలుగులోనే", "Buttons and headings in English · slokas stay in Telugu")}</small></span><span class="tgl-s" aria-hidden="true"><i></i></span></button></div>
  <div class="sg-b smenu">${["look", "read", "sank", ...(PUSH_URL ? ["rem"] : [])].map(row).join("")}</div>
  <div class="sg-b smenu">${["data", "help"].map(row).join("")}
    <button class="srow" data-a="shareapp">${I.share}<span><b>${L("అర్చనను పంపండి", "Share Archana")}</b><small>${L("కుటుంబం, మిత్రులకు", "With family and friends")}</small></span></button></div>
  <p class="disc">${I.info}<span>${L("ఈ యాప్‌లోని మంత్రాలు, స్తోత్రాలు, నామావళులు ప్రామాణిక గ్రంథాలు మరియు విశ్వసనీయ మూలాల నుండి జాగ్రత్తగా సేకరించి, సరిచూసి అందిస్తున్నాము. అయినప్పటికీ ఎక్కడైనా అక్షర దోషాలు లేదా పాఠభేదాలు ఉండవచ్చు. సంప్రదాయ పద్ధతుల్లో భేదాలు ఉన్నప్పుడు మీ గురువులు లేదా కుటుంబ ఆచారాన్ని అనుసరించండి. దోషం కనిపిస్తే దయచేసి మాకు తెలియజేయండి, సరిచేస్తాము.", "The mantras, stotras and namavalis in this app are carefully collected from traditional texts and trusted sources and checked before adding. Even so, a spelling mistake or a variant reading may remain. Where traditions differ, please follow your guru or your family's practice. If you find a mistake, please write to us and we will correct it.")}</span></p>
  <p class="appver">${L("అర్చన · వెర్షన్", "Archana · Version")} ${RELEASE.v}</p>`;
}
const setTitle = () => SET_PG ? L(...SET_PAGES[SET_PG][1]) : L("అమరికలు", "Settings");
function setShow() { sheet(setTitle(), settingsBody(), SET_PG === "deity" ? "gsheet" : ""); }
// Gotram & name inputs (settings and the tour's last card)
const gotraFields = extra => `<label class="fld"><span>${L("గోత్రం", "Gotram")}</span><input type="text" data-s="gotra" value="${esc(S.gotra)}" placeholder="${L("ఉదా: భారద్వాజ", "e.g. Bharadwaja")}" maxlength="40"${extra && ' enterkeyhint="next"'}></label>
  <label class="fld"><span>${L("పేరు", "Name")}</span><input type="text" data-s="nama" value="${esc(S.nama)}" placeholder="${L("ఉదా: రామకృష్ణ", "e.g. Ramakrishna")}" maxlength="60"${extra && ' enterkeyhint="done"'}></label>`;
function results(q) {
  q = q.trim().toLowerCase();
  const pres = p => `<button class="res" data-a="prof" data-id="${esc(p.id)}">${pic(GODS[lookOf(p)[0]] ? lookOf(p)[0] : "ishta")}<span class="res-t"><small>${L("పూజ", "Pooja")}</small><b>${esc(pName(p))}</b>${pSub(p) ? `<p>${esc(pSub(p))}</p>` : ""}</span></button>`;
  const list = allSecs(), res = (s, w) => {
    let snip = "";
    if (w) {
      const txt = s.b.map(b => b[1]).join(" ").replace(/\s+/g, " "), k = txt.toLowerCase().indexOf(w);
      if (k >= 0) { const a = Math.max(0, k - 40); snip = (a ? "…" : "") + esc(txt.slice(a, k)) + "<mark>" + esc(txt.slice(k, k + w.length)) + "</mark>" + esc(txt.slice(k + w.length, k + w.length + 90)) + "…"; }
    }
    return `<button class="res" data-a="sec" data-id="${esc(s.id)}">${art(s.id)}<span class="res-t"><small>${esc(grpT(s.g))}</small><b>${esc(secTitle(s).title)}</b>${snip ? `<p>${snip}</p>` : ""}</span></button>`;
  };
  if (!q) return (S.rq.length ? `<p class="lab">${L("ఇటీవలి వెతుకులు", "Recent searches")}<button data-a="rqclear">${L("తొలగించు", "Clear")}</button></p><div class="rq">${S.rq.map(x => `<button class="pill" data-a="rq" data-q="${esc(x)}">${I.search} ${esc(x)}</button>`).join("")}</div>` : "") + (() => {   // browsing (nothing typed): ashtottarams, stotras and the poojas first, then everything else in pooja order
    const grp = id => { const it = list.filter(s => s.g === id); return it.length ? `<p class="lab">${esc(grpT(id))}</p>` + it.map(s => res(s)).join("") : ""; };
    const first = ["ashtottara", "stotra-parayanam"], ps = profiles();
    return first.map(grp).join("") + (ps.length ? `<p class="lab">${L("పూజలు", "Poojas")}</p>` + ps.map(pres).join("") : "") + Object.keys(GROUP).filter(id => !first.includes(id)).map(grp).join("");
  })();
  const words = q.split(/\s+/);
  const pjs = profiles().filter(p => { const t = [p.name, p.sub, ...(PROFILES_EN[p.id] || [])].join(" ").toLowerCase(); return words.every(w => t.includes(w)); })   // whole poojas first
    .map(pres).join("");
  const hits = list.map(s => ({ s, title: (s.t + " " + (s.en || "")).toLowerCase(), body: s.b.map(b => b[1]).join(" ").toLowerCase() }))
    .filter(x => words.every(w => x.title.includes(w) || x.body.includes(w)))
    .sort((a, b) => b.title.includes(words[0]) - a.title.includes(words[0]));
  return pjs || hits.length ? pjs + hits.slice(0, 60).map(x => res(x.s, x.title.includes(words[0]) ? "" : words[0])).join("") : `<p class="empty">${L("ఫలితాలు లేవు - వేరే పదంతో ప్రయత్నించండి", "No results - try another word")}</p>`;
}

/* ================= Sound, wake-lock, auto-scroll ================= */
let AC = null;
const newAC = () => new (window.AudioContext || window.webkitAudioContext)();
// iPhone pauses web audio when the screen locks or the app is left, and reports "interrupted" (not only "suspended"):
// if it is not running, replace it with a fresh one right inside the tap, so the bell rings mid-pooja too.
// the brass ghanta: fetched and decoded once, then played from memory (mixes with the song player).
// Where fetching is not allowed (the app opened straight from a file), it falls back to a plain audio element.
let BRASS = null, brassLoad = null, BRASS_EL = null;
const loadBrass = () => brassLoad || (brassLoad = fetch("audio/bell-brass.m4a").then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
  .then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no))).then(buf => BRASS = buf));
function brassEl() { BRASS_EL = BRASS_EL || new Audio("audio/bell-brass.m4a"); BRASS_EL.currentTime = 0; BRASS_EL.play().catch(() => {}); }
function brassTone() {
  const play = () => { const src = AC.createBufferSource(), g = AC.createGain(); src.buffer = BRASS; g.gain.value = .9; src.connect(g); g.connect(AC.destination); src.start(); };
  if (BRASS) return play();
  if (location.protocol === "file:") return brassEl();
  loadBrass().then(play, () => { brassLoad = null; brassEl(); });
}
function audio() {                                  // call inside the tap, so iOS allows it
  if (!AC || AC.state !== "running") { try { AC && AC.close(); } catch (e) {} AC = newAC(); AC.resume(); }
  return AC;
}
function ring() {
  try {
    audio();
    brassTone();
  } catch (e) {}
  buzz(20);
  document.querySelectorAll(".bigbell").forEach(b => { b.classList.remove("ringing"); void b.offsetWidth; b.classList.add("ringing"); });
}
let WL = null, wlWant = false;
async function wake(on) {
  wlWant = on;
  try {
    if (on && !WL && "wakeLock" in navigator) { WL = await navigator.wakeLock.request("screen"); WL.addEventListener("release", () => { WL = null; }); }
    else if (!on && WL) { await WL.release(); WL = null; }
  } catch (e) {}
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && wlWant) wake(true); });

const SPEEDS = [14, 24, 36, 52, 74];
let AS = null;
function updAS() {
  const b = $('.bar [data-a="as"]'); if (b) b.innerHTML = AS ? I.pause : I.play;
  const c = $("#asc"); if (c) c.hidden = !AS;
  const v = $("#asv"); if (v) v.textContent = `${L("వేగం", "Speed")} ${S.asp + 1}`;
}
function startAS() {
  if (AS) return;
  AS = { last: 0, acc: 0, hold: false };
  const tick = t => {
    if (!AS) return;
    if (AS.last && !AS.hold) {
      AS.acc += SPEEDS[S.asp] * Math.min(t - AS.last, 100) / 1000;
      const px = Math.floor(AS.acc);
      if (px) { scrollBy(0, px); AS.acc -= px; }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) { stopAS(); return; }
    }
    AS.last = t; AS.raf = requestAnimationFrame(tick);
  };
  AS.raf = requestAnimationFrame(tick); updAS();
}
function stopAS() { if (!AS) return; cancelAnimationFrame(AS.raf); AS = null; updAS(); }
const holdAS = () => { if (!AS) return; AS.hold = true; clearTimeout(holdAS.t); holdAS.t = setTimeout(() => { if (AS) AS.hold = false; }, 1500); };
addEventListener("wheel", holdAS, { passive: true });

// Phone "go to poojas" pill: shows after a little scroll, hides once the poojas section is on screen.
function cueSync() { const pj = document.getElementById("poojas"); document.body.classList.toggle("cue-on", R.v === "home" && scrollY > 40 && !!pj && pj.getBoundingClientRect().top > innerHeight * .7); }
let scrollQueued = false;
function onScroll() {
  if (scrollQueued) return; scrollQueued = true;
  requestAnimationFrame(() => {
    scrollQueued = false;
    if (R.v === "home") {
      document.body.style.setProperty("--hp", Math.min(1, scrollY / (innerHeight * .8)).toFixed(3));
      cueSync();
    }
    const p = $("#prog"); if (!p) return;
    const h = document.documentElement.scrollHeight - innerHeight;
    p.style.width = (h > 0 ? Math.min(1, scrollY / h) * 100 : 0) + "%";
    const gl = $("#grpLbl"), pr = prof(R.p);
    if (gl && pr) { const s = sec(pr.steps[currentReadIndex()]); if (s) gl.textContent = grpT(s.g); }
  });
}
/* Scroll-told motion: blur-to-sharp reveals, lamp-lit verse lines, centre-focus shelves */
let IO = null, IOL = null;
function motion(v) {
  IO && IO.disconnect(); IOL && IOL.disconnect();
  document.body.style.setProperty("--hp", 0); cueSync();
  if (RM || !("IntersectionObserver" in window)) return;
  IO = new IntersectionObserver(es => {
    es.filter(e => e.isIntersecting).forEach((e, k) => { e.target.style.setProperty("--i", k); e.target.classList.add("in"); IO.unobserve(e.target); });
  }, { rootMargin: "0px 0px -8% 0px" });
  const sel = { home: ".hero>div>*,.lsep,.sh,.tile,.resume,.panch,.shelf-t,.foot>*", prof: ".tile.big,.cta,.hint,.eb,.sh,.si,.tl-g,.tl-i", read: ".read-hero>*,.grp,.step-k,.step-hd,.vidhi,.note,.nv,.closing", sec: ".step-k,.step-hd,.vidhi,.note,.nv", done: ".fin>div>*" }[v];
  if (sel) document.querySelectorAll(sel).forEach(el => { el.classList.add("rv"); IO.observe(el); });
  IOL = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); IOL.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
  if (v !== "rit") document.querySelectorAll(".verse .vl").forEach(el => { el.classList.add("lw"); IOL.observe(el); });
  document.querySelectorAll(".shelf").forEach(sh => {
    const f = () => { const c = sh.scrollLeft + sh.clientWidth / 2; sh.querySelectorAll(".book").forEach(b => { const d = Math.min(1, Math.abs(b.offsetLeft + b.offsetWidth / 2 - c) / sh.clientWidth); b.style.transform = `scale(${(1 - d * .1).toFixed(3)})`; b.style.opacity = (1 - d * .45).toFixed(3); }); };
    sh.addEventListener("scroll", () => requestAnimationFrame(f), { passive: true }); f();
  });
}
addEventListener("scroll", onScroll, { passive: true });
function currentReadIndex() {
  let cur = 0;
  document.querySelectorAll(".step[data-i]").forEach(a => { if (a.getBoundingClientRect().top < 140) cur = +a.dataset.i; });
  return cur;
}

/* ================= Actions ================= */
function step(dlt) {
  const p = prof(R.p); if (!p) return;
  const i = R.i + dlt;
  if (i >= p.steps.length) return finish(p.id);
  if (i < 0) return;
  R = { ...R, i }; history.replaceState(R, ""); buzz(8);
  render({ dir: dlt > 0 ? "f" : "b" });
}
function finish(pid) {
  const t = dkey();
  if (!S.done.includes(t)) S.done.push(t);
  S.done = S.done.slice(-400);
  const m = S.session && S.session.pid === pid ? Math.max(1, Math.round((Date.now() - S.session.start) / 6e4)) : 0;
  const rt = remOffer(pid, m ? S.session.start : Date.now());
  S.session = null; save(); ring(); track(`pooja/${pubId(pid)}/done`);
  go({ v: "done", p: pid, m, rt }, true);
}
// Namarchana offering: a handful of flowers (marigold, jasmine, hibiscus, lotus) and akshatas drift down onto the name.
const FLW = ["m", "j", "h", "p", "e"];   // flowers offered (namarchana shower, heap, sanctum shower): marigold, jasmine, hibiscus, pink, and 🌸 (the user's addition)
function petals(el) {
  if (RM) return;
  const r = el.getBoundingClientRect();
  for (let j = 0; j < 5; j++) {                     // 3 flowers + 2 akshatas, along the sides, fading out well above the name
    const p = document.createElement("i"), ak = j > 2, side = j % 2 ? .72 : .06;
    p.className = "petal " + (ak ? "ak" : "fl-" + FLW[(Math.random() * FLW.length) | 0]);
    p.style.cssText = `left:${r.left + r.width * (side + Math.random() * .22)}px;top:${r.top + 4}px;--s:${16 + Math.random() * 6 | 0}px;--x:${(Math.random() - .5) * 40 | 0}px;--y:${r.height * (.16 + Math.random() * .1) | 0}px;--r:${(Math.random() - .5) * 300 | 0}deg;--t:${1.3 + Math.random() * .4}s;--dl:${j * 60}ms`;
    document.body.appendChild(p);
    p.addEventListener("animationend", () => p.remove());
  }
}
// Flowers already offered, heaped at the foot of the screen: one per name (up to 80), placed by a fixed pattern so the heap never jumps.
function heap(n, from = 0) {
  let out = "";
  for (let k = from; k < Math.min(n, 80); k++) {
    const a = Math.sin(k * 12.9898) * 43758.5453, rnd = a - Math.floor(a), row = Math.floor(k / 14), spread = 92 - row * 14;
    out += `<i class="fl-${FLW[k % FLW.length]}${k === n - 1 ? " new" : ""}" style="left:${(50 + (rnd - .5) * spread).toFixed(1)}%;bottom:${row * 9 + (rnd * 6 | 0)}px;--s:${20 + (rnd * 9 | 0)}px;--r:${(rnd * 360) | 0}deg"></i>`;
  }
  return out;
}
const ask2 = (t, ok, m = "") => ask({ t, m, ok, danger: true });

const A = {
  tournext: () => { const tr = $("#tour-track"); tr.scrollTo({ left: (tourIdx() + 1) * tr.clientWidth, behavior: RM ? "auto" : "smooth" }); },
  tourdone: () => tourDone(),
  tourappear: el => {                                  // intro: light / dark / auto, updated in place so the card stays put
    S.appear = el.dataset.v; save(); applyPrefs();
    document.querySelectorAll('[data-a="tourappear"]').forEach(b => { const on = b.dataset.v === S.appear; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
    document.querySelectorAll(".tour-th .thimg").forEach(t => t.dataset.mode = modeOf());
  },
  tourtheme: el => { S.theme = el.dataset.v; save(); applyPrefs(); document.querySelectorAll(".tour-th").forEach(b => { const on = b.dataset.v === S.theme; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); },
  tour: () => { $("#sheet").close(); tourOpen(); },
  guide: () => nav(() => { const start = () => setTimeout(guideStart, 500); if (R.v !== "home") { go({ v: "home" }); start(); } else start(); }),
  nvstart: el => nvOpen(el.dataset.k, null, el.closest(".nvx")?.dataset.t),
  nvread: el => nvRead(el.dataset.id, el.dataset.ns),
  brandhome: () => R.v === "home" ? scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }) : go({ v: "home" }),
  nvtap: () => NVF.sloka ? (NVF.sloka = "", nvDraw()) : nvSong() || NVF.voice ? nvVoice(!NVF.voice) :   // a song: tap only pauses / resumes, never skips a line
    NVF.auto ? nvAuto(false) : nvStep(1),
  nvvoice: () => nvVoice(!NVF.voice),
  nvundo: () => nvStep(-1),
  nvauto: () => nvAuto(!NVF.auto),
  nvpace: el => { const c = paceNow(), i = PACES.findIndex(x => x >= c); S.nvPace = PACES[Math.max(0, Math.min(PACES.length - 1, i + +el.dataset.d))]; save(); nvDraw(); if (NVF.auto) nvAuto(true); },
  nvclose: () => nvClose(),
  nvagain: () => { NVPOS[NVF.key] = 0; nvDraw(); },
  install: () => installApp(),
  shareapp: () => shareApp(),
  sharehide: () => { S.shareHide = Date.now(); save(); render({ keep: 1 }); toast(L("సరే - అమరికల నుండి ఎప్పుడైనా ఇతరులకు పంపవచ్చు", "OK - you can share it from Settings any time")); },
  installhide: () => { S.installHide = Date.now(); save(); render({ keep: 1 }); toast(L("సరే - అమరికల నుండి ఎప్పుడైనా జోడించవచ్చు", "OK - you can add it from Settings any time")); },
  updnow: () => applyUpdate(),
  updlater: () => { UPD.later = true; hideUpdate(); toast(L("సరే - తదుపరి సారి యాప్ తెరిచినప్పుడు నవీకరించబడుతుంది", "OK - it will update the next time you open the app"), 3200); },
  pin: el => {                                      // pin / unpin a pooja tile to the top of "మీ పూజలు"
    const id = el.dataset.id, on = S.pinned.includes(id);
    S.pinned = on ? S.pinned.filter(x => x !== id) : [id, ...S.pinned]; save();
    const name = (prof(id) && pName(prof(id))) || L("ఈ పూజ", "This pooja");
    render({ keep: 1 }); toast(on ? L(`${name} తన యథాస్థానానికి చేరింది`, `${name} is back in its usual place`) : L(`${name} ఇక ఎప్పుడూ మొదట కనిపిస్తుంది`, `${name} will now always show first`));
  },
  shrine: el => {                                   // bell + a shower of flowers over the sanctum
    if (Date.now() - lpAt < 900) return;            // the click that ends a long press
    ring();
    if (RM) return;
    for (let i = 0; i < 16; i++) {
      const p = document.createElement("i"); p.className = "spetal fl-" + FLW[i % FLW.length];
      p.style.cssText = `left:${18 + Math.random() * 64}%;--s:${16 + Math.random() * 10 | 0}px;animation-delay:${Math.random() * .6}s;--dx:${(Math.random() - .5) * 60}px;--r:${Math.random() * 540}deg`;
      el.appendChild(p); setTimeout(() => p.remove(), 3400);
    }
  },
  pasu: () => $("#pasu-today")?.scrollIntoView({ block: "center", behavior: RM ? "auto" : "smooth" }),
  pday: el => showPanchDay(+el.dataset.d),
  pshare: () => sharePanch(),
  loc: () => askLoc(),
  back, home: () => go({ v: "home" }),
  prof: el => nav(() => go({ v: "prof", p: el.dataset.id })),
  start: el => nav(() => { const pid = el.dataset.id, i = +(el.dataset.i || 0); if (!S.session || S.session.pid !== pid) { S.session = { pid, i, start: Date.now() }; track(`pooja/${pubId(pid)}/start`); } go({ v: "rit", p: pid, i }); }),
  resume: () => go({ v: "rit", p: S.session.pid, i: S.session.i }),
  read: el => { const id = el.dataset.id; track(`read/${pubId(id)}`); go({ v: "read", p: id }); setTimeout(() => { if (R.v === "read" && R.p === id && !AS) startAS(); }, 3000); },   // Read Along: auto-scroll begins after 3 s
  rq: el => { const q = $("#q"); q.value = el.dataset.q; $("#res").innerHTML = results(q.value); },
  rqclear: () => { S.rq = []; save(); $("#res").innerHTML = results(""); },
  sec: el => { const q = $("#sheet").open && $("#q")?.value.trim();   // a search that led somewhere is kept (read before the sheet closes)
    if (q) S.rq = [q, ...S.rq.filter(x => x !== q)].slice(0, 4);
    nav(() => { const id = el.dataset.id; S.recent = [id, ...S.recent.filter(x => x !== id)].slice(0, 8); save(); track(`sec/${pubId(id)}`); go({ v: "sec", id }); }); },
  edit: el => { ED = null; go({ v: "edit", id: el.dataset.id }); },
  cust: el => go({ v: "cust", p: el.dataset.id }),
  async newprof() {
    const name = await ask({ t: L("కొత్త పూజ", "New pooja"), m: L("మీ పూజకు ఒక పేరు ఇవ్వండి. ప్రాథమిక విభాగాలతో ప్రారంభిస్తాం - తరువాత మార్చుకోవచ్చు.", "Give your pooja a name. It starts with the basic sections - you can change them later."), input: "", ok: L("సృష్టించు", "Create") });
    if (!name) return;
    const id = "c" + Date.now().toString(36);
    S.prof[id] = { id, name, inv: "శ్రీ గురుభ్యో నమః", sub: "నా సొంత పూజా విధానం", steps: [...STARTER], custom: 1 };
    save(); go({ v: "cust", p: id });
  },
  dupprof() {
    const p = prof(R.p, 1), id = "c" + Date.now().toString(36);
    S.prof[id] = { id, name: pName(p) + L(" (నకలు)", " (copy)"), inv: p.inv, sub: p.sub, steps: [...p.steps], custom: 1, ...(p.builtIn ? {} : { god: p.god, tint: p.tint }) };
    save(); toast(L("నకలు సృష్టించబడింది", "Copy created")); go({ v: "cust", p: id }, true);
  },
  async resetprof() { if (await ask2(L("అసలు క్రమానికి మార్చాలా?", "Restore the original?"), L("మార్చు", "Restore"), L("ఈ పూజలో మీరు చేసిన మార్పులు పోతాయి.", "The changes you made to this pooja will be lost."))) { delete S.prof[R.p]; save(); render({ keep: 1 }); toast(L("అసలు క్రమం పునరుద్ధరించబడింది", "Original order restored")); } },
  async delprof() { if (await ask2(L("ఈ పూజను తొలగించాలా?", "Delete this pooja?"), L("తొలగించు", "Delete"))) { delete S.prof[R.p]; if (S.session && S.session.pid === R.p) S.session = null; save(); depth = 0; go({ v: "home" }, true); toast(L("తొలగించబడింది", "Deleted")); } },
  mv: el => { const p = prof(R.p, 1), i = +el.dataset.i; if (fixedSteps(p).has(p.steps[i])) return; const j = i + +el.dataset.d; if (j < 0 || j >= p.steps.length) return; [p.steps[i], p.steps[j]] = [p.steps[j], p.steps[i]]; setProf(p); render({ keep: 1 }); },
  rm: el => { const p = prof(R.p, 1), i = +el.dataset.i; if (fixedSteps(p).has(p.steps[i])) return; p.steps.splice(i, 1); setProf(p); render({ keep: 1 }); },
  hs: el => { const sc = el.parentElement.querySelector(":scope>:not(button)"); sc.scrollBy({ left: +el.dataset.d * sc.clientWidth * .8, behavior: RM ? "auto" : "smooth" }); },
  pgod: el => { const p = prof(R.p, 1); if (p.builtIn) return; p.god = el.dataset.v; setProf(p); render({ keep: 1 }); $(".gods.strip .on")?.scrollIntoView({ block: "nearest", inline: "center" }); },
  ptint: el => { const p = prof(R.p, 1); if (p.builtIn) return; p.tint = +el.dataset.v; setProf(p); render({ keep: 1 }); $(".gods.strip .on")?.scrollIntoView({ block: "nearest", inline: "center" }); },
  add: el => { const p = prof(R.p, 1); p.steps.push(el.dataset.id); setProf(p); render({ keep: 1 }); toast(L("క్రమం చివరన జోడించబడింది", "Added at the end")); },
  newsec: () => { ED = null; go({ v: "edit", id: "x" + Date.now().toString(36), p: R.p }); },
  eadd: () => { ED.b.push(["mantra", ""]); render({ keep: 1 }); },
  emv: el => { const i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= ED.b.length) return; [ED.b[i], ED.b[j]] = [ED.b[j], ED.b[i]]; render({ keep: 1 }); document.querySelectorAll(".eblk")[j]?.scrollIntoView({ block: "center", behavior: RM ? "auto" : "smooth" }); },
  edel: el => { ED.b.splice(+el.dataset.i, 1); if (!ED.b.length) ED.b.push(["mantra", ""]); render({ keep: 1 }); },
  esave() {
    const t = ED.t.trim(), b = ED.b.map(([ty, tx]) => [ty, tx.trim()]).filter(x => x[1]);
    if (!t) return toast(L("దయచేసి శీర్షిక రాయండి", "Please write a title"));
    if (!b.length) return toast(L("కనీసం ఒక భాగంలో పాఠం రాయండి", "Write text in at least one part"));
    S.sec[ED.id] = ED.custom ? { t, b, m: Math.max(1, Math.round(b.join(" ").length / 600)) } : { t, b };
    if (ED.isNew && R.p) { const p = prof(R.p, 1); if (p && !p.steps.includes(ED.id)) { p.steps.push(ED.id); setProf(p); } }
    save(); ED = null; toast(L("భద్రపరచబడింది", "Saved")); back();
  },
  async erevert() { if (await ask2(L("అసలు పాఠానికి మార్చాలా?", "Restore the original text?"), L("మార్చు", "Restore"))) { delete S.sec[ED.id]; save(); ED = null; toast(L("అసలు పాఠం పునరుద్ధరించబడింది", "Original text restored")); back(); } },
  async edelsec() {
    if (!(await ask2(L("ఈ విభాగాన్ని తొలగించాలా?", "Delete this section?"), L("తొలగించు", "Delete"), L("అన్ని పూజల నుండి ఇది తొలగిపోతుంది.", "It will be removed from every pooja.")))) return;
    const id = ED.id; delete S.sec[id];
    for (const k in S.prof) S.prof[k].steps = S.prof[k].steps.filter(x => x !== id);
    save(); ED = null; back();
  },
  settings: el => { SET_PG = (el && el.dataset && el.dataset.v) || ""; SET_PUSH = 0; setShow(); },
  setpg: el => { SET_PG = el.dataset.v; SET_PUSH++; history.pushState({ ...R, sheet: 1, pg: SET_PG }, ""); setShow(); },
  setback: () => { if (SET_PUSH) history.back(); else { SET_PG = SET_PAGES[SET_PG][4] || ""; setShow(); } },   // opened directly (no history entry): just show the parent
  pancho: el => { const id = el.dataset.id, v = +el.dataset.v; if (v) S.pancho[id] = v; else delete S.pancho[id]; if (S.session?.pid === id) S.session = null; save(); render({ keep: 1 }); },
  novidhi: el => { const id = el.dataset.id; if (S.noVidhi[id]) delete S.noVidhi[id]; else S.noVidhi[id] = 1; save(); render({ keep: 1 }); },
  ritaa: el => { RITT = !RITT; $("#step-header")?.classList.toggle("tools", RITT); el.setAttribute("aria-expanded", RITT); },
  lang: () => { S.lang = S.lang === "en" ? "te" : "en"; save(); applyPrefs(); render({ keep: 1 }); setShow(); remRefresh(1); },
  remask: () => remAsk(),
  remaskno: () => { S.remAsk = 2; R = { ...R, rt: "" }; history.replaceState(R, ""); save(); $("#remask")?.remove(); },
  remadd: () => remSet(r => r.daily.push({ t: r.daily.length ? "18:00" : "06:00", k: remDefault() }), 1),
  remdel: el => remSet(r => r.daily.splice(+el.dataset.i, 1)),
  remfest: () => remSet(r => r.fest = !r.fest, !S.rem.fest),
  remother: el => { REM_PICK = REM_PICK === +el.dataset.i ? -1 : +el.dataset.i; remDraw(); },
  remh: el => { const i = +el.dataset.i, [h, m] = S.rem.daily[i].t.split(":").map(Number); remPut(i, +el.dataset.v % 12 + (h >= 12 ? 12 : 0), m); },
  remm: el => { const i = +el.dataset.i; remPut(i, +S.rem.daily[i].t.split(":")[0], +el.dataset.v); },
  remap: el => { const i = +el.dataset.i, [h, m] = S.rem.daily[i].t.split(":").map(Number); remPut(i, h % 12 + (+el.dataset.v ? 12 : 0), m); },
  search() { sheet(L("వెతకండి", "Search"), `<input type="search" class="q" id="q" data-s="q" placeholder="${L("పూజ, మంత్రం, స్తోత్రం లేదా దేవత పేరు…", "Pooja, mantra, stotram or deity name…")}" aria-label="${L("వెతకండి", "Search")}" autocomplete="off"><div id="res">${results("")}</div>`, "tall"); if (matchMedia("(hover:hover)").matches) setTimeout(() => $("#q")?.focus(), 80); },
  toc() {
    const p = prof(R.p); if (!p) return;
    sheet(L("పూజా క్రమం", "Pooja order"), timeline(p, R.v === "rit" ? R.i : currentReadIndex(), R.v === "rit" ? "jump" : "goto"), "tall");
    setTimeout(() => $("#sheet .tl-i.cur")?.scrollIntoView({ block: "center" }), 60);
  },
  jump: el => nav(() => { const i = +el.dataset.i; if (i === R.i) return; const dir = i > R.i ? "f" : "b"; R = { ...R, i }; history.replaceState(R, ""); render({ dir }); }),
  goto: el => nav(() => { const id = prof(R.p).steps[+el.dataset.i]; document.getElementById("s-" + id)?.scrollIntoView({ behavior: RM ? "auto" : "smooth" }); }),
  xsheet: () => $("#sheet").close(),
  theme: el => { S.theme = el.dataset.v; save(); applyPrefs(); setShow(); },
  fsz: el => {                                        // settings text size: buttons, not a slider, so scrolling the sheet never changes it
    S.size = Math.min(34, Math.max(16, S.size + +el.dataset.d)); save(); applyPrefs(); fitNames();
    $("#fsv").textContent = S.size; document.querySelectorAll('[data-a="fsz"]').forEach(b => b.disabled = +b.dataset.d < 0 ? S.size <= 16 : S.size >= 34);
  },
  alt: el => { S.alt[el.dataset.id] = +el.dataset.v; save(); render({ keep: 1 }); },
  apick: el => { const id = el.dataset.id, a = apicked(); S.apick = a.includes(id) ? a.filter(x => x !== id) : [...a, id]; if (S.apick.includes(id)) NVX_OPEN[id] = true; APICK_OPEN = true; save(); render({ keep: 1 }); },   // tick / untick; the chooser stays open
  apickclr: () => { S.apick = []; save(); render({ keep: 1 }); },
  apickdone: () => { APICK_OPEN = false; render({ keep: 1 }); },
  appear: el => { S.appear = el.dataset.v; save(); applyPrefs(); setShow(); },
  font: el => { S.font = el.dataset.v; save(); applyPrefs(); setShow(); },
  fs: el => { S.size = Math.min(34, Math.max(16, S.size + +el.dataset.d)); save(); applyPrefs(); fitNames(); if ($("#fsn")) $("#fsn").textContent = S.size; toast(`${L("అక్షర పరిమాణం", "Text size")} ${S.size}`); },
  sam: el => {
    const st = samState(el.dataset.p), k = el.dataset.k; st[k] = !st[k]; save(); buzz(8);
    el.classList.toggle("on", st[k]); el.setAttribute("aria-pressed", st[k]);
    const n = SAMAGRI.filter(x => st[x.key]).length, lab = el.closest(".sam").previousElementSibling.querySelector("small");
    lab.textContent = `${n}/${SAMAGRI.length} ${L("సిద్ధం", "ready")}`;
    if (n === SAMAGRI.length) toast(L("సామగ్రి అంతా సిద్ధం - పూజ ప్రారంభించండి", "All items ready - begin the pooja"));
  },
  next: () => step(1), prev: () => step(-1), bell: () => ring(),
  song: el => songOpen(el.dataset.id),
  mppp: () => SONG && (AU.paused ? AU.play().catch(() => {}) : AU.pause()),
  mpx: () => stopSong(),
  mpopen: () => $("#mp").classList.toggle("open"),
  mpskip: el => { AU.currentTime = Math.max(0, AU.currentTime + +el.dataset.d); },
  mploop: () => { S.songLoop = !S.songLoop; AU.loop = S.songLoop; save(); mpRender(); },
  cue: () => document.getElementById("poojas")?.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" }),
  finish: el => finish(el.dataset.id),
  ishta: el => { S.ishta = el.dataset.v; save(); render({ keep: 1 }); },

  as: () => AS ? stopAS() : startAS(),
  asd: el => { S.asp = Math.min(SPEEDS.length - 1, Math.max(0, S.asp + +el.dataset.d)); save(); updAS(); },
  export() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: "application/json" }));
    a.download = `archana-backup-${dkey()}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast(L("బ్యాకప్ డౌన్‌లోడ్ అయింది", "Backup downloaded"));
  },
  import: () => $("#imp").click(),
  deity: el => setDeity(el.dataset.v),
  deityup: () => $("#dimg").click(),
  async wipe() {
    if (!(await ask2(L("అన్ని మార్పులు తుడిచివేయాలా?", "Erase all changes?"), L("తుడిచివేయి", "Erase"), L("మీ సొంత పూజలు, సవరణలు, అమరికలు అన్నీ పోతాయి. ముందుగా బ్యాకప్ తీసుకోవడం మంచిది.", "Your own poojas, edits and settings will all be lost. Take a backup first.")))) return;
    stopSong();
    const lang = S.lang; S = { ...clone(DEF), lang }; save(); applyPrefs(); depth = 0;
    nav(() => go({ v: "home" }, true)); toast(L("అన్నీ తుడిచివేయబడ్డాయి", "Everything erased"));
  }
};

/* ================= Event wiring ================= */
// No zoom: iPhone Safari ignores user-scalable=no, so cancel its pinch gestures here (Android obeys the viewport tag and touch-action).
["gesturestart", "gesturechange"].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
document.addEventListener("click", e => {
  const d = $("#sheet");
  if (e.target === d) { d.close(); return; }
  const ln = SONG && e.target.closest(".verse.sing .vl");
  if (ln) { lineTap(ln); return; }
  const el = e.target.closest("[data-a]");
  if (!el || el.disabled) return;
  const f = A[el.dataset.a]; if (f) f(el, e);
});
document.addEventListener("input", e => {
  const el = e.target, ds = el.dataset;
  if (ds.f) { const p = prof(R.p, 1); if (!p) return; p[ds.f] = el.value; setProf(p); }
  else if (ds.e && ED) { const i = +ds.i; if (ds.e === "t") ED.t = el.value; else if (ds.e === "tx") ED.b[i][1] = el.value; else if (ds.e === "ty") ED.b[i][0] = el.value; }
  else if (el.id === "mps") { if (AU.duration) AU.currentTime = el.value / 1000 * AU.duration; }
  else if (ds.s === "q") $("#res").innerHTML = results(el.value);
  else if (ds.s) { S[ds.s] = el.value.trim(); save(); }
});
// Phone time picker: save on confirm ("change"), not on every wheel turn; reminders run every 5 min, so round to the nearest 5.
document.addEventListener("change", e => {
  const el = e.target, i = +el.dataset.i;
  if (el.classList.contains("remk")) { S.rem.daily[i].k = el.value; save(); remDraw(); remSave(); return; }   // what to remind about
  if (!el.classList.contains("remt") || !el.value) return;
  const [h, m] = el.value.split(":").map(Number), t = Math.round((h * 60 + m) / 5) * 5 % 1440;
  remPut(i, Math.floor(t / 60), t % 60);
  if (t < 240) toast(L(`${remTime(S.rem.daily[i].t)} - ఇది రాత్రి సమయం. మధ్యాహ్నం కావాలంటే PM ఎంచుకోండి`, `${remTime(S.rem.daily[i].t)} - that is at night. For the afternoon, choose PM`), 5000);
});
// Uploaded deity picture → centre-cropped 320px square JPEG kept in localStorage (~25 KB).
$("#dimg").addEventListener("change", async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try {
    const b = await createImageBitmap(f), z = Math.min(b.width, b.height), c = document.createElement("canvas");
    c.width = c.height = 320;
    c.getContext("2d").drawImage(b, (b.width - z) / 2, (b.height - z) / 2, z, z, 0, 0, 320, 320);
    setDeity("own", c.toDataURL("image/jpeg", .85));
  } catch (err) { toast(L("ఈ చిత్రాన్ని తెరవలేకపోయాం - వేరే చిత్రం ప్రయత్నించండి", "Couldn't open this picture - try another one")); }
});
$("#imp").addEventListener("change", e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const x = JSON.parse(r.result);
      if (!x || x.v !== 10) throw 0;
      S = sanitize({ lang: S.lang, ...x }); prune(); applyPrefs(); depth = 0;
      nav(() => go({ v: "home" }, true)); toast(L("బ్యాకప్ పునరుద్ధరించబడింది", "Backup restored"));
    } catch (err) { toast(L("ఈ ఫైల్ సరైన అర్చన బ్యాకప్ కాదు", "This file is not a valid Archana backup")); }
  };
  r.readAsText(f);
});
// Book pages: a tap / click near the page's right edge turns forward, near the left edge turns back.
addEventListener("click", e => {
  if (R.v !== "rit" || $("#sheet").open || DRAG.used) return;
  const pg = e.target.closest(".rit-body"); if (!pg || e.target.closest("[data-a],a,button,input,select,textarea,summary,label") || getSelection().toString()) return;
  const r = pg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
  if (x > .8) step(1); else if (x < .2) step(-1);
});
/* ---------- Spiral-bound book: the page turn ----------
   A "leaf" (a copy of the page: front, and a back that shows the print faintly through the paper) swings around the
   spiral over the real page. Forward: the leaf is the old page, the new page is drawn underneath at once.
   Back: the leaf is the new page coming back over the old one (a still copy of the old page stays under it).
   Driven per frame (--a angle, --k progress, --s lift), so a finger can hold the page anywhere in between. */
let TURN = null;
function pageCopy(pg) { const c = pg.cloneNode(true); c.removeAttribute("id"); c.setAttribute("aria-hidden", "true"); return c; }
function leafBox(pg, leaf, real) {                  // real: move the page itself in (a finger on it keeps its touch events)
  const r = pg.getBoundingClientRect(), b = document.createElement("div"), y = pg.scrollTop;
  b.className = "leafbox" + (leaf ? "" : " under");
  Object.assign(b.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
  const main = real ? pg : pageCopy(pg); main.removeAttribute("id"); main.setAttribute("aria-hidden", "true");
  if (leaf) { b.innerHTML = '<div class="leaf"><div class="leaf-f"><i class="leaf-shine"></i></div><div class="leaf-b"></div></div><span class="spiral"></span>';
    b.querySelector(".leaf-f").prepend(main); b.querySelector(".leaf-b").append(pageCopy(pg)); }
  else b.append(main);
  document.body.append(b);
  b.querySelectorAll(".rit-body").forEach(c => c.scrollTop = y);
  return b;
}
function leafAt(a) {                                // a: 0 (flat on the book) … -180 (turned over the spiral)
  const k = -a / 180, sn = Math.sin(k * Math.PI);
  TURN.box.style.setProperty("--a", a + "deg"); TURN.box.style.setProperty("--k", k.toFixed(3)); TURN.box.style.setProperty("--s", sn.toFixed(3));
  TURN.a = a;
}
function turnEnd() { if (!TURN) return; cancelAnimationFrame(TURN.raf); const t = TURN; TURN = null; t.box.remove(); t.under?.remove(); t.after?.(); }
function turnTo(to, ms, then) {
  const from = TURN.a, t0 = performance.now(); TURN.after = then;
  const f = now => { if (!TURN) return; const k = Math.min(1, (now - t0) / ms), e = 1 - (1 - k) ** 3; leafAt(from + (to - from) * e); if (k < 1) TURN.raf = requestAnimationFrame(f); else turnEnd(); };
  TURN.raf = requestAnimationFrame(f);
}
function turnStart(dir, drawNew) {                  // set the leaf up at the start of a turn (no motion yet)
  turnEnd();
  const pg = $(".rit-body");
  if (dir === "f") { const box = leafBox(pg, 1, 1); drawNew(); TURN = { box, dir, a: 0 }; leafAt(0); }
  else { const under = leafBox(pg, 0, 1); drawNew(); const box = leafBox($(".rit-body"), 1); TURN = { box, under, dir, a: -180 }; leafAt(-180); }
}
function turn(dir, drawNew) {
  if (RM) return drawNew();
  turnStart(dir, drawNew); turnTo(dir === "f" ? -180 : 0, 720);
}
// Finger on the page's outer edge: the page follows the finger; let go past a third and it turns, else it falls back.
const DRAG = { on: 0, x: 0, y: 0, w: 1, dir: "", used: 0 };
addEventListener("touchstart", e => {
  DRAG.on = 0; DRAG.used = 0;
  const pg = R.v === "rit" && !RM && !$("#sheet").open && e.target.closest(".rit-body"); if (!pg || e.target.closest("[data-a],a,button,input,select,textarea,summary")) return;
  const r = pg.getBoundingClientRect(), t = e.touches[0], x = (t.clientX - r.left) / r.width, n = prof(R.p)?.steps.length || 0;
  DRAG.dir = x > .75 && R.i < n - 1 ? "f" : x < .25 && R.i > 0 ? "b" : ""; DRAG.x = t.clientX; DRAG.y = t.clientY; DRAG.w = r.width;
}, { passive: true });
addEventListener("touchmove", e => {
  if (!DRAG.dir) return;
  const t = e.touches[0], dx = t.clientX - DRAG.x, dy = t.clientY - DRAG.y;
  if (!DRAG.on) {
    if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.2 || (DRAG.dir === "f") !== (dx < 0)) { if (Math.abs(dy) > 12) DRAG.dir = ""; return; }
    DRAG.on = DRAG.used = 1; const i0 = R.i;
    turnStart(DRAG.dir, () => { R = { ...R, i: i0 + (DRAG.dir === "f" ? 1 : -1) }; history.replaceState(R, ""); draw({}); });
    DRAG.i0 = i0;
  }
  const p = Math.max(0, Math.min(1, Math.abs(dx) / (DRAG.w * .85)));
  if (TURN) leafAt(DRAG.dir === "f" ? -180 * p : -180 * (1 - p));
}, { passive: true });
addEventListener("touchend", () => {
  if (!DRAG.on || !TURN) return; DRAG.on = 0;
  const p = DRAG.dir === "f" ? -TURN.a / 180 : 1 + TURN.a / 180;
  if (p > .33) { buzz(8); turnTo(DRAG.dir === "f" ? -180 : 0, 380); }
  else turnTo(DRAG.dir === "f" ? 0 : -180, 300, () => { R = { ...R, i: DRAG.i0 }; history.replaceState(R, ""); draw({}); });
}, { passive: true });
let tx = 0, ty = 0, tOk = false;
addEventListener("touchstart", e => { holdAS(); const t = e.touches[0]; tx = t.clientX; ty = t.clientY; tOk = !e.target.closest("input,textarea,select,.shelf,dialog"); }, { passive: true });
addEventListener("touchend", e => {
  if (R.v !== "rit" || !tOk || $("#sheet").open || DRAG.used) return;
  const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
  if (Math.abs(dx) > 70 && Math.abs(dy) < 50) step(dx < 0 ? 1 : -1);
}, { passive: true });
addEventListener("keydown", e => {
  if ($("#guide")) { if (e.key === "Escape") guideEnd(); else if (e.key === "ArrowRight" || e.key === "Enter") guideGo(1); else if (e.key === "ArrowLeft") guideGo(-1); e.preventDefault(); return; }
  if ($("#nvf") && !$("#nvf").hidden) {             // archana helper: space/enter/→ next, ← undo, esc close
    if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") { e.preventDefault(); A.nvtap(); }
    else if (e.key === "ArrowLeft" || e.key === "Backspace") { e.preventDefault(); nvStep(-1); }
    else if (e.key === "Escape") nvClose();
    return;
  }
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("[role=button][data-a],[role=link][data-a]")) { e.preventDefault(); e.target.click(); return; }
  if (e.target.closest("input,textarea,select") || $("#sheet").open || $("#ask").open) return;
  if (e.key === " " && SONG) { e.preventDefault(); A.mppp(); return; }
  if (R.v === "rit" && e.key === "ArrowRight") step(1);
  else if (R.v === "rit" && e.key === "ArrowLeft") step(-1);
  else if (R.v === "rit" && (e.key === "b" || e.key === "B")) ring();
});

/* ================= First-run guide (పరిచయం): swipeable cards, reopen from settings ================= */
const TOUR_EN = [
  { t: "Welcome to Archana", d: "A complete Vedic pooja guide in Telugu. Open it once - after that it works without the internet!" },
  { t: "Step-by-step pooja procedure", d: "Turn pages like a book - tap or drag the page edge to turn. The screen stays on during the pooja." },
  { t: "Namarchana guide", d: "Tap the screen as you offer a flower for each name - or let it advance on its own." },
  { t: "Today's Panchangam", d: "Tithi, nakshatra, festivals and sunrise - today's panchangam goes into the sankalpam on its own." },
  { t: "Your pooja - your way", d: "Brahma, Vishnu and Shiva themes, each with its own sacred scene, in light and dark. On Auto it follows your device. You can change all of this later in Settings." },
  { t: "Your sankalpam", d: "Give your gotram and name and they are added to every pooja's sankalpam. They stay only on this device - skip if you like, you can add them later in Settings." }
];
const TOUR = [
  { art: "logo", t: "అర్చనకు స్వాగతం", d: "తెలుగులో సంపూర్ణ వైదిక పూజా మార్గదర్శి. ఒక్కసారి తెరిస్తే చాలు - ఆ తర్వాత ఇంటర్నెట్‌తో పనిలేదు!" },
  { art: "deepam", t: "విధివిధానాలతో దశలవారీగా పూజా విధానం", d: "పుస్తకంలా పేజీ తిప్పుతూ పూజించండి - పేజీ అంచును తాకినా, లాగినా పేజీ తిరుగుతుంది. పూజ జరుగుతున్నంత సేపు స్క్రీన్ ఆరిపోదు." },
  { art: "pushpam", t: "నామార్చన మార్గదర్శి", d: "ప్రతి నామస్మరణకు పుష్పాన్ని సమర్పిస్తూ స్క్రీన్‌పై తాకండి - లేదా దానంతట అదే సాగనివ్వండి." },
  { art: "surya", t: "నేటి పంచాంగం", d: "తిథి, నక్షత్రం, పండుగలు, సూర్యోదయ వివరాలు - సంకల్పంలో నేటి పంచాంగం దానంతట అదే చేరుతుంది." },
  { art: "theme", t: "మీ పూజ - మీకు నచ్చినట్లుగా", d: "బ్రహ్మ, విష్ణు, శివ వర్ణ శైలులు, ఒక్కొక్కటి తన పవిత్ర దృశ్యంతో, లైట్, డార్క్ రూపాల్లో. ఆటోలో మీ పరికరాన్ని బట్టి తానే మారుతుంది. అన్నీ తర్వాత అమరికల్లో మార్చుకోవచ్చు." },
  { art: "sankalpa", t: "మీ సంకల్పం", d: "మీ గోత్రం, పేరు ఇస్తే ప్రతి పూజ సంకల్పంలో అవి దానంతట అవే చేరుతాయి. ఇవి మీ పరికరంలో మాత్రమే ఉంటాయి - అవసరం లేకపోతే దాటవేయండి, తర్వాత అమరికల్లో చేర్చవచ్చు." }
];
function tourOpen() {
  let o = $("#tour"); if (!o) { o = document.createElement("div"); o.id = "tour"; o.className = "tour"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", L("అర్చన పరిచయం", "Archana tour")); document.body.appendChild(o); }
  o.innerHTML = `<button class="tour-skip" data-a="tourdone">${L("దాటవేయి", "Skip")}</button>
    <div class="tour-track" id="tour-track">${TOUR.map((c, i) => { const tx = S.lang === "en" ? TOUR_EN[i] : c; return `<section class="tour-card" aria-label="${i + 1} / ${TOUR.length}">
      <div class="tour-art">${c.art === "logo" ? '<span class="tour-logo"></span>' : c.art === "sankalpa" ? `${pic("ishta", "sart tour-pic")}` : c.art === "theme" ? `<div class="tour-look"><div class="tour-themes">${Object.keys(THEMES).map(k => `<button class="tour-th${S.theme === k ? " on" : ""}" data-a="tourtheme" data-v="${k}" aria-pressed="${S.theme === k}"><span class="thimg" data-theme="${k}" data-mode="${modeOf()}">${pic(k, "", 1)}</span><b>${thName(k)}</b></button>`).join("")}</div><div class="apseg" role="radiogroup" aria-label="${L("రూపం", "Appearance")}">${Object.keys(APPEAR).map(k => `<button class="${S.appear === k ? "on" : ""}" data-a="tourappear" data-v="${k}" role="radio" aria-checked="${S.appear === k}">${AP_ICON[k]}<b>${L(APPEAR[k][0], APPEAR[k][1])}</b></button>`).join("")}</div></div>` : pic(c.art, "sart tour-pic")}</div>
      <h2>${tx.t}</h2><p>${tx.d}</p>${c.art === "sankalpa" ? `<div class="tour-form">${gotraFields(1)}</div>` : ""}</section>`; }).join("")}</div>
    <div class="tour-foot"><div class="tour-dots">${TOUR.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div><button class="btn pri" id="tour-next" data-a="tournext">${L("తదుపరి", "Next")}</button></div>`;
  o.hidden = false; document.body.classList.add("nvf-on");
  const tr = $("#tour-track"); tr.addEventListener("scroll", tourSync, { passive: true });
  requestAnimationFrame(() => o.classList.add("on"));
}
const tourIdx = () => { const tr = $("#tour-track"); return tr ? Math.round(tr.scrollLeft / tr.clientWidth) : 0; };
function tourSync() {
  const i = tourIdx(), last = i >= TOUR.length - 1;
  document.querySelectorAll(".tour-dots i").forEach((d, j) => d.classList.toggle("on", j === i));
  const b = $("#tour-next"); if (b) { b.textContent = last ? L("ప్రారంభిద్దాం", "Let's begin") : L("తదుపరి", "Next"); b.dataset.a = last ? "tourdone" : "tournext"; }
}
// Lotus splash: the completion lotus blooms briefly while the app opens.
// Splash deepam: the logo's diya (maroon bowl, gold rim, orange flame) lit in front of the lotus.
const SP_DIYA = `<svg class="sp-dp sp-ld" viewBox="10 8 44 44" aria-hidden="true"><defs><linearGradient id="spfl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD25A"/><stop offset="1" stop-color="#F08A1C"/></linearGradient><linearGradient id="spbw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B3202F"/><stop offset="1" stop-color="#7A1020"/></linearGradient></defs><g class="fl"><path d="M32 10c-6 8-8 13-8 17.5a8 8 0 0 0 16 0C40 23 38 18 32 10z" fill="url(#spfl)"/><path d="M32 19c-2.6 3.8-3.6 6.4-3.6 8.6a3.6 3.6 0 0 0 7.2 0c0-2.2-1-4.8-3.6-8.6z" fill="#FFF3C4"/></g><path d="M13 35c7 3 31 3 38 0c-1.5 10-9 15-19 15S14.5 45 13 35z" fill="url(#spbw)"/><path d="M13 35c7 3 31 3 38 0" fill="none" stroke="#F2A33A" stroke-width="2.4" stroke-linecap="round"/></svg>`;
function splash(ms = 1500) {
  let o = $("#splash"); if (!o) { o = document.createElement("div"); o.id = "splash"; o.className = "splash"; o.setAttribute("aria-hidden", "true"); document.body.appendChild(o); }
  o.innerHTML = `<div class="sp-l">${LOTUS}${SP_DIYA}</div><b>${L("అర్చన", "Archana")}</b><small>${L("వైదిక పూజా మార్గదర్శి", "Vaidika Pooja Margadarshi")}</small>`;
  o.hidden = false; o.classList.remove("out");
  setTimeout(() => { o.classList.add("out"); setTimeout(() => o.remove(), 500); }, RM ? 500 : ms);
}
/* ================= Guided tour: dims the app and lights up the real buttons, one at a time ================= */
// Runs once by itself on the home screen (S.guided), and again from Settings › App. A step may open a sample pooja page.
const GUIDE = [
  { sel: "#shrine", t: ["గర్భగుడి", "Your sanctum"], d: ["మీ ఇష్టదైవం ఇక్కడ కొలువై ఉంటారు. దైవాన్ని తాకితే గంట మోగి, పూలు కురుస్తాయి. దైవాన్ని మార్చుకోవడానికి నొక్కి పట్టుకోండి.", "Your chosen deity lives here. Tap the deity to ring the bell and shower flowers. Long press to change the deity."] },
  { opt: 1, sel: "#todays-stotram", t: ["నేటి స్తోత్రం", "Today's stotram"], d: ["ప్రతి రోజూ ఆ వారపు దైవం అష్టోత్తరం ఇక్కడ సిద్ధంగా ఉంటుంది: ఆదివారం సూర్యుడు, సోమవారం శివుడు, ఇలా. ఒక్క తాకుతో నేటి నామార్చన.", "Each day the ashtottaram of that weekday's deity is ready here: Sunday Surya, Monday Shiva, and so on. One tap to today's namarchana."] },
  { sel: ".wk", t: ["ఈ వారం పూజలు", "This week's poojas"], d: ["పూజ పూర్తి చేసిన రోజున ఆ రోజు దీపం ఇక్కడ వెలుగుతుంది. వారమంతా దీపాలు వెలిగేలా రోజూ పూజ అలవాటు చేసుకోండి.", "A lamp lights here on each day you complete a pooja. Keep all seven lit with a daily pooja."] },
  { opt: 1, sel: "#install-app", t: ["యాప్‌గా జోడించండి", "Add as an app"], d: ["'జోడించు' తాకితే అర్చన మీ ఫోన్ హోమ్ స్క్రీన్‌పై యాప్‌లా చేరుతుంది. వేగంగా తెరుచుకుంటుంది, ఇంటర్నెట్ లేకున్నా పనిచేస్తుంది.", "Tap 'Add' and Archana joins your home screen like an app. It opens faster and works even without the internet."] },
  { opt: 1, sel: "#gita", t: ["నేటి గీతా శ్లోకం", "Today's Gita sloka"], d: ["రోజుకో భగవద్గీత శ్లోకం, సరళమైన తెలుగు అర్థంతో. ఏడాది పొడవునా ఏ శ్లోకమూ పునరావృతం కాదు.", "A Bhagavad Gita sloka each day with a simple Telugu meaning. None repeats within a year."] },
  { sel: "#panchangam", t: ["నేటి పంచాంగం", "Today's panchangam"], d: ["తిథి, నక్షత్రం, సూర్యోదయ, సూర్యాస్తమయ సమయాలు, రాబోయే పండుగలు, మీ ప్రాంతానికి తగినట్లు. సంకల్పంలో నేటి పంచాంగం తానే చేరుతుంది.", "Tithi, nakshatram, sunrise and sunset times and coming festivals, for your location. Today's panchangam goes into the sankalpam by itself."] },
  { sel: "#pooja-tiles .tile.new", t: ["మీ సొంత పూజ", "Your own pooja"], d: ["మీకు కావలసిన విభాగాలతో కొత్త పూజను రూపొందించుకోండి. ఉన్న పూజలో విభాగాలు జోడించుకోవచ్చు, ఇష్టమైన పూజను మొదట ఉంచుకోవచ్చు.", "Create a new pooja with the sections you want. You can also add sections to a pooja and keep your favourite first."] },
  { sel: "#library", t: ["గ్రంథాలయం", "Library"], d: ["అన్ని మంత్రాలు, స్తోత్రాలు, అష్టోత్తరాలు విభాగాలుగా ఇక్కడ. పూర్తి జాబితా కోసం క్రింది 'అన్ని విభాగాలు చూడండి' తాకండి.", "Every mantra, stotram and ashtottaram, grouped here. Tap 'View all sections' below for the full list."] },
  { sel: "#pooja-tiles .tile[data-a=prof]", t: ["మీ పూజలు", "Your poojas"], d: ["మీ పూజలన్నీ ఇక్కడ. ఏదైనా పూజను తాకితే దాని పేజీ తెరుచుకుంటుంది. ఒకటి తెరిచి చూపిస్తాను.", "All your poojas are here. Tap any pooja to open its page. Let me open one for you."] },
  { prof: 1, sel: "#pooja-start", t: ["పూజ ఎలా ప్రారంభించాలి", "How to start the pooja"], d: ["ప్రతి పూజ పేజీలో ఇది ఉంటుంది. కొన్ని పూజలకు షోడశోపచార (16) లేదా పంచోపచార (5) విధం ఎంచుకోవచ్చు. విధానం, సూచనలు దాచుకోవచ్చు. ఆపై క్రింది రెండు విధాలలో ప్రారంభించండి.", "Every pooja page has this. Some poojas let you pick 16 or 5 upacharas, and you can hide the procedure notes. Then start in one of the two ways below."] },
  { prof: 1, sel: "#pooja-actions [data-a=start]", t: ["దశలవారీగా", "Step-by-step"], d: ["ఒక్కొక్క దశ ఒక పేజీలో: మంత్రం, ఏం చేయాలో. పేజీ కుడి అంచును తాకితే తదుపరి దశ, ఎడమ అంచు వెనుకకు; వేలితో లాగి కూడా తిప్పవచ్చు. మధ్యలో ఆపినా, తర్వాత హోమ్‌లో అక్కడి నుండే కొనసాగించవచ్చు.", "One step per page: the mantra and what to do. Tap the right edge for the next step, the left edge to go back, or drag the page with your finger. If you stop midway, continue from the home screen later."] },
  { prof: 1, sel: "#pooja-actions [data-a=read]", t: ["చదువుతూ పూజించండి", "Read Along"], d: ["పూర్తి పూజ ఒకే పేజీలో. ఆటో-స్క్రోల్ ఆన్ చేస్తే మీరు చదివే వేగంలో పేజీ తానే జరుగుతుంది.", "The whole pooja on one page. Turn on auto-scroll and the page moves by itself at your reading pace."] },
  { nv: "ashtottara-ganesha", sel: ".nv-go", t: ["నామార్చన", "Namarchana"], d: ["పూజలో అష్టోత్తర నామావళి వచ్చినప్పుడు ఈ బటన్ ఉంటుంది (గ్రంథాలయంలోని అష్టోత్తరాల్లోనూ). తాకితే ఒక్కొక్క నామం పెద్దగా కనిపిస్తుంది. ప్రతి నామానికి పుష్పం సమర్పిస్తూ స్క్రీన్ తాకండి, లేదా ఆటో ఆన్ చేయండి. నామాల లెక్క తానే చూసుకుంటుంది.", "When an ashtottaram comes during the pooja (and in every ashtottaram in the library), this button is there. Tap it for one name at a time, in large letters. Tap the screen as you offer a flower for each name, or turn on Auto. It keeps count for you."] },
  { sel: "#header-actions [data-a=search]", t: ["వెతకండి", "Search"], d: ["ఏ మంత్రం, స్తోత్రం, దేవత పేరైనా ఇక్కడ వెతకండి. ఇటీవల వెతికినవి కూడా గుర్తుంటాయి.", "Search for any mantra, stotram or deity. Your recent searches are remembered too."] },
  { show: 1, sel: "#header-actions [data-a=settings]", t: ["అమరికలు", "Settings"], d: ["ఈ బటన్‌తో అమరికలు తెరుచుకుంటాయి: వర్ణ శైలి, లైట్ / డార్క్ రూపం, అక్షర పరిమాణం, మీ గోత్రం, పేరు. తెరిచి చూపిస్తాను.", "This opens Settings: colour theme, light or dark, text size, and your gotram and name. Let me show you."] },
];
const GD = { i: 0, at: "home", scrollId: 0 };   // at: which page the guide has opened ("home", "prof" or a namavali page id)
const gdIdle = () => R.v === "home" && !$("#sheet").open && !$("#ask")?.open && !document.querySelector("#tour:not([hidden])") && !$("#nvf:not([hidden])");
function maybeGuide() { if (!S.guided && (S.toured || HAD_DATA) && gdIdle()) setTimeout(() => { if (!S.guided && gdIdle() && !$("#guide")) guideStart(); }, 1200); }
function guideStart() {
  GD.i = 0; GD.dir = 1; GD.at = "home"; S.guided = 1; save();
  GD.skip = GUIDE.map(st => st.opt && !$(st.sel));            // optional cards not on home today (all optional steps live on home)
  const o = document.createElement("div"); o.id = "guide"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", L("యాప్ మార్గదర్శి", "App guide"));
  o.innerHTML = '<div class="gd-hole"></div><svg class="gd-arrow" aria-hidden="true"><defs><marker id="gdh" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L8 5L1 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs><path class="ln" marker-end="url(#gdh)"/></svg><div class="gd-tip" aria-live="polite"></div>'; document.body.appendChild(o);
  requestAnimationFrame(() => o.classList.add("on")); guideShow();
  clearInterval(GD.timer); GD.timer = setInterval(() => GD.place && GD.place(), 250);   // keeps the spotlight on its button while pages slide in or the layout shifts
}
function gdTop() {                                                 // guide over: glide back to the top of home
  const y0 = scrollY, t0 = performance.now(), dur = RM ? 0 : Math.min(1200, 400 + y0 * .3);
  const f = now => { const k = dur ? Math.min(1, (now - t0) / dur) : 1; scrollTo(0, y0 * (1 - (k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2))); if (k < 1) requestAnimationFrame(f); };
  if (y0 > 0) requestAnimationFrame(f);
}
const gdAt = st => st.prof ? "prof" : st.nv || "home";
function guideGo(d) {
  const j = GD.i + d; if (j < 0) return; if (j >= GUIDE.length) return guideEnd();
  GD.i = j; GD.dir = d; const want = gdAt(GUIDE[j]); if (want === GD.at) return guideShow();
  let wait = 0;
  if (GD.at !== "home") { history.back(); wait = 420; }                    // back to home first
  setTimeout(() => {
    if (want === "prof") { const t = $("#pooja-tiles .tile[data-a=prof]"); if (!t) { GD.at = "home"; return guideGo(1); } go({ v: "prof", p: t.dataset.id }); }
    else if (want !== "home") go({ v: "sec", id: want });
    GD.at = want; setTimeout(guideShow, want === "home" ? 0 : 400);
  }, wait);
}
function guideShow() {
  const o = $("#guide"); if (!o) return;
  const st = GUIDE[GD.i], el = $(st.sel), tip = o.querySelector(".gd-tip"), hole = o.querySelector(".gd-hole"), n = GUIDE.length - GD.skip.filter(Boolean).length, num = GD.i + 1 - GD.skip.slice(0, GD.i).filter(Boolean).length, last = GD.i === GUIDE.length - 1;
  tip.innerHTML = `<small>${num} / ${n}</small><b>${L(...st.t)}</b><p>${L(...st.d)}</p><div class="gd-bar"><button class="gd-skip" data-g="end">${last ? "" : L("దాటవేయి", "Skip")}</button><span>${GD.i ? `<button class="pill" data-g="back">‹ ${L("వెనుకకు", "Back")}</button>` : ""}<button class="btn pri" data-g="next">${st.show ? L("చూపించు ›", "Show me ›") : last ? L("పూర్తి", "Done") : L("తదుపరి ›", "Next ›")}</button></span></div>`;
  if (GD.skip[GD.i] || (!el && st.opt)) return guideGo(GD.i && (GD.dir < 0 || GD.i === GUIDE.length - 1) ? -1 : 1);   // optional step whose card is not on screen today: skip it
  if (!el) { GD.place = null; hole.style.cssText = "opacity:0"; tip.style.top = "40%"; return; }
  const tall = el.offsetHeight > innerHeight * .3, r0 = el.getBoundingClientRect();   // tall ones go to the top so the note fits below
  const y0 = scrollY, y1 = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, y0 + r0.top - (tall ? 76 : (innerHeight - r0.height) / 2 - 60)));
  const dist = Math.abs(y1 - y0), dur = RM || dist < 4 ? 0 : Math.min(1400, 600 + dist * .6), t0 = performance.now(), my = ++GD.scrollId;
  const glide = now => {                                            // a calm, slow scroll; the spotlight follows every frame
    if (my !== GD.scrollId) return;
    const k = dur ? Math.min(1, (now - t0) / dur) : 1; scrollTo(0, y0 + (y1 - y0) * (k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2));
    GD.place && GD.place(); if (k < 1) requestAnimationFrame(glide);
  };
  GD.place = () => {
    const cur = el.isConnected ? el : $(st.sel); if (!cur) return;   // re-find it if the page was redrawn
    const r = cur.getBoundingClientRect(), pad = 8, top = Math.max(6, r.top - pad), h = Math.min(innerHeight - 12, r.height + pad * 2);
    hole.style.cssText = `top:${top}px;left:${Math.max(6, r.left - pad)}px;width:${Math.min(innerWidth - 12, r.width + pad * 2)}px;height:${h}px`;
    const th = tip.offsetHeight, gap = 52, below = top + h + gap, above = top - th - gap;
    const pos = below + th < innerHeight - 10 ? "below" : above > 8 ? "above" : "over";
    tip.style.top = (pos === "below" ? below : pos === "above" ? above : Math.max(10, innerHeight - th - 16)) + "px";
    // curved arrow from the note to the lit button, bending toward the button's side
    const ar = o.querySelector(".gd-arrow .ln"), tr = tip.getBoundingClientRect();
    if (pos === "over") { ar.setAttribute("d", ""); return; }
    const tx = Math.min(tr.right - 34, Math.max(tr.left + 34, r.left + r.width / 2)), sx = (tx + tr.left + tr.width / 2) / 2;
    const sy = pos === "below" ? tr.top - 4 : tr.bottom + 4, ex = Math.min(r.right - 10, Math.max(r.left + 10, r.left + r.width / 2)), ey = pos === "below" ? top + h + 8 : top - 8;
    const bend = ex >= sx ? -26 : 26, d = `M${sx} ${sy}Q${(sx + ex) / 2 + bend} ${(sy + ey) / 2} ${ex} ${ey}`;
    if (ar.getAttribute("d") !== d) { const fresh = !ar.getAttribute("d") || GD.drawn !== GD.i; ar.setAttribute("d", d);
      if (fresh) { GD.drawn = GD.i; const L0 = ar.getTotalLength(); ar.style.transition = "none"; ar.style.strokeDasharray = L0; ar.style.strokeDashoffset = L0; ar.getBoundingClientRect(); ar.style.transition = "stroke-dashoffset .5s ease-out .15s"; ar.style.strokeDashoffset = 0; } }
  };
  requestAnimationFrame(glide);
}
function guideEnd(keep) {
  const o = $("#guide"); if (!o) return;
  if (!keep) setTimeout(gdTop, GD.at !== "home" ? 450 : 50);   // skip or done: back to the top of home
  if (GD.at !== "home") { GD.at = "home"; history.back(); }
  clearInterval(GD.timer); GD.place = null;
  o.classList.remove("on"); setTimeout(() => o.remove(), 300);
}
document.addEventListener("click", e => { const b = e.target.closest("#guide [data-g]"); if (!b) return; e.stopPropagation(); const g = b.dataset.g; g === "next" ? (GUIDE[GD.i].show ? guideSettings() : guideGo(1)) : g === "back" ? guideGo(-1) : guideEnd(); }, true);
// last step: open Settings (a short menu, nothing to scroll) with a note on top, then close it after a while (a touch leaves it open)
function guideSettings() {
  guideEnd(true); A.settings();
  setTimeout(() => {
    const d = $("#sheet"), b = d && d.querySelector(".sh-b"); if (!b || !d.open) return;
    d.addEventListener("close", () => setTimeout(gdTop, 250), { once: true });   // guide over: back to the top of home
    b.insertAdjacentHTML("afterbegin", `<div class="gd-note">${I.compass} ${L("రూపం, పఠనం, సంకల్పం, రిమైండర్లు, బ్యాకప్: అన్నీ ఇక్కడే మార్చుకోవచ్చు", "Look, reading, sankalpam, reminders and backup: change them all here")}</div>`);
    let stop = false; const halt = () => { stop = true; b.querySelector(".gd-note")?.remove(); };
    b.addEventListener("pointerdown", halt, { once: true }); b.addEventListener("wheel", halt, { once: true, passive: true });
    setTimeout(() => { if (!stop && d.open) { d.close(); toast(L("మార్గదర్శి పూర్తి. అమరికలు ఎప్పుడైనా పైన కుడివైపు బటన్ నుండి", "Guide complete. Settings are always at the top right")); } }, 5200);
  }, 450);
}
addEventListener("resize", () => $("#guide") && guideShow());

function tourDone() {
  const o = $("#tour"); if (!o) return;
  S.toured = 1; save(); o.classList.remove("on"); document.body.classList.remove("nvf-on");
  setTimeout(() => { o.hidden = true; }, 350);
  splash();
  setTimeout(deityPick, 1700);                                  // then: choose the sanctum's deity
  if (!S.locAsked) setTimeout(() => askLoc(true), 2100);       // ask for location only after the guide, never on top of it
}

/* ================= నామార్చన సహాయకం: full-screen, one name at a time ================= */
const PACES = [0.5, 0.75, 1, 1.5, 2, 3, 4, 5], paceNow = () => Math.min(5, S.nvPace || 3);   // Auto: seconds per name
const NVF = { key: null, list: [], title: "", auto: false, timer: null, voice: false };
// Namarchana audio: each name voiced on its own (made with the archana-tts folder, next to this repo), so the start of every name is known exactly.
// Listed here: section id → start second of each name. The file is audio/nama/<id>.m4a (~2 MB): not downloaded with the app,
// the service worker keeps it after the first listen, so it plays offline from then on.
const NV_AUDIO = {
  "ashtottara-anjaneya": [0.3,2.67,5.03,7.24,10.0,12.54,16.15,19.16,22.15,24.93,27.86,30.7,33.54,36.54,39.28,41.8,44.72,47.15,49.98,52.25,55.13,57.87,60.44,63.22,65.46,67.82,70.66,72.75,75.38,78.86,81.45,84.42,87.27,90.23,94.86,98.64,101.68,104.45,107.28,109.67,111.78,114.14,116.23,118.46,120.83,123.74,127.1,130.16,132.93,135.73,138.52,140.96,143.35,145.41,147.8,151.22,153.53,156.04,158.28,160.49,163.26,165.24,168.21,171.33,173.95,176.7,178.6,186.11,188.48,190.63,193.1,195.75,197.98,200.22,203.44,206.7,209.33,212.58,215.41,217.79,220.39,223.51,225.79,228.12,230.03,232.23,235.34,237.18,239.4,241.82,244.71,247.84,249.75,251.89,254.08,256.84,259.01,261.66,264.52,267.11,269.39,272.4,277.68,280.81,283.64,285.73,287.92,291.33],
  "ashtottara-ayyappa": [0.3,2.98,5.26,7.63,9.99,12.23,14.45,16.74,19.21,21.61,23.66,26.05,28.45,30.84,33.26,36.07,38.67,40.99,43.47,45.76,48.53,50.63,53.24,56.0,58.18,60.72,63.18,65.58,68.11,71.23,73.34,75.8,78.8,81.1,83.28,86.4,88.77,91.3,94.42,96.83,98.8,101.43,104.05,106.34,109.11,111.76,113.89,116.89,119.8,122.28,124.91,127.22,129.36,131.45,133.94,136.2,138.66,141.02,143.86,146.46,148.66,151.36,153.41,155.59,157.54,159.83,162.37,164.77,167.03,169.53,171.79,174.71,177.58,180.16,182.77,185.73,187.68,190.05,192.31,194.43,197.09,199.07,201.73,204.15,206.38,209.3,211.91,213.91,215.88,218.27,220.57,222.82,225.71,227.94,230.35,232.45,235.05,237.28,239.59,242.45,244.6,246.89,249.5,252.22,254.9,257.3,260.51,263.51],
  "ashtottara-ganesha": [0.3,2.75,5.14,7.58,9.84,12.24,14.44,16.45,18.74,20.55,23.09,25.1,27.47,29.78,32.31,34.56,36.84,39.2,41.46,43.83,46.08,48.45,50.91,53.28,55.35,57.72,59.61,61.71,63.82,66.43,68.71,71.07,73.45,75.67,77.94,79.94,82.55,84.84,87.18,89.34,91.44,93.82,96.18,98.59,100.86,103.78,106.2,108.45,110.68,112.86,115.53,117.5,119.8,122.09,124.46,126.89,129.26,131.56,134.49,136.57,139.08,141.47,144.07,145.98,148.57,150.74,152.95,154.93,157.83,160.0,162.1,165.2,167.18,169.66,172.27,174.82,177.45,179.56,182.22,184.63,187.05,189.37,191.08,193.73,195.9,197.89,200.29,202.78,205.1,208.42,210.56,212.71,215.29,217.49,219.61,222.53,225.54,227.75,230.14,232.53,234.97,237.46,239.99,242.56,244.92,248.08,250.9,253.99],
  "ashtottara-lakshmi": [0.3,2.54,5.3,7.4,10.3,12.39,14.3,16.5,18.91,20.96,23.34,25.5,27.34,29.63,31.67,33.78,35.9,38.43,40.51,43.2,45.43,47.74,49.99,52.22,54.35,57.0,59.15,61.26,63.44,66.4,69.01,71.05,73.52,75.95,78.31,80.75,82.85,85.77,88.19,90.38,92.57,95.04,97.57,99.71,102.08,104.5,106.8,110.01,112.11,114.74,116.79,118.91,121.58,123.95,126.26,128.79,130.7,133.47,135.59,138.36,140.78,143.02,145.51,148.18,151.04,153.23,155.13,157.04,159.05,161.33,164.01,166.07,168.66,171.5,173.75,176.54,178.52,180.86,183.02,185.5,187.87,190.25,192.82,194.91,197.39,199.7,201.54,204.45,206.71,209.43,211.63,213.67,216.04,218.24,220.98,223.48,225.57,227.68,230.72,233.08,235.12,238.73,242.04,244.97,247.38,250.15,253.59,256.66],
  "ashtottara-rama": [0.3,2.54,4.97,7.34,9.49,12.04,14.01,16.44,19.06,21.85,24.08,26.69,29.13,31.73,33.64,36.58,39.34,41.55,43.68,46.2,48.37,50.67,53.59,55.95,58.31,60.81,63.81,66.93,69.9,72.57,75.88,78.29,80.66,82.65,85.67,88.71,90.97,93.31,95.62,97.98,100.82,103.43,105.48,108.48,111.55,113.78,116.01,118.42,121.03,123.4,126.03,129.01,132.24,135.35,138.16,141.07,144.05,146.12,148.49,150.9,153.04,155.16,157.82,160.16,162.51,165.96,168.68,171.88,174.25,176.6,178.86,181.21,183.67,185.87,188.1,190.59,192.87,195.35,197.48,200.23,203.39,206.6,209.67,211.88,214.37,216.78,218.6,221.14,223.38,230.88,233.17,235.72,238.46,240.51,243.18,246.1,248.81,251.21,254.03,256.74,259.57,262.44,264.54,266.91,268.82,271.11,273.08,276.03],
  "ashtottara-shirdisai": [0.3,2.78,5.59,9.55,11.66,14.87,17.87,20.54,23.04,26.64,29.02,31.19,33.56,36.24,38.6,40.84,43.75,46.11,48.31,51.29,54.33,56.87,59.79,62.05,64.52,68.07,70.84,73.38,75.65,78.95,80.83,83.33,85.8,88.32,90.74,93.12,95.42,97.66,100.06,102.39,104.6,109.33,111.81,114.59,117.33,120.16,122.99,125.85,128.22,134.18,137.15,139.68,142.21,145.12,148.04,150.8,152.61,155.38,157.74,161.23,163.8,166.58,169.35,171.48,174.35,177.17,179.11,181.28,183.72,186.49,188.79,191.09,193.83,197.0,199.76,203.4,206.46,208.53,210.94,213.11,215.48,217.9,220.52,222.92,225.26,228.86,231.61,233.97,236.48,238.85,240.65,242.86,245.1,247.33,250.14,253.6,256.81,259.41,262.23,265.07,267.97,270.7,273.93,276.93,279.8,282.19,284.75,288.11],
  "ashtottara-shiva": [0.3,2.4,4.73,6.65,8.5,10.88,13.25,15.61,17.83,20.44,22.67,24.93,27.69,30.35,32.72,35.35,37.63,39.84,41.86,43.74,46.03,48.32,50.66,52.58,54.8,57.04,60.19,62.55,64.78,67.15,69.42,71.49,73.63,75.89,78.29,80.49,82.62,84.75,86.98,89.16,91.83,94.72,96.82,98.98,101.2,103.72,106.35,108.75,111.78,113.93,116.29,118.47,120.71,122.9,125.36,128.13,130.57,132.81,135.18,137.43,139.48,141.66,143.79,146.17,148.19,150.56,153.17,155.54,157.81,159.61,162.11,164.47,166.89,169.13,171.5,173.86,176.69,179.13,181.24,183.48,185.57,188.16,190.4,192.88,195.25,197.93,200.36,202.52,204.78,206.76,209.33,211.5,213.51,215.61,217.68,219.94,221.76,224.34,226.59,228.95,230.92,233.34,235.66,238.2,240.18,242.83,244.87,246.9],
  "ashtottara-subrahmanya": [0.3,2.34,4.51,6.77,9.44,11.53,13.62,16.25,18.48,21.0,23.43,25.43,28.19,31.11,34.42,36.68,38.66,41.43,44.05,46.55,48.65,50.63,52.83,55.12,58.04,60.28,62.89,65.16,67.36,69.46,72.07,74.43,76.76,79.26,81.53,84.05,86.45,89.61,92.01,94.38,96.55,99.07,101.28,103.45,105.81,108.63,110.89,113.11,115.28,117.75,120.0,122.19,124.42,126.68,129.07,131.3,133.66,136.01,138.5,140.6,142.31,144.71,146.98,148.89,150.99,153.12,155.15,157.72,160.05,162.39,164.62,167.01,169.53,171.8,174.56,176.87,179.68,181.93,184.17,187.0,190.3,192.88,195.42,197.83,200.31,202.46,205.34,207.19,209.43,211.84,214.21,217.06,220.12,222.64,225.04,227.04,230.33,232.66,235.05,237.6,239.96,242.17,244.34,246.66,249.27,251.84,253.94,256.71],
  "ashtottara-surya": [0.3,2.4,4.5,7.16,9.59,12.31,14.47,16.7,19.38,21.58,24.21,26.24,28.48,30.71,32.75,34.86,36.9,39.74,41.72,43.62,46.05,48.21,50.23,52.4,54.58,57.0,59.26,61.62,63.93,66.07,68.89,71.66,74.61,76.71,78.81,80.67,85.09,87.55,89.72,92.52,95.54,98.17,102.0,104.61,108.1,110.39,112.9,115.04,117.24,118.99,121.71,123.95,127.03,129.73,132.38,134.87,136.81,138.61,141.73,143.97,146.18,148.15,150.33,152.68,154.57,156.9,158.77,161.26,163.62,166.25,168.05,170.78,174.45,178.58,180.85,183.08,185.42,188.53,190.47,192.76,194.89,196.93,199.88,202.16,204.14,205.96,208.36,210.17,212.93,215.22,217.59,220.46,222.94,225.52,227.55,229.29,231.67,233.58,236.04,238.93,241.72,244.78,247.02,248.99,250.9,254.08,257.03,259.45],
  "ashtottara-venkateswara": [0.3,2.87,5.16,7.24,10.01,12.29,14.66,16.95,19.11,21.2,23.96,26.06,28.18,30.79,33.19,35.43,37.52,39.61,41.71,44.23,46.46,48.69,50.92,53.4,56.35,58.6,60.87,63.01,65.44,68.35,70.78,72.89,75.08,77.65,79.68,81.67,83.84,86.01,88.3,90.51,92.63,95.09,97.58,100.1,102.34,104.58,107.04,109.81,112.15,114.67,117.16,119.84,122.07,124.44,126.94,129.26,131.6,133.83,136.2,138.53,141.63,144.55,147.59,149.98,152.37,154.63,156.84,159.15,161.64,164.38,169.73,172.69,176.0,178.24,180.67,183.24,185.59,188.25,190.23,192.72,195.11,197.88,199.74,202.24,204.67,207.56,210.12,212.24,214.53,216.94,219.85,222.22,224.47,227.44,231.93,234.5,237.41,239.83,242.38,244.6,246.9,249.81,251.95,253.92,256.68,259.06,261.88,264.37],
  "ashtottara-vishnu": [0.3,2.41,4.39,6.77,9.13,11.51,13.89,16.22,18.48,20.74,22.93,25.09,27.49,29.86,32.11,34.38,36.47,39.0,42.37,44.4,46.78,48.6,50.57,52.86,54.77,57.08,59.84,62.6,65.42,67.66,70.09,72.25,74.68,77.1,79.37,81.59,83.83,85.92,88.18,90.45,92.71,94.61,96.71,99.14,101.4,103.77,106.01,108.92,111.55,113.45,116.0,118.46,120.43,122.29,124.25,126.36,129.01,131.82,133.79,136.99,139.42,141.94,144.11,146.58,149.36,151.45,153.74,155.86,158.79,162.29,164.4,166.8,169.24,171.47,174.02,176.19,178.95,180.96,183.54,185.73,188.34,191.41,193.68,195.89,197.73,199.93,202.02,204.39,206.57,209.07,211.3,213.63,216.2,218.73,220.97,223.17,225.44,227.58,230.01,232.2,234.7,237.13,239.92,242.09,245.12,247.73,250.25,252.38],
  "dhanur-goda-ashtottaram": [0.3,3.09,5.26,8.36,10.37,13.04,15.1,17.31,19.97,23.32,25.3,28.07,30.54,33.65,36.42,38.53,41.27,43.36,45.84,48.34,51.23,54.07,56.06,58.16,60.38,63.29,65.58,68.53,71.41,73.57,76.64,81.66,84.79,88.39,93.48,96.69,99.76,102.13,104.79,107.83,110.45,113.03,115.2,118.14,121.02,124.15,127.22,129.41,132.45,136.03,138.59,141.59,144.6,149.17,152.24,155.11,159.29,162.1,166.81,170.33,172.49,174.74,180.02,185.11,188.68,191.84,194.5,197.01,199.52,204.64,207.16,210.88,213.76,216.73,219.81,222.81,227.67,232.56,234.89,237.05,239.25,241.74,246.74,249.65,253.02,257.49,262.38,267.03,269.47,271.39,274.26,277.47,280.67,283.67,287.59,292.01,297.84,302.75,307.86,312.71,317.5,321.73,326.4,331.22,335.5,340.13,342.81,344.97],
  "dhanur-krishna-ashtottaram": [0.3,2.67,5.32,7.74,10.01,13.01,15.12,17.93,20.87,23.5,25.32,30.51,33.28,35.51,38.62,41.41,44.58,47.65,50.64,53.52,56.42,59.11,61.65,63.78,66.68,69.45,72.98,74.93,77.44,80.46,82.75,85.52,88.11,90.14,92.86,95.77,98.66,101.43,104.61,107.24,109.41,112.14,114.43,116.75,119.18,121.48,123.77,126.06,128.83,131.95,134.19,136.56,138.54,140.77,143.05,145.34,147.43,149.97,152.53,154.74,157.57,160.35,163.23,166.78,169.6,171.61,173.97,178.06,180.41,182.63,184.93,187.3,190.34,193.34,196.31,198.93,201.53,204.48,206.6,209.02,211.65,213.45,216.31,218.42,221.87,224.24,227.01,229.97,233.04,235.81,239.19,242.3,244.86,247.17,250.25,254.82,257.2,259.75,262.77,265.14,267.38,270.16,276.27,278.75,280.92,283.2,285.57,288.18]
};
const nvId = () => (NVF.key || "").split(":")[0];
const nvSong = () => !!SONGS[nvId()];            // a song (Harivarasanam) shown line by line in the same full-screen view
const nvAudio = () => NV_AUDIO[nvId()] || timesOf(nvId())?.map(([t]) => t);
// Song lines in sung order (the song's times give one start per non-empty line), without the । ॥ marks.
const songLines = id => ((sec(id)?.b.find(([t]) => t === "stotra") || [])[1] || "").split("\n").map(x => x.replace(/\s*\|+(\s*\d+\s*\|+)?/g, "").trim()).filter(Boolean);
function songOpen(id) { const k = id + ":song"; NVPOS[k] = 0; if (NAU.src) NAU.currentTime = 0; nvOpen(k, songLines(id), songTitle(id)); nvVoice(true); }   // a song always opens from the start
const NAU = new Audio(); NAU.preload = "none";
NAU.addEventListener("timeupdate", () => {               // the name being sung becomes the current name; passed names are offered
  const ts = nvAudio(); if (!NVF.voice || !ts) return;
  let k = 0; while (k + 1 < ts.length && ts[k + 1] <= NAU.currentTime) k++;
  const i = NVPOS[NVF.key] || 0; if (k > i) nvStep(k - i);
});
NAU.addEventListener("ended", () => { if (NVF.voice) nvStep(NVF.list.length - (NVPOS[NVF.key] || 0)); });
NAU.addEventListener("error", () => { if (!NVF.voice) return; NAU.removeAttribute("src"); nvVoice(false); toast(L("ఆడియో అందలేదు - ఇంటర్నెట్ చూసి మళ్ళీ ప్రయత్నించండి", "Could not load the audio - check the internet and try again")); });
function nvVoice(on) {
  const ts = nvAudio(), id = (NVF.key || "").split(":")[0];
  NVF.voice = !!(on && ts && (NVPOS[NVF.key] || 0) < NVF.list.length);
  if (NVF.voice) {
    clearInterval(NVF.timer); NVF.auto = false; NVF.sloka = ""; if (SONG) stopSong();
    const pos = NVPOS[NVF.key] || 0, src = SONGS[id]?.src || `audio/nama/${id}.m4a`, ct = NAU.src.endsWith(src) ? NAU.currentTime : -1;
    const at = SONGS[id] && ct > 0 && ct < (ts[pos + 1] ?? Infinity) && (!pos || ct >= ts[pos]) ? ct   // a paused song resumes right where it stopped
      : SONGS[id] && !pos ? 0 : ts[pos];                                                                   // a song starts with its intro
    track(`audio/${pubId(id)}`);
    const go = () => { NAU.currentTime = at; NAU.play().catch(() => {}); };
    if (!NAU.src.endsWith(src)) { NAU.src = src; NAU.addEventListener("loadedmetadata", go, { once: true }); NAU.load(); } else go();
  } else NAU.pause();
  nvDraw();
}
// Ashtottaram read straight from another step (the "read" cards): same key as inside that section, so progress is shared.
const DAYASH = ["ashtottara-surya", "ashtottara-shiva", "ashtottara-anjaneya", "ashtottara-vishnu", "ashtottara-shirdisai", "ashtottara-lakshmi", "ashtottara-venkateswara"];
const WD_LONG = ["ఆదివారం", "సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం"], WD_LONG_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const wdLong = i => L(WD_LONG[i], WD_LONG_EN[i]);
const dayAsht = () => DAYASH[new Date().getDay()];
const nvBlock = id => { const r = sec(id); return r ? r.b.findIndex(([t, x]) => isNamavali(r.id, t, x)) : -1; };
const nvKey = id => id + ":" + nvBlock(id);
const nvSloka = id => { const r = sec(id), i = nvBlock(id); return i > 0 ? (r.b.slice(0, i).find(([t]) => t === "mantra") || [])[1] || "" : ""; };   // prayer said before the names
const nvList = id => { const i = nvBlock(id); return i < 0 ? [] : names(sec(id).b[i][1]).filter(x => x.n).map(x => x.n); };
function nvRead(id, ns) { const r = sec(id), list = nvList(id); if (r && list.length) nvOpen(nvKey(id), list, secTitle(r).title, ns ? "" : nvSloka(id)); }
function nvOpen(key, list, title, sloka) {
  if (!list) { const blk = [...document.querySelectorAll(".nv")].find(n => n.dataset.k === key); if (!blk) return; list = [...blk.querySelectorAll(".nv-list li:not(.nv-h) .nv-t")].map(x => x.textContent); }
  NVF.key = key; NVF.list = list;
  NVF.title = title || $(".sh1 h1,.step-hd h2,#reading-title h1")?.textContent || L("నామార్చన", "Namarchana");
  if ((NVPOS[key] || 0) >= NVF.list.length) NVPOS[key] = 0;
  NVF.sloka = NVPOS[key] ? "" : sloka || "";
  let o = $("#nvf"); if (!o) { o = document.createElement("div"); o.id = "nvf"; o.className = "nvf"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", L("నామార్చన", "Namarchana")); document.body.appendChild(o); }
  o.hidden = false; document.body.classList.add("nvf-on"); wake(true); nvDraw();
  requestAnimationFrame(() => o.classList.add("on"));
}
function nvDraw() {
  const o = $("#nvf"); if (!o || o.hidden) return;
  const n = NVF.list.length, i = NVPOS[NVF.key] || 0, pace = paceNow(), fin = i >= n, sg = nvSong(), W = (a, b) => sg ? b : a;
  o.innerHTML = `<div class="nvf-top"><button class="icbtn" data-a="nvclose" aria-label="${L("మూసివేయి", "Close")}">${I.close}</button><b>${esc(NVF.title)}</b>
      <span class="nvf-ring" style="--p:${i / n}"><span>${i}<small>/${n}</small></span></span></div>
    <div class="nvf-stage"${fin ? "" : ' data-a="nvtap"'}>${NVF.sloka && !fin
      ? `<div class="nvf-sl"><small>${L("ప్రార్థన", "Prayer")}</small><div class="verse mantra">${verseHtml(NVF.sloka)}</div></div><p class="nvf-hint">${L("ప్రార్థన చదివి, నామార్చన ప్రారంభించడానికి స్క్రీన్‌పై తాకండి", "Recite the prayer, then tap the screen to begin")}</p>`
      : fin
      ? `<div class="nvf-fin">${sg ? nvDiya(1) : LOTUS}<b>${W(L("నామార్చన సంపూర్ణం", "Namarchana complete"), L(`${NVF.title} సంపూర్ణం`, `${NVF.title} complete`))}</b><small>${W(L(`${n} నామాలు సమర్పించారు`, `${n} names offered`), L(`${n} పంక్తులు పాడారు`, `${n} lines sung`))}</small><button class="btn pri" data-a="nvclose">${L("సరే", "OK")}</button><button class="pill" data-a="nvagain">${L("మళ్ళీ మొదటి నుండి", "Start again")}</button></div>`
      : `<small class="nvf-no">${i + 1}</small><p class="nvf-name" aria-live="polite">${esc(NVF.list[i])}</p><p class="nvf-next">${i + 1 < n ? esc(NVF.list[i + 1]) : lastWord()}</p>
         ${sg ? nvDiya(i / n) : `<div class="nvf-heap" aria-hidden="true">${heap(i)}</div>`}<p class="nvf-hint">${NVF.voice ? W(L("వింటూ నామార్చన - ఆపడానికి ఎక్కడైనా తాకండి", "Listening - tap anywhere to pause"), L("వింటూ కలిసి పాడండి - ఆపడానికి ఎక్కడైనా తాకండి", "Sing along - tap anywhere to pause")) : NVF.auto ? L("స్వయంచాలకంగా సాగుతోంది - ఆపడానికి ఎక్కడైనా తాకండి", "Advancing on its own - tap anywhere to stop") : W(L("తదుపరి నామానికి స్క్రీన్‌పై ఎక్కడైనా తాకండి", "Tap anywhere on the screen for the next name"), L("ఆగింది - కొనసాగించడానికి ఎక్కడైనా తాకండి", "Paused - tap anywhere to continue"))}</p>`}</div>
    <div class="nvf-bar"><button class="pill" data-a="nvundo" ${i ? "" : "disabled"} aria-label="${L("వెనుకటి నామం", "Previous name")}">↶ ${L("వెనుకకు", "Back")}</button>
      ${nvAudio() ? `<button class="pill nvf-auto${NVF.voice ? " on" : ""}" data-a="nvvoice" ${fin ? "disabled" : ""}>${NVF.voice ? `${ii(I.pause)} ${L("ఆపు", "Pause")}` : `${I.speaker} ${L("వినండి", "Listen")}`}</button>` : ""}
      ${sg ? "" : `<button class="pill nvf-auto${NVF.auto ? " on" : ""}" data-a="nvauto" ${fin ? "disabled" : ""}>${NVF.auto ? `${ii(I.pause)} ${L("ఆపు", "Stop")}` : `${ii(I.play)} ${L("స్వయంచాలకం", "Auto")}`}</button>
      <span class="nvf-pace" role="group" aria-label="${L("స్వయంచాలక వేగం", "Auto speed")}"><button data-a="nvpace" data-d="-1" ${pace <= PACES[0] ? "disabled" : ""} aria-label="${L("వేగంగా", "Faster")}">${I.minus}</button><span class="nvf-pv" aria-live="polite"><b>${pace} ${L("సె", "sec")}</b><small>${L("ఒక్కో నామానికి", "per name")}</small></span><button data-a="nvpace" data-d="1" ${pace >= PACES.at(-1) ? "disabled" : ""} aria-label="${L("నెమ్మదిగా", "Slower")}">${ii(I.plus)}</button></span>`}</div>`;
  fitNames();
}
// Moving between names updates just the number, name, next name, ring and heap (no full redraw), with a soft cross-fade.
// Song mode: a lit deepam instead of the flower heap; its glow grows as the song goes on.
const nvDiya = p => `<div class="nvf-dp" style="--p:${p}" aria-hidden="true">${SP_DIYA.replace('class="sp-dp sp-ld"', 'class="nvf-diya"')}</div>`;
const lastWord = () => nvSong() ? L("చివరి పంక్తి", "Last line") : L("చివరి నామం", "Last name");
function nvShow(i, d) {
  const n = NVF.list.length, nm = $(".nvf-name"), nx = $(".nvf-next"), hp = $(".nvf-heap");
  if (!nm) return nvDraw();
  $(".nvf-no").textContent = i + 1;
  $(".nvf-ring").style.setProperty("--p", i / n); $(".nvf-ring>span").innerHTML = `${i}<small>/${n}</small>`;
  $('#nvf [data-a="nvundo"]').disabled = !i;
  nm.textContent = NVF.list[i]; nx.textContent = i + 1 < n ? NVF.list[i + 1] : lastWord(); fitNames();
  if (!RM) { nm.animate([{ opacity: 0, transform: `translateY(${d > 0 ? 10 : -10}px)` }, { opacity: 1, transform: "none" }], { duration: 300, easing: "cubic-bezier(.2,.8,.2,1)" });
    nx.animate([{ opacity: 0 }, { opacity: .7 }], { duration: 300 }); }
  const dp = $(".nvf-dp");
  if (dp) { dp.style.setProperty("--p", i / n); if (d > 0 && !RM) dp.animate([{ filter: "brightness(1.6) saturate(1.2)" }, { filter: "none" }], { duration: 900, easing: "ease-out" }); return; }
  if (d > 0 && i <= 80) hp.insertAdjacentHTML("beforeend", heap(i, i - 1));
  else if (d < 0) while (hp.children.length > Math.min(i, 80)) hp.lastElementChild.remove();
}
function nvStep(d) {
  const n = NVF.list.length, i = NVPOS[NVF.key] || 0, j = Math.max(0, Math.min(n, i + d));
  if (j === i) return;
  NVPOS[NVF.key] = j;
  if (d > 0) { buzz(12); const st = $(".nvf-stage"); if (st && !RM && !nvSong()) petals(st); }   // a song gets the deepam glow, not petals
  if (j >= n) { NVF.voice = false; NAU.pause(); nvAuto(false); ring(); }
  else if (NVF.voice && d < 0) NAU.currentTime = nvAudio()[j];
  if (j >= n || i >= n) nvDraw(); else nvShow(j, d);
}
function nvAuto(on) {
  clearInterval(NVF.timer); NVF.auto = !!on; if (on) { NVF.sloka = ""; NVF.voice = false; NAU.pause(); }
  if (on) NVF.timer = setInterval(() => nvStep(1), paceNow() * 1000);
  nvDraw();
}
function nvClose() {
  NVF.voice = false; NAU.pause(); nvAuto(false); const o = $("#nvf"); if (!o) return;
  o.classList.remove("on"); document.body.classList.remove("nvf-on");
  setTimeout(() => { o.hidden = true; }, 300);
  render({ keep: 1 });                               // list shows what was offered and the "కొనసాగించు" button
}

/* ================= Pooja order: pick a row up by its ⠿ grip and drop it (touch and mouse) ================= */
// The row lifts and follows the finger; the others slide aside to open the gap; on release it settles into the gap and the order is saved.
// Long press on the sanctum deity: change the deity.
let lpAt = 0;
document.addEventListener("pointerdown", e => {
  const sh = e.target.closest("#shrine"); if (!sh) return;
  const x = e.clientX, y = e.clientY, end = () => { clearTimeout(t); removeEventListener("pointermove", mv); };
  const mv = ev => { if (Math.hypot(ev.clientX - x, ev.clientY - y) > 10) end(); };
  const t = setTimeout(() => { end(); lpAt = Date.now(); navigator.vibrate?.(20); deityPick(); }, 550);
  addEventListener("pointermove", mv); addEventListener("pointerup", end, { once: true }); addEventListener("pointercancel", end, { once: true });
});
document.addEventListener("contextmenu", e => { if (e.target.closest("#shrine")) e.preventDefault(); });
document.addEventListener("pointerdown", e => {
  const g = e.target.closest("#pooja-order-list .grip"); if (!g) return;
  e.preventDefault();
  const row = g.closest(".row"), list = row.parentElement, rows = [...list.children], from = rows.indexOf(row);
  const box = rows.map(r => { const b = r.getBoundingClientRect(); return { top: b.top + scrollY, bot: b.bottom + scrollY }; });
  const mid = k => (box[k].top + box[k].bot) / 2, gap = (box[1] ? box[1].top - box[0].bot : 12), h = box[from].bot - box[from].top + gap;
  const y0 = e.clientY + scrollY; let to = from, dy = 0;
  row.classList.add("dragging"); list.classList.add("sorting"); g.setPointerCapture(e.pointerId); buzz(15);
  const place = () => {
    row.style.transform = `translateY(${dy}px) scale(1.03)`;
    const c = mid(from) + dy, t = rows.reduce((n, r, k) => n + (k !== from && (k < from ? c < mid(k) : c > mid(k)) ? (k < from ? -1 : 1) : 0), from);
    if (t === to) return; to = t; buzz(6);
    rows.forEach((r, k) => { if (r !== row) r.style.transform = k > from && k <= to ? `translateY(${-h}px)` : k < from && k >= to ? `translateY(${h}px)` : ""; });
  };
  const move = ev => { dy = ev.clientY + scrollY - y0; place(); };
  let auto = setInterval(() => { const y = y0 + dy - scrollY, v = y < 80 ? -8 : y > innerHeight - 80 ? 8 : 0; if (v) { scrollBy(0, v); dy += v; place(); } }, 16);   // scroll near the edges
  const up = () => {
    clearInterval(auto); g.removeEventListener("pointermove", move);
    const end = to > from ? box[to].bot - box[from].bot : to < from ? box[to].top - box[from].top : 0;
    row.style.transition = "transform .2s cubic-bezier(.2,.8,.2,1)"; row.style.transform = `translateY(${end}px)`;
    setTimeout(() => {
      const p = prof(R.p, 1), order = p.steps.slice(); order.splice(to, 0, order.splice(from, 1)[0]);
      if (to !== from) { p.steps = order; setProf(p); buzz(10); }
      render({ keep: 1 });
    }, 200);
  };
  g.addEventListener("pointermove", move); g.addEventListener("pointerup", up, { once: true }); g.addEventListener("pointercancel", up, { once: true });
});

/* ================= Install as an app (Android/desktop prompt, iPhone instructions) ================= */
let INSTALL_EVT = null;
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
// Anonymous usage counts (GoatCounter: no cookies, no IP kept, no user id). Only fixed paths go out, never anything the user typed,
// their names, gotra or location. Custom pooja / section ids ("c"/"x" + timestamp) are sent as "custom". Offline = not counted.
const pubId = id => /^[cx][0-9a-z]{8}$/.test(id) ? "custom" : id;
const track = p => { try { window.goatcounter && goatcounter.count && goatcounter.count({ path: p, title: p, event: true }); } catch (e) {} };
addEventListener("load", () => {     // async scripts finish before "load", so goatcounter is ready here
  track(`open/${isStandalone() ? "app" : "web"}-${/android/i.test(navigator.userAgent) ? "android" : isIOS() ? "ios" : "desktop"}`);
  (window.EARLY_ERRS || []).forEach(e => crash(...e));   // crashes while the app was still loading (index.html catches them)
  track(`version/${RELEASE.v}`);
  track(`lang/${S.lang}`);
  track(`theme/${S.theme}`);
});
const ERRS = new Set();             // crashes: message + file:line only, once per message per visit
const crash = (m, f, l) => { m = `${String(m || "error").slice(0, 80)} @ ${(f || "").split("/").pop()}:${l || 0}`; if (!ERRS.has(m) && ERRS.size < 5) { ERRS.add(m); track("error/" + m); } };
addEventListener("error", e => crash(e.message, e.filename, e.lineno));
addEventListener("unhandledrejection", e => crash(e.reason && (e.reason.message || e.reason), "promise", 0));
/* ================= Reminders (push) ================= */
// Daily pooja reminder + festival alerts, sent by our small Cloudflare worker (archana-push folder, next to this repo).
// The phone sends only: its push address, the reminder time (as UTC minute), and the alert texts it wrote itself.
// Festival dates are worked out here from the panchangam, so no location, name or gotra ever leaves the phone.
const PUSH_URL = "https://archana-push.archana-push.workers.dev";   // empty = the Reminders section stays hidden
const PUSH_KEY = "BNQW0_w4gg6-ArNQzRoFawzMyz45uUMX8MD3J4xPJoPxx5IpcO4YDTWW4vVpWu0EMzpCs4DiTQbIO4HeQanflu0";
let remT = 0;
const pushOK = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
// Reminders in Settings: one card per reminder. The daily card holds its own time choice (quick times + any time),
// the festival card shows the next alert it will send, so it is clear which time belongs to which reminder.
const REM_MAX = 5;
let REM_PICK = -1;   // which reminder's "Other time" picker is open (not saved)
// Phones and tablets: "Other time" opens the phone's own time picker (clock / wheel). Desktop: the in-app picker below,
// because desktop browsers show a small dropdown there that can't be styled.
const TOUCH = matchMedia("(pointer: coarse)").matches;
// In-app time picker: hour 1-12, minutes in 5s, AM/PM. Native time pickers can't be styled and sit oddly on desktop.
function remPicker(d, i) {
  const [h, m] = d.split(":").map(Number), h12 = h % 12 || 12, pm = h >= 12;
  const b = (a, v, on, t, lab = "") => `<button data-a="${a}" data-i="${i}" data-v="${v}" aria-pressed="${on}"${lab && ` aria-label="${lab}"`}>${t}</button>`;
  return `<div class="rem-pick">
    <span>${L("గంట", "Hour")}</span><div class="rp-h">${Array.from({ length: 12 }, (_, j) => b("remh", j + 1, h12 === j + 1, j + 1)).join("")}</div>
    <span>${L("నిమిషాలు", "Minutes")}</span><div class="rp-m">${Array.from({ length: 12 }, (_, j) => j * 5).map(x => b("remm", x, m === x, ":" + String(x).padStart(2, "0"))).join("")}</div>
    <div class="rp-ap">${b("remap", 0, !pm, "AM", L("ఉదయం", "AM"))}${b("remap", 1, pm, "PM", L("మధ్యాహ్నం తర్వాత", "PM"))}</div>
    <button class="btn pri block" data-a="remother" data-i="${i}">${L("సరే", "Done")} · ${remTime(d)}</button></div>`;
}
// Redraw only the Reminders section: redrawing the whole sheet would scroll it back to the top on every tap.
function remDraw() { const e = $("#remsec"); if (e) e.outerHTML = remSection(); }
// set one reminder's time from the picker parts; the server is updated once the taps settle
function remPut(i, h, m) { S.rem.daily[i].t = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`; save(); remDraw(); clearTimeout(remT); remT = setTimeout(remSave, 1500); }
const remTime = v => { const [h, m] = v.split(":").map(Number), t = `${h % 12 || 12}:${String(m).padStart(2, "0")}`;
  return L(`${h === 0 ? "అర్ధరాత్రి" : h < 4 ? "రాత్రి" : h < 12 ? "ఉదయం" : h < 16 ? "మధ్యాహ్నం" : h < 19 ? "సాయంత్రం" : "రాత్రి"} ${t}`, `${t} ${h < 12 ? "AM" : "PM"}`); };   // 00:xx is midnight, never "morning"
// "Next: today 12:10 PM" / "tomorrow": makes a wrong AM / PM obvious right away
const remNextAt = v => { const [h, m] = v.split(":").map(Number), n = new Date(), today = h * 60 + m > n.getHours() * 60 + n.getMinutes();
  return `${L("తదుపరి", "Next")}: ${today ? L("ఈరోజు", "today") : L("రేపు", "tomorrow")}, ${remTime(v)}`; };
// A change to a reminder's time or pooja: send it now and say so if it didn't reach the server (it used to fail silently).
async function remSave() {
  if (!PUSH_URL || !pushOK()) return;
  if (!await remSync().catch(() => false)) toast(L("రిమైండర్ మార్పు సేవ్ కాలేదు - ఇంటర్నెట్ చూసి మళ్ళీ ప్రయత్నించండి", "The reminder change was not saved - check the internet and try again"), 4200);
}
// What a daily reminder is for: "p:<pooja id>" or "s:<section id>" (an ashtottaram or stotram). A tap on the notification opens it.
const REM_GROUPS = ["ashtottara", "stotra-parayanam"];
const remDefault = () => "p:" + (S.pinned.find(id => prof(id, 1)) || profiles(1)[0].id);
// [name shown in the app, notification title, notification body]. Names the user typed (own poojas / sections) stay on the phone.
function remWhat(k) {
  const [t, id] = [k.slice(0, 1), k.slice(2)], p = t === "p" && prof(id, 1), s = t === "s" && sec(id);
  if (p) { const n = pName(p); return [n, L("పూజ సమయం", "Time for pooja"), p.custom ? L("అర్చన తెరిచి మీ పూజ ప్రారంభించండి", "Open Archana and begin your pooja") : L(`${n} · తాకి ప్రారంభించండి`, `${n} · tap to begin`)]; }
  if (s) { const n = secTitle(s).title; return [n, L("స్తోత్ర సమయం", "Time for stotram"), s.custom ? L("అర్చన తెరిచి పఠనం ప్రారంభించండి", "Open Archana and begin reading") : L(`${n} · తాకి చదవండి`, `${n} · tap to read`)]; }
  return ["", L("పూజ సమయం", "Time for pooja"), L("అర్చన తెరిచి ఈరోజు పూజ ప్రారంభించండి", "Open Archana and begin today's pooja")];
}
// The picture an Android notification shows: the deity of that pooja / stotram (images/n/: wide crops made for notifications),
// the lamp otherwise. A user's own uploaded picture stays on the phone.
function remImg(k) {
  const id = String(k).slice(2), p = k.startsWith("p:") && prof(id, 1), s = k.startsWith("s:") && sec(id);
  const g = godOf(p ? lookOf(p)[0] : s ? artFor(s.id) : "");
  return g && g !== "own" && GODS[g] ? `images/n/${g}.jpg` : "images/n/deepam.jpg";
}
// A tap on a reminder: open that pooja / stotram page (from sw.js, or the #go= link when the app was closed).
function openGo(k) {
  const id = String(k).slice(2);
  if (k.startsWith("p:") && prof(id, 1)) go({ v: "prof", p: id });
  else if (k.startsWith("s:") && sec(id)) go({ v: "sec", id });
}
function remNext() {
  const a = remAlerts(1)[0]; if (!a) return "";
  const d = new Intl.DateTimeFormat(L("te-IN", "en-IN"), { weekday: "short", day: "numeric", month: "short" }).format(a[0]);
  return `${I.bell}<span>${L("తదుపరి", "Next")}: <b>${esc(a[3])}</b><br><small>${L(`రిమైండర్ ${d}, సాయంత్రం 6 గంటలకు`, `Reminder on ${d}, 6 PM`)}</small></span>`;
}
// One card per daily reminder: what it is for (pooja or stotram), its time, and a remove button.
function remCard(r, i, off) {
  const d = r.t, opt = (k, n) => `<option value="${k}"${k === r.k ? " selected" : ""}>${esc(n)}</option>`;
  const opts = `<optgroup label="${L("పూజలు", "Poojas")}">${profiles(1).map(p => opt("p:" + p.id, pName(p))).join("")}</optgroup>`
    + REM_GROUPS.map(g => `<optgroup label="${esc(grpT(g))}">${GROUP[g].subs.map(b => sec(b.id)).filter(Boolean).map(s => opt("s:" + s.id, secTitle(s).title)).join("")}</optgroup>`).join("");
  return `<div class="remc on">
    <div class="rem-h"><label class="rem-k"><small>${L("దేనికి గుర్తుచేయాలి?", "Remind me about")}</small><select class="remk" data-i="${i}"${off ? " disabled" : ""}>${remWhat(r.k)[0] ? "" : opt(r.k, L("ఏదైనా పూజ", "Any pooja"))}${opts}</select></label>
      <button class="icbtn" data-a="remdel" data-i="${i}" aria-label="${L("ఈ రిమైండర్ తొలగించు", "Remove this reminder")}">${I.close}</button></div>
    ${off ? "" : `<div class="rem-x"><span>${L("ఏ సమయానికి?", "At what time?")}</span>
      <div class="rem-time">${TOUCH ? `<label class="rem-tbtn"><b>${remTime(d)}</b>${I.edit}<input type="time" class="remt" data-i="${i}" value="${d}" aria-label="${L("సమయం మార్చండి", "Change the time")}"></label>`
        : `<button class="rem-tbtn" data-a="remother" data-i="${i}" aria-expanded="${REM_PICK === i}"><b>${remTime(d)}</b>${I.edit}</button>`}
        <small class="rem-at">${remNextAt(d)}</small></div>
      ${REM_PICK === i ? remPicker(d, i) : ""}</div>`}
  </div>`;
}
function remSection() {
  const ios = isIOS() && !isStandalone(), off = !pushOK() || ios || Notification.permission === "denied";
  const note = ios ? L("ఐఫోన్‌లో: ముందుగా అర్చనను హోమ్ స్క్రీన్‌కు జోడించండి (షేర్ → Add to Home Screen), అక్కడి నుండి తెరవండి.", "On iPhone: first add Archana to the Home Screen (Share → Add to Home Screen) and open it from there.")
    : !pushOK() ? L("ఈ బ్రౌజర్‌లో రిమైండర్లు పని చేయవు.", "Reminders do not work in this browser.")
    : Notification.permission === "denied" ? L("ఫోన్ అమరికలలో అర్చనకు నోటిఫికేషన్లు ఆపివేయబడ్డాయి. అక్కడ అనుమతించండి.", "Notifications for Archana are blocked in your phone settings. Allow them there.") : "";
  const tg = (a, on, b, sm) => `<button class="tgl" data-a="${a}" role="switch" aria-checked="${on}"${off ? " disabled" : ""}><span class="tgl-t"><b>${b}</b><small>${sm}</small></span><span class="tgl-s" aria-hidden="true"><i></i></span></button>`;
  const ds = S.rem.daily;
  return `<section class="sg" id="remsec"><div class="sg-b">
  ${note ? `<p class="hint">${note}</p>` : ""}
  ${ds.map((r, i) => remCard(r, i, off)).join("")}
  ${ds.length < REM_MAX && !off ? `<button class="rem-add" data-a="remadd">${I.plus}<span><b>${ds.length ? L("మరో రిమైండర్ జోడించు", "Add another reminder") : L("రోజువారీ పూజ రిమైండర్", "Daily pooja reminder")}</b><small>${ds.length ? L("ఉదాహరణకు సాయంత్రం పూజ లేదా స్తోత్రం", "For example an evening pooja or stotram") : L("పూజ లేదా స్తోత్రం, మీరు కోరిన సమయానికి", "A pooja or stotram, at the time you choose")}</small></span></button>` : ""}
  <div class="remc${S.rem.fest ? " on" : ""}">
    ${tg("remfest", S.rem.fest, L("పండుగ రోజులు", "Festival days"), L("పండుగలు, ఏకాదశి, పౌర్ణమి · ముందు రోజు సాయంత్రం 6 గంటలకు", "Festivals, Ekadashi, Pournami · 6 PM the day before"))}
    ${S.rem.fest && !off ? `<div class="rem-x rem-next">${remNext()}</div>` : ""}
  </div>
  <p class="hint">${L("మీ పేరు, గోత్రం, ప్రాంతం ఎక్కడికీ పంపబడవు. పండుగ తేదీలు మీ ఫోన్‌లోనే లెక్కిస్తాం.", "Your name, gotram and location are never sent. Festival dates are worked out on your phone.")}</p>
  </div></section>`;
}
// Festival alerts for the next 45 days: the evening before (18:00 local), skipping the small monthly ones.
function remAlerts(max = 60) {
  const out = [], now = Date.now();
  for (let off = 1; off <= 45 && out.length < max; off++) {
    const p = panchDay(off), f = p && p.fest.filter(x => !/ప్రదోషం|సంకష్టహర|మాస శివరాత్రి|కార్తీక సోమవారం|సంక్రమణం$/.test(x));
    if (!f || !f.length) continue;
    const at = new Date(p.date); at.setDate(at.getDate() - 1); at.setHours(18, 0, 0, 0);
    if (+at > now) out.push([+at, L(`రేపు ${f.join(" · ")}`, `Tomorrow: ${f.map(pv).join(" · ")}`).slice(0, 120), L("అర్చనలో పూజా విధానం సిద్ధంగా ఉంది", "Your pooja guide is ready in Archana"), L(f.join(" · "), f.map(pv).join(" · "))]);
  }
  return out;
}
const remPost = (path, body) => fetch(PUSH_URL + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
// Save the current reminder choice on the server (or forget this phone when both are off). Returns true when it worked.
async function remSync(hello) {
  const on = S.rem.daily.length || S.rem.fest;
  if (on && Notification.permission !== "granted" && await Notification.requestPermission() !== "granted") return false;   // first: iOS needs the tap
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!on) { if (sub) { await remPost("/unsub", { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); } return true; }
  sub = sub || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: PUSH_KEY });
  const utc = t => { const [h, m] = t.split(":").map(Number); return ((Math.round((h * 60 + m + new Date().getTimezoneOffset()) / 5) * 5) % 1440 + 1440) % 1440; };
  const dailies = S.rem.daily.map(r => [utc(r.t), ...remWhat(r.k).slice(1), remWhat(r.k)[0] ? r.k : null, remImg(r.k)]);
  const r = await remPost("/sub", { sub: sub.toJSON(), lang: S.lang, dailies, alerts: S.rem.fest ? remAlerts().map(a => [...a.slice(0, 3), "images/n/deepam.jpg"]) : [],
    hello: hello && [L("అర్చన రిమైండర్లు ఆన్ అయ్యాయి", "Archana reminders are on"), L("సమయానికి మీకు గుర్తుచేస్తాం", "We will remind you on time")] });
  if (r.ok) { S.remSync = dkey(); save(); }
  return r.ok;
}
// Add / remove a reminder or switch festival alerts: saved on the server first time, put back if that fails.
async function remSet(fn, hello) {
  const was = structuredClone(S.rem); fn(S.rem); REM_PICK = -1; save(); remDraw();
  const ok = await remSync(!!hello).catch(() => false);
  if (!ok) { S.rem = was; save(); remDraw(); toast(L("రిమైండర్ ఆన్ చేయలేకపోయాం - ఇంటర్నెట్, నోటిఫికేషన్ అనుమతి చూడండి", "Could not set the reminder - check the internet and notification permission"), 4200); }
  else track(`remind/daily-${S.rem.daily.length}${S.rem.fest ? "-fest" : ""}`);
  return ok;
}
// Pooja complete: offer a daily reminder for this pooja at the time it was begun (rounded to 5 min). Shown at most twice in all,
// never once the user says "not now", already has a reminder for this pooja, or the phone can't get reminders.
function remOffer(pid, at) {
  if (!PUSH_URL || !pushOK() || (isIOS() && !isStandalone()) || Notification.permission === "denied" || (S.remAsk || 0) >= 2
    || S.rem.daily.length >= REM_MAX || S.rem.daily.some(r => r.k === "p:" + pid) || !prof(pid, 1)) return "";
  S.remAsk = (S.remAsk || 0) + 1;
  const d = new Date(at), t = Math.round((d.getHours() * 60 + d.getMinutes()) / 5) * 5 % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}
const remAskCard = t => `<div class="remask" id="remask">${I.bell}<span><b>${L(`రోజూ ${remTime(t)}కి గుర్తుచేయాలా?`, `Remind you every day at ${remTime(t)}?`)}</b><small>${L("ఈ పూజకు · రిమైండర్ తాకితే నేరుగా ఇక్కడికే", "For this pooja · the reminder opens it directly")}</small></span>
  <div class="remask-b"><button class="btn pri" data-a="remask">${L("గుర్తుచేయండి", "Remind me")}</button><button class="btn" data-a="remaskno">${L("ఇప్పుడు వద్దు", "Not now")}</button></div></div>`;
async function remAsk() {
  const t = R.rt, k = "p:" + R.p;
  if (!await remSet(r => r.daily.push({ t, k }), 1)) return;   // remSet already said what went wrong
  R = { ...R, rt: "" }; history.replaceState(R, "");
  $("#remask").outerHTML = `<p class="remask-ok">${I.check} ${L(`రోజూ ${remTime(t)}కి గుర్తుచేస్తాం · అమరికలు › రిమైండర్లులో మార్చుకోవచ్చు`, `Reminder set for ${remTime(t)} every day · change it in Settings › Reminders`)}</p>`;
}
// Once a day (and after a language or time change): refresh the festival list, time zone and message language.
function remRefresh(force) {
  if (!PUSH_URL || !pushOK() || !(S.rem.daily.length || S.rem.fest) || Notification.permission !== "granted" || (!force && S.remSync === dkey())) return;
  remSync().catch(() => {});
}
addEventListener("load", () => setTimeout(remRefresh, 4000));
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const canInstall = () => !isStandalone() && /^https?:$/.test(location.protocol) && (INSTALL_EVT || isIOS());
addEventListener("beforeinstallprompt", e => { e.preventDefault(); INSTALL_EVT = e; if (R.v === "home") render({ keep: 1 }); });
addEventListener("appinstalled", () => { INSTALL_EVT = null; toast(L("అర్చన మీ ఫోన్‌లో చేరింది - హోమ్ స్క్రీన్ నుండి తెరవండి", "Archana is on your phone - open it from the home screen"), 4000); if (R.v === "home") render({ keep: 1 }); });
function installCard() {
  // "later" hides the card for 2 weeks only. No permanent flag on install: the browser stops offering install while the app is
  // installed, and offers it again after an uninstall — so the card follows the real state.
  if (!canInstall() || Date.now() - (+S.installHide || 0) < 14 * 864e5) return "";
  return `<div class="inst" id="install-app"><span class="inst-logo" aria-hidden="true"></span><div class="inst-t"><b>${L("అర్చనను యాప్‌గా జోడించండి", "Add Archana as an app")}</b><small>${L("ఇంటర్నెట్ లేకున్నా పనిచేస్తుంది", "Works even without the internet")}</small></div>
    <button class="btn pri" data-a="install">${L("జోడించు", "Add")}</button><button class="icbtn inst-x" data-a="installhide" aria-label="${L("ఇప్పుడు వద్దు", "Not now")}">${I.close}</button></div>`;
}
async function installApp() {
  if (INSTALL_EVT) { INSTALL_EVT.prompt(); const c = await INSTALL_EVT.userChoice.catch(() => ({})); INSTALL_EVT = null; if (c.outcome !== "accepted") toast(L("ఎప్పుడైనా అమరికల నుండి జోడించవచ్చు", "You can add it from Settings any time")); render({ keep: 1 }); return; }
  // iPhone / iPad: Safari has no install button for websites — show the two steps
  sheet(L("హోమ్ స్క్రీన్‌కు జోడించండి", "Add to Home Screen"), S.lang === "en" ? `<ol class="ios-steps">
    <li>In <b>Safari</b>, tap the <span class="ios-ic">${I.share}</span> <b>Share</b> button at the bottom</li>
    <li>Choose <b>"Add to Home Screen"</b> (<span class="ios-ic">＋</span>) in the list</li>
    <li>Tap <b>"Add"</b> at the top right - the Archana icon appears on your home screen</li></ol>
    <p class="hint">If this is open in Chrome or another browser, first open this link in Safari.</p>` : `<ol class="ios-steps">
    <li><b>Safari</b>లో క్రింద ఉన్న <span class="ios-ic">${I.share}</span> <b>షేర్</b> బటన్ నొక్కండి</li>
    <li>జాబితాలో <b>"Add to Home Screen"</b> (<span class="ios-ic">＋</span>) ఎంచుకోండి</li>
    <li>కుడి పైన <b>"Add"</b> నొక్కండి - అర్చన ఐకాన్ మీ హోమ్ స్క్రీన్‌పై వస్తుంది</li></ol>
    <p class="hint">Chrome లేదా ఇతర బ్రౌజర్‌లో తెరిచి ఉంటే, ముందు ఈ లింక్‌ను Safariలో తెరవండి.</p>`);
}

/* ================= App updates (web & installed app) ================= */
// What users see after an update. Change `v` and `note` together with VERSION in sw.js whenever you publish.
// Built-in section ids that were renamed in a release: { oldId: newId }. Users' edits, pins and pooja orders follow automatically.
const RENAMED = {};
const UPD = { worker: null, reg: null, later: false, asked: false };
// Contact for suggestions / feature requests (footer + settings). The mail opens pre-filled with the app version and device.
const CONTACT = "archanateluguapp@gmail.com";
const contactMail = () => `mailto:${CONTACT}?subject=${encodeURIComponent(L("అర్చన - సూచన / కొత్త ఫీచర్", "Archana - suggestion / new feature"))}&body=${encodeURIComponent(L(`నమస్కారం,\n\n(మీ సూచన / కావలసిన మార్పు ఇక్కడ రాయండి)\n\n\n-\nవెర్షన్: ${RELEASE.v} · ${isStandalone() ? "యాప్" : "వెబ్"}`, `Namaskaram,\n\n(write your suggestion / the change you need here)\n\n\n-\nVersion: ${RELEASE.v} · ${isStandalone() ? "app" : "web"}`))}`;
const updBusy = () => R.v === "rit" || R.v === "edit" || (SONG && !AU.paused) || $("#sheet").open || $("#ask").open;
function offerUpdate(w) {                         // show the banner when a new version is ready and the user isn't mid-pooja / mid-song
  if (w) UPD.worker = w;
  // the user already tapped "Update now" a moment ago and an even newer release finished downloading after the switch: continue, don't ask again
  const go = (sessionStorage.getItem("updGo") || "0:0").split(":").map(Number);   // [time of the tap, switches since]
  if (UPD.worker && !updBusy() && Date.now() - go[0] < 3e5 && go[1] < 3) return applyUpdate(go);
  if (!UPD.worker || UPD.later || updBusy()) return;
  const b = $("#upd"); if (!b.hidden) return;
  b.hidden = false; requestAnimationFrame(() => b.classList.add("on"));
  // what's new: the waiting version's js/version.js is already in its offline cache; show its optional te / en message instead of the generic line
  caches.keys().then(ks => { const k = ks.find(k => k.startsWith("archana-") && k !== "archana-" + RELEASE.v); return k && caches.open(k).then(c => c.match("./js/version.js")); })
    .then(r => r && r.text()).then(t => { const m = t && new RegExp(`\\b${L("te", "en")}:\\s*"([^"]+)"`).exec(t); if (m) $("#upd .upd-t small").textContent = m[1]; }).catch(() => {});
}
// Labels baked into index.html (update banner, dialogs, player): set for the chosen language.
function staticLabels() {
  document.title = L("అర్చన - వైదిక పూజా మార్గదర్శి", "Archana - Vaidika Pooja Margadarshi");
  $("#sheet").setAttribute("aria-label", L("వివరాలు", "Details")); $("#ask").setAttribute("aria-label", L("నిర్ధారణ", "Confirm"));
  $("#mp").setAttribute("aria-label", L("పాట ప్లేయర్", "Song player"));
  $("#upd .upd-t b").textContent = L("అర్చన కొత్త వెర్షన్ సిద్ధంగా ఉంది", "A new version of Archana is ready");
  $("#upd .upd-t small").textContent = L("మీ మార్పులు, పూజలు అన్నీ భద్రంగా ఉంటాయి", "Your changes and poojas all stay safe");
  $("#upd [data-a=updlater]").textContent = L("తరువాత", "Later"); $("#upd [data-a=updnow]").textContent = L("ఇప్పుడే నవీకరించు", "Update now");
}
function hideUpdate() { const b = $("#upd"); b.classList.remove("on"); setTimeout(() => { b.hidden = true; }, 350); }
// One tap = the newest release. A banner offered hours ago may hold an older download (v48 while v49 is already out):
// fetch sw.js again first, let any newer download finish, then switch to whatever is waiting now.
async function applyUpdate(cont) {
  if (!UPD.worker) return;
  UPD.asked = true; save();                       // user data lives in localStorage and is never touched by an update
  // for 5 minutes (at most 3 switches), a newer download that finishes after this one is applied without asking again
  try { sessionStorage.setItem("updGo", Array.isArray(cont) ? `${cont[0]}:${cont[1] + 1}` : `${Date.now()}:1`); } catch (e) {}
  $("#upd").classList.add("busy");
  const reg = UPD.reg, wait = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
  if (reg && navigator.onLine) {
    await wait(reg.update().catch(() => {}), 8000);
    const w = reg.installing;
    if (w) await wait(new Promise(r => w.addEventListener("statechange", () => w.state !== "installing" && r())), 20000);
  }
  (reg && reg.waiting || UPD.worker).postMessage("SKIP_WAITING");
  setTimeout(() => location.reload(), 4000);      // fallback if the switch event never arrives
}
function registerSW() {
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(reg => {
    UPD.reg = reg;
    const track = w => w && w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) offerUpdate(w); });
    if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
    track(reg.installing);                                    // a download already under way (it survives the reload after an update)
    reg.addEventListener("updatefound", () => track(reg.installing));
    const check = () => { if (navigator.onLine) reg.update().catch(() => {}); };
    document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });   // app brought back to the foreground
    setInterval(check, 36e5);                                                                    // and every hour while open
  }).catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (UPD.asked) location.reload(); });
}
function migrate() {                              // keep users' saved data valid across releases
  if (typeof S.rem.daily === "string") { S.rem.daily = [{ t: S.rem.daily, k: remDefault() }]; S.remSync = ""; save(); }
  if (!(S.seen || []).includes("remask-again")) {   // one-time: .06/.07 lost daily reminders on restart, so offer the pooja-complete reminder again
    if (!S.rem.daily.length) S.remAsk = 0;
    S.seen = [...(S.seen || []), "remask-again"]; save();
  }   // one reminder → list of reminders, re-sent to the server
  const dm = S.prof.dhanurmasa;                    // one-time: రామానుజ అష్టోత్తరం after గోదా అష్టోత్తరం in a customised Dhanurmasa pooja too
  if (dm && !(S.seen || []).includes("dhanur-ramanuja")) {
    if (!dm.steps.includes("ashtottara-ramanuja")) { const k = dm.steps.indexOf("dhanur-goda-ashtottaram"); dm.steps.splice(k < 0 ? dm.steps.length : k + 1, 0, "ashtottara-ramanuja"); }
    S.seen = [...(S.seen || []), "dhanur-ramanuja"]; save();
  }
  const ay = S.prof.ayyappa;                       // one-time: new అష్టోత్తర పఠనం step goes into a customised Ayyappa pooja too
  if (ay && !(S.seen || []).includes("ashtottara-pathanam")) {
    if (!ay.steps.includes("ashtottara-pathanam")) { const k = ay.steps.indexOf("ayyappa-dhyanam"); ay.steps.splice(k < 0 ? ay.steps.length : k, 0, "ashtottara-pathanam"); }
    S.seen = [...(S.seen || []), "ashtottara-pathanam"]; save();
  }
  if (ay && !(S.seen || []).includes("ayyappa-namavali-cut")) {  // one-time: shodasha namavali & anga pooja no longer part of the Ayyappa pooja
    ay.steps = ay.steps.filter(x => x !== "ayyappa-shodasha-namavali");
    S.seen = [...(S.seen || []), "ayyappa-namavali-cut"]; save();
  }
  if (ay && !(S.seen || []).includes("ayyappa-anga-back") && !ay.steps.includes("ayyappa-anga-pooja")) {  // one-time: అంగ పూజ restored after పుష్పం
    const k = ay.steps.indexOf("ayyappa-pushpam"); ay.steps.splice(k < 0 ? ay.steps.length : k + 1, 0, "ayyappa-anga-pooja");
    S.seen = [...(S.seen || []), "ayyappa-anga-back"]; save();
  }
  if (ay && !(S.seen || []).includes("pancharatnam-merged")) {   // one-time: Pancharatnam now lives inside the మంత్రపుష్పం step
    ay.steps = ay.steps.filter(x => x !== "ayyappa-pancharatnam");
    S.seen = [...(S.seen || []), "pancharatnam-merged"]; save();
  }
  if (ay && !(S.seen || []).includes("ganapati-merged")) {       // one-time: Ganapati & Kumaraswamy now live inside the అష్టోత్తర పఠనం step
    if (ay.steps.includes("ashtottara-pathanam")) ay.steps = ay.steps.filter(x => x !== "ganapati-kumara-pooja");
    S.seen = [...(S.seen || []), "ganapati-merged"]; save();
  }
  if (ay && !(S.seen || []).includes("kalasha-ayyappa")) {       // one-time: Ayyappa pooja has its own కలశారాధన (ends with the Ganapati pooja sankalpam)
    ay.steps = ay.steps.map(x => x === "kalasha-pooja" ? "kalasha-pooja-ayyappa" : x);
    S.seen = [...(S.seen || []), "kalasha-ayyappa"]; save();
  }
  if (ay && !(S.seen || []).includes("saranalu-split")) {        // one-time: శరణాలు now a step of their own, right after శరణుఘోష
    const k = ay.steps.indexOf("ayyappa-saranu-ghosha"); if (k >= 0 && !ay.steps.includes("ayyappa-saranalu")) ay.steps.splice(k + 1, 0, "ayyappa-saranalu");
    S.seen = [...(S.seen || []), "saranalu-split"]; save();
  }
  if (ay && !(S.seen || []).includes("prarthana-ayyappa")) {     // one-time: Ayyappa pooja has its own ప్రార్థన (adds the Sri Rama sloka)
    ay.steps = ay.steps.map(x => x === "prarthana-guru" ? "prarthana-guru-ayyappa" : x);
    S.seen = [...(S.seen || []), "prarthana-ayyappa"]; save();
  }
  const ren = id => RENAMED[id] || id;
  if (!Object.keys(RENAMED).length) return;
  for (const k of Object.keys(S.sec)) if (RENAMED[k] && !S.sec[RENAMED[k]]) { S.sec[RENAMED[k]] = S.sec[k]; delete S.sec[k]; }
  for (const k in S.prof) S.prof[k].steps = S.prof[k].steps.map(ren);
  S.recent = S.recent.map(ren); save();
}
function showWhatsNew() {
  const first = !HAD_DATA; if (S.rel === RELEASE.v) return;
  S.rel = RELEASE.v; save();
  if (!first) setTimeout(() => toast(L("✓ అర్చన నవీకరించబడింది", "✓ Archana updated"), 3600), 900);
}
migrate();

/* ================= Boot ================= */
applyPrefs();
// A browser refresh keeps history.state: reopen the same page (pooja step, section, …) instead of jumping home.
{ const st = history.state; if (st && V[st.v]) { R = { ...st }; delete R.sheet; delete R.pg; if (R.v !== "home") depth = 1; } }
history.replaceState(R, "");
render();
// opened from a reminder while the app was closed: ./#go=p:<pooja> → straight to that page (Back returns home)
if (location.hash.startsWith("#go=")) { const k = decodeURIComponent(location.hash.slice(4)); history.replaceState(R, "", location.pathname + location.search); openGo(k); }
if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e => e.data && e.data.go && openGo(e.data.go));   // tapped while the app was open
// header turns into a frosted bar once the page scrolls
DARKQ.addEventListener("change", () => { if (S.appear === "auto") applyPrefs(); });
addEventListener("scroll", () => $(".topbar")?.classList.toggle("scrolled", scrollY > 8 && !$("#guide")), { passive: true });   // not while the tour scrolls the page
// Offline install support (works when served over https or localhost; opening the file directly still works, just without install).
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) addEventListener("load", registerSW);
showWhatsNew();
// First visit: ask once for location. Later visits: refresh quietly only if permission is already granted (e.g. travelling).
if (!S.toured && !HAD_DATA) setTimeout(tourOpen, 300);
else {
  splash(1200);
  if (!S.deityAsked) setTimeout(deityPick, 1500);
  if (!S.locAsked) setTimeout(() => askLoc(true), 1900);
  else if (S.loc && navigator.permissions) navigator.permissions.query({ name: "geolocation" }).then(q => { if (q.state === "granted") askLoc(true); else if (q.state === "denied") { S.loc = null; save(); render({ keep: 1 }); } }).catch(() => {});
}
