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
  const RING_KEYS = ['jubilee', 'echad', 'caliber', 'empress', 'chariot', 'emperor'], BANDS = ['empress', 'chariot', 'emperor'];

  // The rings you own after ticking (on) or unticking one: ticking a band drops the other two. Unknown keys change nothing.
  function setRing(rings, key, on) {
    if (!RING_KEYS.includes(key)) return RING_KEYS.filter(k => rings.includes(k));
    const keep = rings.filter(r => r !== key && !(on && BANDS.includes(key) && BANDS.includes(r)));
    if (on) keep.push(key);
    return RING_KEYS.filter(k => keep.includes(k));
  }

  const DAY = 864e5, HOUR = 36e5;

  // The next weekly window that is open or still to come. windows: [day of the week in UTC (0 = Sunday), hour in UTC,
  // hours it stays open]. Returns {start, end, active} in ms; active when now is inside it.
  function nextWindow(now, windows) {
    const d = new Date(now);
    const sunday = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - d.getUTCDay() * DAY;
    let best = null;
    for (const [dow, hour, hours] of windows) for (const week of [-1, 0, 1]) {
      const start = sunday + (week * 7 + dow) * DAY + hour * HOUR, end = start + hours * HOUR;
      const ahead = hours > 0 ? end > now : start > now;   // a window of 0 hours is a moment, such as a weekly reset
      if (ahead && (!best || start < best.start)) best = {start, end};
    }
    return {start: best.start, end: best.end, active: best.start <= now && now < best.end};
  }

  // Records of Eminence hands out a timed challenge every 4 hours, on the same table each week (BG Wiki, 2027-01-01).
  // A week starts Sunday 07:00 UTC; its 42 slots take turns between two lists of seven, shifted as the day goes on.
  const TIMED = [['Vanquish Arcana', 'Crack Treasure Caskets', 'Physical Damage Kills', 'Magic Damage Kills', 'Vanquish Birds', 'Vanquish Amorphs', 'Vanquish Undead'],
    ['Gain Experience', 'Vanquish Aquans', 'Vanquish Beasts', 'Vanquish Plantoids', 'Vanquish Lizards', 'Vanquish Vermin', 'Spoils (Seals)']];
  const SHIFT = [0, 0, 4, 4, 6, 6];
  // the challenge running now and the ones after it: [{name, start, end}]
  function timedChallenges(now, count) {
    const d = new Date(now), long = 4 * HOUR;
    const first = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - d.getUTCDay() * DAY + 7 * HOUR;
    const at = Math.floor((now - first) / long);
    return Array.from({length: count}, (_, i) => {
      const k = ((at + i) % 42 + 42) % 42, day = Math.floor(k / 6), slot = k % 6, start = first + (at + i) * long;
      return {name: TIMED[slot % 2][(day + SHIFT[slot]) % 7], start, end: start + long};
    });
  }

  // What to buy to fill a wallet: the dearest piece that still fits, again and again, until under 1,000 gil is left.
  // pieces: [{id, sell}]; returns [{id, sell, qty}]
  function sellPlan(room, pieces) {
    const sorted = [...pieces].sort((a, b) => b.sell - a.sell), plan = [];
    let left = room;
    while (left >= 1000) {
      const p = sorted.find(x => x.sell <= left);
      if (!p) break;
      const qty = Math.floor(left / p.sell);
      plan.push({...p, qty}); left -= qty * p.sell;
    }
    return plan;
  }

  // Whole days left until a moment (0 once it has passed), counting a part day as a day.
  const daysLeft = (now, until) => Math.max(0, Math.ceil((until - now) / DAY));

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
      jobs: Array.from({length: 11}, (_, k) => clamp(Math.round(+(Array.isArray(m.jobs) ? m.jobs[k] : 0)) || 0, 0, 75)),
      trusts: strings(m.trusts),
      rings: strings(m.rings).reduce((rs, r) => setRing(rs, r, true), []),
      done: strings(m.done),
      all: m.all === true
    };
  }

  // EXP earned to reach each job's level: cum[level - 1] is the EXP from level 1 to that level.
  // Returns {rows: [{job, level, exp}], total, max} where max is every job at 75.
  function jobExp(levels, cum) {
    const top = cum[cum.length - 1];
    const rows = levels.map((lv, job) => ({job, level: lv, exp: lv > 0 ? cum[lv - 1] : 0}));
    return {rows, total: rows.reduce((t, r) => t + r.exp, 0), max: top * levels.length, top};
  }

  // What each quest Trust needs (BG Wiki's Trust list and Records of Eminence pages, read 31 December 2026).
  // 'trust': a Trust you must have first (Naji, Excenmille and Kupipi stand for the three nations' Trust quests);
  // 'rank' in any nation; 'do': a condition the page can't check.
  const NINE = ['Naji', 'Ayame', 'Volker', 'Excenmille', 'Curilla', 'Trion', 'Kupipi', 'Nanaa Mihgo', 'Ajido-Marujido'];
  const TRUST_NEEDS = {
    Naji: [['level', 5]], Excenmille: [['level', 5]], Kupipi: [['level', 5]],
    Valaineral: [['trust', 'Naji']], 'Mihli Aliapoh': [['trust', 'Valaineral']], Tenzen: [['trust', 'Mihli Aliapoh']],
    Adelheid: [['trust', 'Tenzen']], Joachim: [['trust', 'Adelheid']],
    Ayame: [['trust', 'Naji'], ['rank', 3]], Curilla: [['trust', 'Excenmille'], ['rank', 3]],
    'Nanaa Mihgo': [['trust', 'Kupipi'], ['rank', 3], ['do', 'amigo']],
    Volker: [['trust', 'Naji'], ['rank', 6]], Trion: [['trust', 'Excenmille'], ['rank', 6]],
    'Ajido-Marujido': [['trust', 'Kupipi'], ['rank', 6]],
    'Iron Eater': [['trust', 'Naji'], ['trust', 'Ayame'], ['trust', 'Volker']],
    Shantotto: [['nine', NINE], ['do', 'fame'], ['do', 'golem']]
  };

  // any other Trust is a login cipher, which Clarion Star takes only after Trust: Bastok
  const CIPHER_NEEDS = [['trust', 'Naji']];

  // 'have', 'now' (nothing the page can check is missing) or 'locked', and each need with ok true, false or null.
  function trustState(name, me, level) {
    const has = t => me.trusts.includes(t);
    const needs = (TRUST_NEEDS[name] || CIPHER_NEEDS).map(([kind, value]) => ({kind, value,
      ok: kind === 'level' ? level >= value : kind === 'rank' ? me.rank >= value : kind === 'trust' ? has(value) : kind === 'nine' ? value.every(has) : null}));
    return {state: has(name) ? 'have' : needs.some(n => n.ok === false) ? 'locked' : 'now', needs};
  }

  const api = {trustState, TRUST_NEEDS, stepStates, levelRow, parseMe, setRing, RING_KEYS, timedChallenges, sellPlan, nextWindow, daysLeft, jobExp};
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Logic = api;
})(typeof window !== 'undefined' ? window : globalThis);
