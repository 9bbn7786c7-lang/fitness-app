/* Fit Journey: taal (nl/en).
   De app wordt in het Nederlands opgebouwd; in het Engels vertaalt deze module de zichtbare tekst
   (tekstknopen en placeholder/aria-label/title) met een woordenboek en patronen voor tekst met getallen.
   Gebruikersinhoud (reacties, bio, namen) staat in elementen met translate="no" en blijft ongemoeid. */
import EN from './en.json';
import { PATTERNS } from './i18n-patterns.js';

let lang = 'nl';
export const getLang = () => lang;
export const LOC = () => (lang === 'en' ? 'en-GB' : 'nl-BE');

const dict = new Map(Object.entries(EN));
// fragmenten van minstens twee woorden, langste eerst, voor zinnen met een getal of naam erin
const frags = [...dict.keys()].filter(k => /\S\s+\S/.test(k) && k.length >= 6).sort((a, b) => b.length - a.length);
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const fragRe = frags.length ? new RegExp('(?<![\\p{L}])(' + frags.map(escRe).join('|') + ')(?![\\p{L}])', 'gu') : null;

export function tr(s) {
  if (lang === 'nl' || s == null) return s;
  s = String(s);
  const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const core = m[2].replace(/\u00ad/g, '');
  if (!core || !/\p{L}/u.test(core)) return s;
  const out = core1(core);
  return out === core ? s : m[1] + out + m[3];
}
function core1(core) {
  const hit = dict.get(core);
  if (hit != null) return hit;
  for (const [re, fn] of PATTERNS) { const g = core.match(re); if (g) return fn(tr, ...g); }
  // lijstjes: "A · B", "A, B of C"
  if (core.includes(' · ')) { const p = core.split(' · ').map(x => tr(x)); const j = p.join(' · '); if (j !== core) return j; }
  if (/, | of /.test(core)) { const p = core.split(/(, | of )/).map(x => (x === ' of ' ? ' or ' : x === ', ' ? x : tr(x))); if (p.some((x, i) => i % 2 === 0 && dict.has(core.split(/(, | of )/)[i]))) return p.join(''); }
  // "Taille (cm)", "Gewicht 80.2 kg"
  let g = core.match(/^(.+?) \(([^()]*)\)$/); if (g && dict.has(g[1])) return dict.get(g[1]) + ' (' + g[2] + ')';
  g = core.match(/^([\p{L}]+) ([\d.,]+.*)$/u); if (g && dict.has(g[1])) return dict.get(g[1]) + ' ' + g[2];
  if (fragRe) return core.replace(fragRe, f => dict.get(f) ?? f);
  return core;
}

const done = new WeakMap();
const ATTRS = ['placeholder', 'aria-label', 'title'];
const skip = (el, txt) => !!(el && el.closest && el.closest(txt ? '[translate="no"],script,style,textarea' : '[translate="no"]'));
function doText(n) {
  if (done.get(n) === n.data) return;
  const p = n.parentElement;
  if (!p || skip(p, true)) return;
  const t = tr(n.data);
  if (t !== n.data) n.data = t;
  done.set(n, n.data);
}
function doEl(el) {
  if (skip(el)) return;
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (v) { const t = tr(v); if (t !== v) el.setAttribute(a, t); }
  }
}
export function translateTree(root) {
  if (lang === 'nl' || !root) return;
  if (root.nodeType === 3) { doText(root); return; }
  if (root.nodeType !== 1) return;
  doEl(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n;
  while ((n = w.nextNode())) n.nodeType === 3 ? doText(n) : doEl(n);
}
let mo = null;
function observe() {
  if (mo) return;
  mo = new MutationObserver(list => {
    if (lang === 'nl') return;
    for (const r of list) {
      if (r.type === 'characterData') doText(r.target);
      else if (r.type === 'attributes') doEl(r.target);
      else for (const n of r.addedNodes) translateTree(n);
    }
  });
  mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
export function setLang(l) {
  l = l === 'en' ? 'en' : 'nl';
  if (l === lang && mo) return false;
  lang = l;
  document.documentElement.lang = l;
  try { localStorage.setItem('fj.lang', l); } catch (e) {}
  observe();
  translateTree(document.body);
  return true;
}
/* Taal vóór het inloggen: laatst gekozen taal op dit toestel, anders Engels (Nederlands voor toestellen die de app al gebruikten). */
export function deviceLang() {
  try {
    const v = localStorage.getItem('fj.lang'); if (v === 'en' || v === 'nl') return v;
    // dit toestel werd al gebruikt vóór er een taalkeuze bestond: Nederlands houden
    if (localStorage.getItem('fj.last') || localStorage.getItem('fj.guest')) return 'nl';
  } catch (e) {}
  return 'en';
}
