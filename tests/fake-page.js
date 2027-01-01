// A stand-in for the browser, enough to run the page's scripts in Node: elements keep their HTML and their listeners.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pub = path.join(__dirname, '..', 'public');
const read = f => fs.readFileSync(path.join(pub, f), 'utf8');
const script = f => new vm.Script(read(f), { filename: f });
const DATA = ['data.js', 'desc.js', 'regimes.js', 'pics.js', 'sparks.js', 'points.js', 'icons.js', 'storypics.js', 'story.js', 'missions.js', 'zh.js', 'ja.js', 'logic.js'].map(script);
const APP = script('app.js');
const indexHtml = read('index.html');

function element(id, html = '') {
  const on = {};
  return {
    id, innerHTML: html, textContent: '', value: '', checked: false, hidden: false, className: '',
    style: {}, dataset: {}, options: id === 'gSrc' ? [{}, {}, {}, {}] : [], on,
    clientWidth: 800, clientHeight: 300, offsetWidth: 200, offsetHeight: 80,
    addEventListener(type, f) { (on[type] ||= []).push(f) },
    fire(type, event) { for (const f of on[type] || []) f({ target: this, preventDefault() {}, ...event }) },
    setAttribute() {}, focus() {}, setSelectionRange() {}, matches: () => false, closest: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 0, bottom: 0 })
  };
}

// The elements of index.html marked data-t, with their text
const marked = () => [...indexHtml.matchAll(/<(\w+)\b[^>]*\sdata-t\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m => element('', m[2]));

// Run the page with this localStorage and clock; returns what a test needs to read it and to use it
function openPage({ storage = {}, now = Date.UTC(2026, 11, 26, 12), search = '', hash = '' } = {}) {
  const els = new Map(), doc = element('document'), statics = marked(), kept = new Map(Object.entries(storage));
  const startsHidden = new Set([...indexHtml.matchAll(/<\w+\b[^>]*\sid="([^"]+)"[^>]*\shidden\b/g)].map(m => m[1]));
  const $ = id => { if (!els.has(id)) els.set(id, Object.assign(element(id), { hidden: startsHidden.has(id) })); return els.get(id) };
  class Clock extends Date {
    constructor(...a) { super(...(a.length ? a : [now])) }
    static now() { return now }
  }
  Object.assign(doc, {
    getElementById: $, querySelectorAll: () => statics, documentElement: element('html'),
    title: indexHtml.match(/<title>(.*?)<\/title>/)[1], activeElement: null, hidden: false
  });
  const win = {
    document: doc, Date: Clock, URLSearchParams, location: { search, hash }, history: { replaceState() {} },
    localStorage: { getItem: k => kept.has(k) ? kept.get(k) : null, setItem: (k, v) => kept.set(k, String(v)) },
    addEventListener() {}, scrollTo() {}, setInterval() {}, innerWidth: 1200, innerHeight: 900,
    ResizeObserver: class { observe() {} }, TEXT_MISS: new Set()
  };
  win.window = win;
  vm.createContext(win);
  for (const s of DATA) s.runInContext(win);
  APP.runInContext(win);
  return { win, $, doc, statics, kept, html: () => [...statics, ...els.values()].map(e => e.innerHTML + ' ' + e.textContent).join('\n') };
}

module.exports = { openPage, element };
