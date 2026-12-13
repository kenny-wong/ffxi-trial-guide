// The guide's progress logic, with no DOM: used by the page (window.Logic) and by the tests (require).
(function (root) {
  'use strict';

  // The state of each step in a list: 'info' (a note, always open), 'done', 'skip' (missed, with a reason),
  // 'later' (can't do it yet, or not the next one in a sequence) or 'now'.
  // item: {info, done, skip, need}; need === false means you can't do it yet.
  function stepStates(items, sequential) {
    let now = false;
    return items.map(it => {
      const st = it.info ? 'info' : it.done ? 'done' : it.skip ? 'skip' : it.need === false ? 'later' : sequential && now ? 'later' : 'now';
      if (st === 'now') now = true;
      return st;
    });
  }

  // A row [from, to] of a job's path by level: from 0 is a note; done once you are past it; now when you are in it.
  function levelRow(from, to, level) {
    return {info: !from, done: !!from && level > to, need: level >= from};
  }

  // EXP rings you can own on the trial; you can own only one of the three bands
  const RING_KEYS = ['echad', 'caliber', 'empress', 'chariot', 'emperor'], BANDS = ['empress', 'chariot', 'emperor'];

  // The rings you own after ticking (on) or unticking one: ticking a band drops the other two. Unknown keys change nothing.
  function setRing(rings, key, on) {
    if (!RING_KEYS.includes(key)) return RING_KEYS.filter(k => rings.includes(k));
    const keep = rings.filter(r => r !== key && !(on && BANDS.includes(key) && BANDS.includes(r)));
    if (on) keep.push(key);
    return RING_KEYS.filter(k => keep.includes(k));
  }

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const strings = a => Array.isArray(a) ? [...new Set(a.filter(x => typeof x === 'string'))] : [];

  // The saved character, made safe: anything missing or wrong falls back to a new character.
  function parseMe(text) {
    let m = null;
    try { m = JSON.parse(text) } catch (e) { m = null }
    m = m && typeof m === 'object' && !Array.isArray(m) ? m : {};
    return {
      sub: Number.isInteger(m.sub) && m.sub >= -1 && m.sub < 11 ? m.sub : -1,
      subLv: clamp(Math.round(+m.subLv) || 0, 0, 75),
      rank: clamp(Math.round(+m.rank) || 1, 1, 10),
      trusts: strings(m.trusts),
      rings: strings(m.rings).reduce((rs, r) => setRing(rs, r, true), []),
      done: strings(m.done),
      all: m.all === true
    };
  }

  const api = {stepStates, levelRow, parseMe, setRing, RING_KEYS};
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Logic = api;
})(typeof window !== 'undefined' ? window : globalThis);
