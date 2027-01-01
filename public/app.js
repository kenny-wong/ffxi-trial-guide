// The guide's page: tabs, step lists, the character panel and the item hover box. Data: data.js, desc.js, regimes.js.
{
const MISSIONS = window.MISSIONS || {names: {}, nations: []};
const STORY = window.STORY || {names: {}, chapters: []}, SPICS = window.STORYPICS || {};
const ic = (k, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${(window.ICONS || {})[k] || ''}</svg>`;
const D = window.D, $ = id => document.getElementById(id), n = x => x.toLocaleString('en-GB');
// what Isakoth trades (sparks.js), with the items and texts data.js and desc.js lack
const SHOP = window.SHOP || {menu: [], items: {}, desc: {}};
// what conquest overseers and guilds trade (points.js)
const POINTS = window.POINTS || {cp: [], guilds: {}, items: {}, desc: {}};
Object.assign(window.DESC || {}, SHOP.desc, POINTS.desc);
const ITEM = id => D.items[id] || SHOP.items[id] || POINTS.items[id];
const COST = new Map(SHOP.menu.map(([, id, c]) => [id, c]));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch {} return null };

/* page language: English, Traditional Chinese or Japanese. On the first two a button adds the game's own Japanese to
   game names (jp); the Japanese page always uses the Japanese names, alone */
const PAGES = ['en', 'zh', 'ja'];
const asked = new URLSearchParams(location.search).get('lang');
if (PAGES.includes(asked)) store('ffxi-trial:page:v1', asked);
let page = [asked, store('ffxi-trial:page:v1'), 'en'].find(x => PAGES.includes(x));
const wantJp = () => page === 'ja' || store('ffxi-trial:lang:v1') === 'ja' || (page === 'zh' && store('ffxi-trial:lang:v1') === null);   // Chinese starts with them on
let jp = wantJp();
const NONE = {text: {}, names: {}}, LANGS = {en: NONE, zh: window.ZH || NONE, ja: window.JA || NONE};
// page text: tx`...` for a template and tw('...') for a plain string; zh.js and ja.js keys are the English, with {0} {1} for values
const tw = s => { if (page === 'en' || !s) return s; const z = LANGS[page].text[s]; if (z === undefined) { window.TEXT_MISS?.add(s); return s } return z };
const tx = (parts, ...vals) => {
  const fill = text => text.replace(/\{(\d+)\}/g, (m, i) => vals[i] ?? '');
  const en = parts.reduce((k, p, i) => `${k}{${i - 1}}${p}`);
  return fill(tw(en));
};
const ZID = {}; for (const [k, v] of Object.entries(D.zones)) ZID[v.en] ??= +k;
// a name in the language of the page where there is a settled word, else the English one. With Japanese names on, the
// game's Japanese stands small beside it; on the Japanese page it is the name
const word = en => LANGS[page].names[en] || en;
const sameWord = (zh, ja) => zh === ja.replace(/黒/g, '黑');
const beside = (en, ja) => jp && ja && ja !== en && page !== 'ja' && !sameWord(word(en), ja);
const plain = (en, ja) => page === 'ja' ? ja || word(en) : beside(en, ja) ? `${word(en)} ${ja}` : word(en);
const ui = (en, ja) => page === 'ja' ? ja : word(en);   // a label of this page, not a game name: never two languages
const NM = (en, ja) => page === 'ja' ? esc(ja || word(en)) : esc(word(en)) + (beside(en, ja) ? `<span class="en" lang="ja">${esc(ja)}</span>` : '');
// a game name whose Japanese is in ja.js only
const W = en => NM(en, LANGS.ja.names[en]);
// prices and EXP, with the unit where the language wants it
const GIL = v => page === 'ja' ? `${n(v)}ギル` : `${n(v)} gil`, EXP = t => page === 'ja' ? `経験値${t}` : `${t} EXP`;
const TE = (key, en) => NM(en, D.terms[key]);
const Z = name => NM(name, D.zones[ZID[name]]?.ja);
const ZN = id => { const z = D.zones[id]; return z ? NM(z.en, z.ja) : '' };
const IP = id => { const d = ITEM(id); return esc(d ? (jp && d.ja ? d.ja : d.en) : id) };   // plain, for commands
const I = id => { const d = ITEM(id); return d ? NM(d.en, d.ja) : esc(id) };
// Japanese names of Trusts that data.js lacks, from the game's own spell table
Object.assign(D.terms, {'spells:Curilla': 'クリルラ', 'spells:Trion': 'トリオン', 'spells:Nanaa Mihgo': 'ナナー・ミーゴ', 'spells:Ajido-Marujido': 'アジドマルジド',
  'spells:Shantotto': 'シャントット', 'spells:Iron Eater': 'アイアンイーター', 'spells:Halver': 'ハルヴァー', 'spells:Semih Lafihna': 'セミ・ラフィーナ', 'spells:Maat': 'マート',
  'spells:Luzaf': 'ルザフ', 'spells:Najelith': 'ナジュリス', 'spells:Karaha-Baruha': 'カラハバルハ', 'spells:Kuyin Hathdenna': 'クイン・ハスデンナ', 'spells:Abenzio': 'アベンツィオ',
  'spells:Lightning Threnody': '雷のスレノディ', 'spells:Rughadjeen': 'ルガジーン', 'spells:Lhe Lhangavo': 'レイ・ランガヴォ', 'spells:Brygid': 'ブリジッド', 'spells:Rongelouts': 'ロンジェルツ', 'spells:Robel-Akbel': 'ロベルアクベル',
  'spells:Teodor': 'テオドール', 'spells:Darrcuiln': 'ダラクァルン'});
// and of the chocobo and mount quests, key items and mounts, from the game's own tables
Object.assign(D.terms, {"quest:Chocobo on the Loose!": '逃げだしたチョコボ', 'quest:Full Speed Ahead!': 'ライドオン！', 'quest:Glittering Gals': 'たね★うえ？',
  'quest:Sally Forth!': 'マウ★ント！', 'quest:The Moonlit Path': '月の導き', 'quest:The Flying Machine of Eld': '古代の飛翔機',
  'key_items:Chocobo license': 'チョコボ乗り免許証', "key_items:Trainer's whistle": '呼子霊笛', 'key_items:Map of the Jeuno area': 'ジュノ周辺地図',
  'term:Mount': 'マウント', 'term:Chocobo': 'チョコボ'});
const SPR = s => esc(jp && D.terms['spells:' + s] || s);   // the name exactly as the game spells it (for macros)
const SP = s => NM(s, D.terms['spells:' + s]);
const Q = q => TE('quest:' + q, q), KI = k => TE('key_items:' + k, k), AC = a => TE('actions:' + a, a);
const SPK = () => TE('term:Sparks', 'Sparks'), ROE = () => TE('term:Records of Eminence', 'Records of Eminence');
const JOBS = ['Warrior','Monk','White Mage','Black Mage','Red Mage','Thief','Paladin','Dark Knight','Beastmaster','Bard','Ranger'];
const JBP = j => esc(plain(j, D.terms['jobs:' + j]));   // plain, for dropdowns
const JB = j => NM(j, D.terms['jobs:' + j]);
const TRUST = () => NM('Trust', 'フェイス');
const SEP = () => page === 'en' ? ', ' : '、';
const COLON = () => page === 'en' ? ': ' : '：';
const TRUSTS_W = () => page === 'en' ? NM('Trusts', 'フェイス') : TRUST();
// a link that opens another tab of this page
const tabName = k => { const x = TABS.find(y => y[0] === k); return esc(x[1 + ['en', 'ja', 'zh'].indexOf(page)]) };
const TL = k => `<a href="#${k}" data-tab="${k}">${tabName(k)}</a>`;

/* my character: support job, rank, Trusts and finished steps, kept in this browser (job and level have their own keys) */
const ME = Logic.parseMe(store('ffxi-trial:me:v1'));
const saveMe = () => store('ffxi-trial:me:v1', JSON.stringify(ME));
const NOWDATA = {};
const pic = (kind, name, cls = 'av') => { const p = window.PICS && window.PICS[kind] && window.PICS[kind][name]; return p ? `<img class="${cls}" src="${p[0]}" alt="" loading="lazy">` : '' };   // lists the Now tab reads from other tabs, filled as they draw
const hasT = t => ME.trusts.includes(t), hasAll = ts => ts.every(hasT), isDone = id => ME.done.includes(id);
const setList = (arr, xs, on) => { for (const x of xs) { const k = arr.indexOf(x); if (on && k < 0) arr.push(x); if (!on && k >= 0) arr.splice(k, 1) } };
const ROE5 = ['Valaineral', 'Mihli Aliapoh', 'Tenzen', 'Adelheid', 'Joachim'];
const NINE = ['Naji', 'Ayame', 'Volker', 'Excenmille', 'Curilla', 'Trion', 'Kupipi', 'Nanaa Mihgo', 'Ajido-Marujido'];
// a Trust name, faded when you have told the page your Trusts and this one is missing
const SPH = t => ME.trusts.length && !hasT(t) ? `<span class="miss" title="${tx`Not yet`}">${SP(t)}</span>` : SP(t);

/* step lists: done and later steps fold to one line, the current ones stay open.
   item: {id, label (html), body (html), done, need (can do it now), pv (the folded line, else the body), check (tick box), mark(on) (what ticking sets), skip (text)} */
const OPEN = new Map(), MARKS = new Map();   // steps opened or closed by hand; what each tick box sets
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
// the pieces a step is drawn with: numbered boxes (who or what, where, what it gives), things to get with a picture,
// cards side by side, and short tips under them. Every text is html.
const spot = (zone, pos) => `${Z(zone)}${pos ? ` <span class="nw">(${pos})</span>` : ''}`;
const boxes = list => `<ol class="talk">${list.map(([who, where, gives]) => `<li><b>${who}</b>${where ? `<span>${where}</span>` : ''}${gives ? `<small>${gives}</small>` : ''}</li>`).join('')}</ol>`;
const gets = list => `<ul class="gets">${list.map(([img, what, where]) => `<li><span class="pic">${img}</span><b>${what}</b><span class="meta">${where}</span></li>`).join('')}</ul>`;
const cards = list => `<div class="nats">${list.join('')}</div>`;
const wayCard = (title, body) => `<article class="nat"><h3>${title}</h3>${body}</article>`;
const tipRow = list => `<div class="tips">${list.map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>`;
const itemName = id => `<span data-item="${id}" tabindex="0">${I(id)}</span>`;
const MAAT = gives => ['Maat', spot("Ru'Lude Gardens", 'H-5'), gives];
const GULLDAGO = gives => ['Gulldago', spot('Bastok Markets', 'D-11'), gives];
const STAR = gives => ['Clarion Star', spot('Port Bastok', 'K-7'), gives];
function stepList(items, sequential = false) {
  const states = Logic.stepStates(items, sequential);
  const rows = items.map((it, k) => {
    const st = states[k];
    if (it.mark) MARKS.set(it.id, it.mark);
    const def = ME.all || st === 'now' || st === 'info', open = OPEN.has(it.id) ? OPEN.get(it.id) : def;
    const tag = st === 'done' ? tx`<span class="tag g" data-tip="${tx`You have done this step`}">${tx`Done`}</span>` : st === 'now' ? tx`<span class="tag h" data-tip="${tx`You can do this step now`}">${tx`Now`}</span>` : st === 'skip' ? `<span class="tag" data-tip="${tx`This chance has passed`}">${esc(it.skip)}</span>` : '';
    const ck = it.check ? `<input type="checkbox" class="ck" data-step="${esc(it.id)}"${it.done ? ' checked' : ''} aria-label="${tx`Done: ${strip(it.label)}`}" data-tip="${tx`Tick when you have done this step: it folds away and the next one opens`}">` : '<span></span>';
    return `<li class="${st}">${ck}<details data-id="${esc(it.id)}" data-def="${def ? 1 : 0}"${open ? ' open' : ''}><summary><span class="lv">${it.label}</span><span class="pv">${strip(it.pv ?? it.body)}</span>${it.side !== undefined ? `<span class="sd">${it.side}</span>` : ''}${tag}</summary><div class="b">${it.body}</div></details></li>`;
  });
  return `<ol class="sl${items.some(it => it.side !== undefined) ? ' side' : ''}">${rows.join('')}</ol>`;
}
// rows [from, to, html] of a job's path: done below your level, open at it
const levelSteps = (key, rows, at = level) => stepList(rows.map(([a, b, t]) => ({id: `${key}:${a}`, label: a ? tx`Lv ${a}–${b}` : tw('Gil'), body: `<p>${t}</p>`,
  ...Logic.levelRow(a, b, at)})));
function markStep(id, on) {
  const f = MARKS.get(id);
  if (f) f(on); else setList(ME.done, [id], on);
  OPEN.delete(id); saveMe(); all();
}

function drawMe() {
  const jobOpts = (sel, none) => (none ? `<option value="-1"${sel < 0 ? ' selected' : ''}>${tx`None yet`}</option>` : '') + JOBS.map((j, k) => `<option value="${k}"${k === sel ? ' selected' : ''}>${JBP(j)}</option>`).join('');
  const chip = nm => `<button type="button" class="tchip" data-trust="${esc(nm)}" aria-pressed="${hasT(nm)}" data-tip="${tx`${esc(RANK.get(nm)[0])} #${RANK.get(nm)[1]}. Click when you have learned it; click again to take it off`}">${pic('trust', nm, 'av s')}${SP(nm)}</button>`;
  const total = TRUSTS.length + CIPHERS.length, open = !$('me').hidden;
  $('meBtn').setAttribute('aria-expanded', open);
  $('meBtn').innerHTML = `${pic('job', JOBS[gJob], 'mepic')}<span class="mt1"><b>${JBP(JOBS[gJob])} ${level}</b><small>${tx`${ME.sub >= 0 ? `${JBP(JOBS[ME.sub])} ${ME.subLv} · ` : ''}Rank ${ME.rank} · ${ME.trusts.length} ${ME.trusts.length === 1 ? TRUST() : TRUSTS_W()}`}</small></span><i>${open ? tw('Close') : ui('My character', 'マイキャラ')}</i>`;
  if (!open) return;
  $('me').innerHTML = `<div class="in">
    <p class="sub" style="margin:0">${tx`Set where your character is. Every tab then marks what you have done and opens only the steps for now.`}</p>
    <div class="mef">
      <label data-tip="${tx`Your main job. The Job, Gear and Crafting tabs and the Trust teams follow it`}">${tx`Job`}<select id="meJob">${jobOpts(gJob)}</select></label>
      <label data-tip="${tx`Your main job's level. Job paths, level caps, camps and gear follow it`}">${tx`Level`}<input id="meLv" type="number" min="1" max="75" value="${level}"></label>
      <label data-tip="${tx`Unlocked at level 18 (Elder Memories, or Rhapsodies mission 1-4). Choosing one marks the support job steps done`}">${tx`Support job`}<select id="meSub">${jobOpts(ME.sub, true)}</select></label>
      <label data-tip="${tx`Your support job's own level. It works at up to half your main level`}">${tx`Support level`}<input id="meSubLv" type="number" min="0" max="75" value="${ME.subLv}"${ME.sub < 0 ? ' disabled' : ''}></label>
      <label data-tip="${tx`Your rank from Bastok missions. Rank 3 and Rank 6 unlock Trusts; the level 56 cap quest needs Rank 4`}">${tx`Bastok rank`}<select id="meRank">${Array.from({length: 10}, (_, k) => `<option value="${k + 1}"${k + 1 === ME.rank ? ' selected' : ''}>${tx`Rank ${k + 1}`}</option>`).join('')}</select></label>
    </div>
    <h3 style="margin-top:12px" data-tip="${tx`EXP for every job is counted on the Now tab`}">${tx`Levels of all your jobs`}</h3>
    <div class="mef jobs">${JOBS.map((j, k) => `<label>${JBP(j)}<input type="number" id="meJobLv${k}" data-job="${k}" min="0" max="75" value="${ME.jobs[k]}"></label>`).join('')}</div>
    <p class="meta" style="margin-top:4px">${tx`0 means not played yet. Your main and support jobs follow the Level and Support level fields above.`}</p>
    <h3 style="margin-top:12px">${tx`${TRUSTS_W()} you have: ${ME.trusts.length} of ${total}`}</h3>
    <p class="meta" style="margin-top:6px">${tx`The normal way, strongest first in each role`}</p><div class="tchips">${TRUSTS.map(t => t[0]).sort(byRank).map(chip).join('')}</div>
    <p class="meta" style="margin-top:8px">${tx`Login ciphers, strongest first in each role`}</p><div class="tchips">${CIPHERS.map(c => c[0]).sort(byRank).map(chip).join('')}</div>
    <h3 style="margin-top:12px" data-tip="${tx`Tick the rings you own. The Faster fights tab then says which ring to get next`}">${tx`EXP rings you have`}</h3>
    <div class="mef">${RINGS.map(([k, nm]) => ringBox(k, ringName(nm))).join('')}</div>
    <p class="meta" style="margin-top:6px">${tx`You can own only one of the three bands: ticking one clears the others.`}</p>
    <div class="mef" style="margin-top:12px">
      <label class="tg" data-tip="${tx`Step lists on every tab fold the steps you have done, and those for later, to one line, and keep open only the ones you can do now. Tick this to keep every step open instead`}"><input type="checkbox" id="meAll"${ME.all ? ' checked' : ''}>${tx`Keep every step open (normally only steps for now are open)`}</label>
      <button type="button" class="btn" id="meReset" data-tip="${tx`Forgets your support job, rank, Trusts, rings and ticked steps. Click twice`}">${tx`Clear my progress`}</button>
      <button type="button" class="btn pri" id="meClose">${tx`Done`}</button>
    </div>
    <p class="cnt">${tx`Saved in this browser only. Steps also have their own tick boxes.`}</p></div>`;
}
$('meBtn').addEventListener('click', () => { $('me').hidden = !$('me').hidden; drawMe(); if (!$('me').hidden) $('meJob').focus() });
$('me').addEventListener('change', e => {
  const t = e.target, v = +t.value;
  const lv = Math.min(75, Math.max(0, Math.round(v) || 0));
  if (t.id === 'meJob') { gJob = v; jView = gView = null; store('ffxi-trial:job:v1', gJob); level = ME.jobs[v] || 1; ME.jobs[v] = level }
  else if (t.id === 'meLv') { level = Math.max(1, lv); ME.jobs[gJob] = level }
  else if (t.id === 'meSub') { ME.sub = v; ME.subLv = v >= 0 ? ME.jobs[v] : 0 }
  else if (t.id === 'meSubLv') { ME.subLv = lv; if (ME.sub >= 0) ME.jobs[ME.sub] = lv }
  else if (t.dataset.job) { const k = +t.dataset.job; ME.jobs[k] = lv; if (k === gJob) level = Math.max(1, lv); if (k === ME.sub) ME.subLv = lv }
  else if (t.id === 'meRank') ME.rank = v;
  else if (t.id === 'meAll') { ME.all = t.checked; OPEN.clear() }
  else return;
  saveMe(); set(level);
});
let resetArmed = false;
$('me').addEventListener('click', e => {
  if (e.target.id === 'meClose') { $('me').hidden = true; drawMe(); $('meBtn').focus() }
  if (e.target.id === 'meReset') {
    if (!resetArmed) { resetArmed = true; e.target.textContent = tw('Click again to clear'); return }
    resetArmed = false; Object.assign(ME, {sub: -1, subLv: 0, rank: 1, jobs: Array(11).fill(0), trusts: [], rings: [], done: [], all: false}); ME.jobs[gJob] = 1; OPEN.clear(); saveMe(); set(1);
  }
});
document.addEventListener('click', e => { const b = e.target.closest('[data-trust]'); if (!b) return; setList(ME.trusts, [b.dataset.trust], !hasT(b.dataset.trust)); saveMe(); all() });
document.addEventListener('change', e => { const c = e.target.closest && e.target.closest('input[data-step]'); if (c) markStep(c.dataset.step, c.checked) });
document.addEventListener('change', e => { const r = e.target.closest && e.target.closest('input[data-ring]'); if (!r) return; ME.rings = Logic.setRing(ME.rings, r.dataset.ring, r.checked); saveMe(); all() });
document.addEventListener('toggle', e => { const d = e.target; if (!d.matches || !d.matches('details[data-id]')) return;
  const def = d.dataset.def === '1'; if (d.open === def) OPEN.delete(d.dataset.id); else OPEN.set(d.dataset.id, d.open) }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('me').hidden) { $('me').hidden = true; drawMe(); $('meBtn').focus() } else if (e.key === 'Escape' && menuOpen) { menuOpen = false; drawTabs(); $('navBtn').focus() } });
const FAMJA = {worm:'ワーム',rabbit:'ラビット',beetle:'ビートル',funguar:'ファンガー',orc:'オーク',sapling:'サプリング',pugil:'プギル',sheep:'シープ',bird:'バード',crab:'クラブ',bat:'バット',flock_bat:'バット',lizard:'リザード',fly:'フライ',leech:'リーチ',tiger:'タイガー',goblin:'ゴブリン',quadav:'クゥダフ',bee:'ビー',crawler:'クロウラー',morbol:'モルボル',mandragora:'マンドラゴラ',yagudo:'ヤグード',dhalmel:'ダルメル',raptor:'ラプトル',coeurl:'クァール',cockatrice:'コカトリス',evil_weapon:'イビルウェポン',gigas:'ギガース',doll:'ドール',ahriman:'アーリマン',skeleton:'スケルトン',ghost:'ゴースト',demon:'デーモン',slime:'スライム',hecteyes:'ヘクトアイズ',hound:'ハウンド',bomb:'ボム',cardian:'カーディアン',shadow:'シャドウ',scorpion:'スコーピオン',magic_pot:'マジックポット',golem:'ゴーレム'};
const FAMFIX = {yellow_bee:'bee',hill_lizard:'lizard',armored_goblin:'goblin',hecteye:'hecteyes',cups:'cardian',batons:'cardian',swords:'cardian',coins:'cardian',jotunn:'gigas'};
const famEn = f => ({flock_bat:'bat'}[f] || f.replace(/_/g, ' ')) + ' family';
const famName = f => NM(famEn(f), (FAMJA[f] || f) + '族');
const famOf = name => {
  const m = name.match(/members? of the (.+?) family/i); let f;
  if (m) f = m[1].toLowerCase().replace(/ /g, '_');
  else if (/undead/i.test(name)) f = 'skeleton';
  else if (/Arcana/.test(name)) return null;
  else for (const x of [name, name.replace(/ies$/, 'y'), name.replace(/es$/, ''), name.replace(/s$/, '')]) if (D.mobfam[x]) { f = D.mobfam[x].replace(/_s$/, ''); break }
  f = FAMFIX[f] || f || {Crabs:'crab',Goblins:'goblin',Gladflies:'fly','Wadi Leeches':'leech','Tomb Wolves':'hound'}[name];
  return f && D.fam[f] ? f : null;
};
const famPic = (f, alt = '') => f ? `<img src="img/fam/${esc(D.fam[f])}" alt="${esc(alt)}" loading="lazy">` : '';
const icon = (id, cls = 'ico') => ITEM(id)?.ic ? `<img class="${cls}" src="img/items/${id}.png" alt="" loading="lazy">` : '';
const iconBox = id => icon(id, '') || '<span class="pic" style="width:32px;height:32px;grid-row:span 3"></span>';
const itemChip = id => `<span class="inl" data-item="${id}" tabindex="0">${icon(id)}${I(id)}</span>`;
const SLOTS = [['wpn','Weapons','武器',15],['head','Head','頭',16],['body','Body','胴',32],['hands','Hands','両手',64],['legs','Legs','両脚',128],['feet','Feet','両足',256],['acc','Neck, waist, ears, rings, back','首・腰・耳・指・背',512|1024|2048|4096|8192|16384|32768]];
const SKILLS = {1:['Hand-to-hand','格闘'],2:['Dagger','短剣'],3:['Sword','片手剣'],4:['Great sword','両手剣'],5:['Axe','片手斧'],6:['Great axe','両手斧'],7:['Scythe','両手鎌'],8:['Polearm','両手槍'],9:['Katana','片手刀'],10:['Great katana','両手刀'],11:['Club','片手棍'],12:['Staff','両手棍'],25:['Archery','弓術'],26:['Marksmanship','射撃'],27:['Throwing','投てき']};
const CRAFTS = {Wood:['Woodworking','木工'],Smith:['Smithing','鍛冶'],Gold:['Goldsmithing','彫金'],Cloth:['Clothcraft','裁縫'],Leather:['Leathercraft','革細工'],Bone:['Bonecraft','骨細工'],Alchemy:['Alchemy','錬金術'],Cook:['Cooking','調理']};
const L2P = p => esc(p ? plain(p[0], p[1]) : '');   // plain, for dropdowns
const L2 = p => p ? NM(p[0], p[1]) : '';
const REDDIT = () => `<a href="https://www.reddit.com/r/ffxi/comments/57u6u6/planning_speedrun_to_level_99/">${tw('a 2016 speed-levelling thread on r/ffxi')}</a>`;

/* EXP and level */
const need = [500,750,1000,1250,1500,1750,2000,2200,2400,2600,2800,3000,3200,3400,3600,3800,4000,4200,4400,4600,4800,5000,5100,5200,5300,5400,5500,5600,5700,5800,5900,6000,6100,6200,6300,6400,6500,6600,6700,6800,6900,7000,7100,7200,7300,7400,7500,7600,7700,7800,8000,9200,10400,11600,12800,14000,15200,16400,17600,18800,20000,21500,23000,24500,26000,27500,29000,30500,32000,34000,36000,38000,40000,42000];
const cum = [0]; need.forEach(v => cum.push(cum.at(-1) + v));
const total = cum.at(-1), caps = [50, 55, 60, 65, 70];
let level = Math.min(75, Math.max(1, +store('ffxi-trial:level:v1') || 1));

/* camps */
const REG = window.REGIMES.split('\n').map(l => { const f = l.split('|'); return {k: f[0], z: f[1], p: +f[2], lo: +f[3], hi: +f[4], mons: f[5].split('; '), rw: f[6]} });
const EXTRA = [
  ['Konschtat Highlands', 8, 13, 'Camp anywhere: Quadav, sheep and goblins. Avoid rams and ghosts.', 'quadav'],
  ['Valkurm Dunes', 13, 25, 'The beaches and the oasis: crabs, damselflies, sheep and pugils.', 'crab'],
  ['Qufim Island', 20, 30, 'The pond at I-8 / H-7: worms, then crabs and pugils. Undead come out at night.', 'pugil'],
  ["Crawlers' Nest", 32, 42, 'Camp at K-8 near the entrance. Everything links by sound.', 'crawler'],
  ['Beadeaux', 62, 68, 'Quadav at 62–68, through Pashhow Marshlands. They link by sound.', 'quadav', 1],
  ['Castle Oztroja', 62, 72, 'Yagudo at 62–72 on the upper floors, behind the brass doors.', 'yagudo', 1],
  ['Monastic Cavern', 62, 72, 'Orcs at 62–72, through Davoi. Some parts need the crimson orb.', 'orc', 1],
  ['Qulun Dome', 69, 73, 'Quadav at 69–72, past Beadeaux. Getting in needs the key items from Mission 4-1.', 'quadav', 1],
  ['Castle Zvahl Baileys', 71, 75, 'Demons at 71–73, from Xarcabard. Aggressive and they link, so pull one at a time.', 'demon', 1]];
const BANDS = [[1,10],[10,20],[20,30],[30,40],[40,50],[50,60],[60,70],[70,75]];
const bandOf = l => BANDS.findIndex(([a, b]) => l >= a && l <= b);
let band = bandOf(level);
const monLine = s => { const m = s.match(/^(\d+) (.+)$/), name = m[2], f = famOf(name);
  const shown = /members? of the|undead|Arcana/.test(name) ? (f ? famName(f) : esc(name)) : esc(name) + ((jp || page !== 'en') && f ? `（${famName(f)}）` : '');
  return `${m[1]} × ${shown}` };
const ROUTE = [
  [1, 7, 'West Ronfaure', 'Or Gustaberg, right outside Bastok', 'worm'],
  [6, 13, 'Konschtat Highlands', 'Field Manual page 2: bees and lizards', 'bee'],
  [13, 16, 'Pashhow Marshlands', 'Rabbits and bees', 'rabbit'],
  [16, 20, 'Meriphataud Mountains', 'Page 1: Crane Flies. Keep 4 Gausebit Grass for the chocobo licence', 'fly'],
  [12, 20, 'Valkurm Dunes', 'The other choice: hares, then page 3 crabs and flies', 'crab'],
  [20, 27, 'Qufim Island', 'Page 1: worms and crabs', 'worm'],
  [27, 30, 'Qufim Island', 'Page 5: leeches, Gigas and pugils', 'pugil'],
  [30, 32, "Lower Delkfutt's Tower", 'Page 2 in Lower or Middle: bats and Gigas', 'gigas'],
  [32, 37, "Upper Delkfutt's Tower", 'Page 1: Gigas. You also get the Delkfutt Key', 'gigas'],
  [37, 42, "Crawlers' Nest", 'Page 1: bees and Worker Crawlers', 'crawler'],
  [42, 46, "Crawlers' Nest", 'Soldier Crawlers and beetles', 'crawler'],
  [46, 50, "Crawlers' Nest", 'Page 4: Hornflies and Exorays', 'funguar'],
  [51, 60, "Crawlers' Nest", 'Page 5 in the north-west basement: crawlers, bees and flies', 'crawler']];
function drawRoute() {
  $('route').innerHTML = `<div class="note"><h3>${tx`A tested route: one dungeon from 37 to 60`}</h3><p>${tx`This is the route from ${REDDIT()}. The player levelled 3 to 5 levels below each regime's listed range, because ${TRUSTS_W()} make low-level fights easy. Crawlers' Nest alone covered 37 to 60, so there is little travel. Page numbers are from 2016 and may differ a little today. Above 60 his route used expansion areas; for 60–75 use the choices below.`}</p></div>
  <ol class="route">${ROUTE.map(([a, b, z, note, f]) => `<li class="${level >= a && level <= b ? 'on' : ''}"><span class="pic">${famPic(f)}</span>${tx`<b>Lv ${a}–${b} · ${Z(z)}</b>`}<span class="meta">${tw(note)}</span></li>`).join('')}</ol>`;
}
function drawCamps() {
  $('bandChips').innerHTML = BANDS.map(([a, b], i) => `<button type="button" aria-pressed="${i === band}" data-b="${i}">${tx`Lv ${a}–${b}`}</button>`).join('');
  const [a, b] = BANDS[band], zones = new Map();
  const add = z => zones.get(z) || zones.set(z, {z, regs: [], extra: []}).get(z);
  for (const r of REG) if (r.hi >= a && r.lo <= b) add(r.z).regs.push(r);
  for (const e of EXTRA) if (e[2] >= a && e[1] <= b) add(e[0]).extra.push(e);
  const cards = [...zones.values()].map(c => {
    const lo = Math.min(...c.regs.map(r => r.lo), ...c.extra.map(e => e[1])), hi = Math.max(...c.regs.map(r => r.hi), ...c.extra.map(e => e[2]));
    const fam = c.extra[0]?.[4] || famOf(c.regs[0]?.mons[0].replace(/^\d+ /, '') || '');
    const fits = level >= lo && level <= hi, reg = D.zreg[ZID[c.z]];
    return {lo, fits, html: `<article class="card${fits ? ' on' : ''}">
      <div class="ch"><div class="pic">${famPic(fam)}</div><div><h3>${Z(c.z)}</h3>
      <p class="meta">${tx`${reg ? NM(reg, D.regions[reg]) + ' · ' : ''}Lv ${lo}–${hi}${fits ? ` <span class="tag h">${tw('fits your level')}</span>` : ''}`}</p></div></div>
      <ul class="regs">${c.extra.map(e => `<li><span class="tag${e[5] ? '' : ' g'}">${e[5] ? tw('Monster levels') : tw('Camp')}</span>${tx`<b>Lv ${e[1]}–${e[2]}</b> · ${tw(e[3])}`}</li>`).join('')}
      ${c.regs.sort((x, y) => x.lo - y.lo).map(r => `<li class="${level >= r.lo && level <= r.hi ? 'fit' : ''}"><span class="tag">${r.k === 'G' ? tw('Grounds') : tw('Field')} p.${r.p}</span>${tx`<b>Lv ${r.lo}–${r.hi}</b> · ${r.mons.map(monLine).join(SEP())}${r.rw ? ` · <b>${EXP(esc(r.rw.replace(/\d+/g, x => n(+x))))}</b>` : ''}`}</li>`).join('')}</ul></article>`};
  }).sort((x, y) => (y.fits - x.fits) || (x.lo - y.lo));
  $('campGrid').innerHTML = cards.map(c => c.html).join('');
}
$('bandChips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { band = +b.dataset.b; drawCamps() } });

/* plan + cap quests */
// [cap, new cap, from level, quest, the folded line, body]
const quests = () => [
  [50, 55, 50, 'In Defiant Challenge', tw('Bring Maat three items from three dungeons.'),
    gets([[famPic('bomb', 'Explosure'), itemName(1090), `Explosure · ${Z('Garlaige Citadel')}`], [famPic('funguar', 'Exoray'), itemName(1089), `Exoray · ${Z("Crawlers' Nest")}`],
      [famPic('skeleton', 'Lich'), itemName(1088), `Lich · ${Z('The Eldieme Necropolis')}`]])
    + boxes([MAAT(tw('Starts the quest')), [tw('Collect the three items'), '', tw('Each drops from the monster shown')], MAAT(tx`Trade all three: your cap is ${55}`)])
    + tipRow([[tw('No luck with the drops?'), tw('Each item also comes as three pieces from ??? spots in the same area.')],
      [tw('Get through unseen'), tx`Bring ${SP('Sneak')} and ${SP('Invisible')}, or ${itemChip(4165)} and ${itemChip(4164)}.`]])],
  [55, 60, 51, 'Atop the Highest Mountains', tx`Click the ??? in three caves in ${Z('Xarcabard')}.`,
    gets([[famPic('tiger', 'Boreal Tiger'), KI('round frigicite'), tx`Guard: ${'Boreal Tiger'}`], [famPic('coeurl', 'Boreal Coeurl'), KI('square frigicite'), tx`Guard: ${'Boreal Coeurl'}`],
      [famPic('hound', 'Boreal Hound'), KI('triangular frigicite'), tx`Guard: ${'Boreal Hound'}`]])
    + boxes([MAAT(tw('Starts the quest')), [tw('Three caves'), Z('Xarcabard'), tw('Click the ??? at the back of each cave')], MAAT(tx`Talk to him with all three: your cap is ${60}`)])
    + tipRow([[tw('The guards'), tw('Each cave has a guard monster: your Trusts can hold it while you click.')]])],
  [60, 65, 56, 'Whence Blows the Wind', tw('Get a crest from each of the three beastman strongholds. Needs Rank 4.'),
    `<ul class="needs"><li class="${ME.rank >= 4 ? 'yes' : 'no'}">${tx`Rank ${4}`}</li><li class="todo">${tx`Bastok Mission 4-1 (${TE('mission0:Magicite', 'Magicite')}) started`}</li></ul>`
    + gets([[famPic('orc', 'Orcs'), KI('Orcish crest'), Z('Monastic Cavern')], [famPic('quadav', 'Quadav'), KI('Quadav crest'), Z('Qulun Dome')], [famPic('yagudo', 'Yagudo'), KI('Yagudo crest'), Z('Castle Oztroja')]])
    + boxes([MAAT(tw('Starts the quest')), [tw('Get the three crests'), '', tw('One in each stronghold above')], MAAT(tx`Talk to him with all three: your cap is ${65}`)])
    + tipRow([[tw('Why Mission 4-1'), tw('It gives the key items that open the doors.')],
      [tx`The way into ${Z('Qulun Dome')}`, tx`A 2016 route got its key items from Paya-Sabya and Muckvix, for a Quadav Augury Shell and a Quadav Charm (drops in ${Z('Beadeaux')}).`],
      [tx`The way into ${Z('Castle Oztroja')}`, tx`The same route got the Yagudo Torch from the Tenshodo in ${Z('Lower Jeuno')}.`]])],
  [65, 70, 61, 'Riding on the Clouds', tx`Trade one ${I(1127)} to each of four townspeople.`,
    boxes([MAAT(tw('Gives four clues, one for each person')), [W("San d'Oria"), '', tx`Trade 1 ${itemName(1127)}`], [W('Bastok'), '', tx`Trade 1 ${itemName(1127)}`], [W('Windurst'), '', tx`Trade 1 ${itemName(1127)}`],
      [tx`${Z('Selbina')} or ${Z('Mhaura')}`, '', tx`Trade 1 ${itemName(1127)}`], MAAT(tx`Talk to him with the four stones: your cap is ${70}`)])
    + tipRow([[tw('Where the seals come from'), tw('Level 50–69 monsters that check as Easy Prey or higher.')],
      [tw('Short of seals?'), tx`Shemo and Shami in ${Z('Port Jeuno')} trade other seal types for them.`],
      [tw('Travel first'), tw('The townspeople change each time, in any order, so unlock every Home Point and Survival Guide early.')]])],
  [70, 75, 66, 'Shattering Stars', tw('Fight Maat one on one, with no Trusts and no support job.'),
    (gJob === 5 ? gets([[famPic('quadav', 'Platinum Quadav'), itemName(TESTIMONY[5]), `Platinum Quadav · ${Z('Beadeaux')}`]])
      : gJob === 4 ? gets([[famPic('magic_pot', 'Magic Pot'), itemName(TESTIMONY[4]), `Magic Pot · ${Z("Upper Delkfutt's Tower")}`], [famPic('quadav', 'Ruby Quadav'), itemName(TESTIMONY[4]), `Ruby Quadav · ${Z('Qulun Dome')}`]]) : '')
    + boxes([MAAT(tx`Talk to him as a level 66–70 ${JB(JOBS[gJob])}`), [itemName(TESTIMONY[gJob]), '', tx`Get it from: ${maatSrc(gJob)}`], MAAT(tw('Trade him the testimony: he takes you to the fight')),
      [tw('Fight Maat'), Z(maatArena(gJob)), tw('One on one: no Trusts, no support job')], MAAT(tx`Talk to him after you win: your cap is ${75}`)])
    + tipRow([[tw('How to win'), maatSpecial(gJob)], [tw('Three tries'), tx`A testimony lasts three tries. If he doesn't take you there again, go to ${Z(maatArena(gJob))} through ${Z(maatVia(gJob))} and trade it to the Burning Circle.`]])]];
// the two ways to a support job (BG Wiki, Elder Memories and Rhapsodies 1-4, read 1 January 2027)
const ISACIO = gives => ['Isacio', spot('Selbina', 'G-10'), gives];
const subWays = () => cards([
  wayCard(tx`Way 1: ${Q('Elder Memories')}`, boxes([ISACIO(tw('Starts the quest at level 18')), [tw('Three drops'), '', tw('Damselfly Worm, Magicked Skull and Crab Apron')], ISACIO(tw('Trade them one at a time, in that order. Support jobs are unlocked'))])),
  wayCard(tw("Way 2: Gilgamesh's letter, with nothing to trade him"), boxes([[tw('Rhapsodies 1-1 to 1-4'), '', tx`Finish them before you have a support job: see the ${TL('rov')} tab`], ISACIO(tw('Talk to him twice at level 18. Support jobs are unlocked'))]))]);
function drawPlan() {
  $('jobPick').innerHTML = gJob !== 5 ? tx`You play ${JB(JOBS[gJob])}. The ${TL('job')} tab gives its path level by level and compares every job.` : tx`${JB('Thief')} is the job I'd pick: simple to play, better drops from ${AC('Treasure Hunter')}, and a shortcut against Maat. The ${TL('job')} tab compares every job and gives the full path.`;
  const roePv = tx`Talk to Isakoth in Bastok Markets (E-11). Objectives give EXP and ${SPK()}. He also sells gear for ${SPK()}. See the ${TL('roe')} tab.`;
  const roeBody = boxes([['Isakoth', spot('Bastok Markets', 'E-11'), tx`Starts ${ROE()}`], [tw('Do objectives'), '', tx`They give EXP and ${SPK()}`], ['Isakoth', spot('Bastok Markets', 'E-11'), tx`Buy gear with your ${SPK()}: see the ${TL('roe')} tab`]]);
  $('setup').innerHTML = stepList([
    {id: 'set:roe', label: ROE(), body: roeBody, pv: roePv, done: isDone('set:roe') || isDone('tut:4'), check: true},
    {id: 'set:tut', label: tw('Signet and tutorial'), pv: tw('Talk to Gulldago in Bastok Markets (D-11) and do his ten tutorial quests as you go (below).'),
      body: boxes([GULLDAGO(tw('Gives ten small quests, listed below')), [tw('Do them as you level'), '', tw('Go back to him after each one')]])
        + `<h4>${tw('The three rewards worth having')}</h4>` + gets([[icon(15762, ''), itemName(15762), tw('Fifth quest, free')], [icon(28540, ''), itemName(28540), tw('Seventh quest')], [icon(27556, ''), itemName(27556), tx`Tenth quest, once you have a support job. See EXP rings in the ${TL('fast')} tab`]]),
      done: isDone('tut:10'), check: true, mark: on => { setList(ME.done, ['tut:10'], on); if (on) ME.rings = Logic.setRing(ME.rings, 'echad', true) }},
    {id: 'set:trust', label: tx`${TRUST()} at level 5`, pv: tx`Talk to Clarion Star in Port Bastok (K-7), then ${SP('Naji')} in Metalworks (J-8). Call ${SP('Naji')} once in Gustaberg and go back to him. See the ${TL('trust')} tab.`, body: boxes(HOW.Naji()),
      done: hasT('Naji'), need: level >= 5, check: true, mark: on => setList(ME.trusts, ['Naji'], on)},
    {id: 'set:three', label: tw('Build your three'), pv: tx`${ROE()} tutorials give ciphers for ${ROE5.map(SP).join(SEP())}. Trade them to Clarion Star.`,
      body: gets(ROE5.map(nm => [pic('trust', nm, ''), SPH(nm), `${tw(RANK.get(nm)[0])} · ${jobsText(trustInfo(nm).job)}`]))
        + boxes([[tw('Call the one before'), tw('Outside town'), tx`Each call pays the next cipher: the ${TL('trust')} tab has the objectives`], STAR(tw('Trade each cipher: the Trust is yours'))]),
      done: hasAll(ROE5), need: hasT('Naji'), check: true, mark: on => setList(ME.trusts, ROE5, on)},
    {id: 'set:sub', label: tw('Support job at 18'), pv: tx`Talk to Isacio in ${Z('Selbina')} (G-10), next to ${Z('Valkurm Dunes')}.`,
      body: subWays() + tipRow([[tw('Then get your ring'), tx`Talk to Gulldago in Bastok Markets (D-11) for the ${itemChip(27556)}.`], [tw('On the way'), tx`${Z('Selbina')} is next to ${Z('Valkurm Dunes')}. Touch every Home Point and Survival Guide you pass.`]]),
      done: ME.sub >= 0 || isDone('set:sub'), need: level >= 18, check: true, mark: on => { setList(ME.done, ['set:sub'], on); if (!on) { ME.sub = -1; ME.subLv = 0 } }}]);
  const subOn = ME.sub >= 0 || isDone('set:sub');
  const tut = [
    [tw('Signet'), tx`Get Signet from Rabid Wolf, I.M. in Bastok Markets (E-11). Reward: six Meat Jerky.`, undefined, boxes([['Rabid Wolf, I.M.', spot('Bastok Markets', 'E-11'), tw('Ask him for Signet')]])],
    [tw('Food'), tx`Eat a Meat Jerky.`],
    [tw('A weapon skill'), tx`Raise your weapon skill to 5, learn a weapon skill and use it on a monster. Reward: 100 gil.`, undefined, boxes([[tw('Weapon skill to 5'), '', tw('Hit monsters with your weapon')], [tw('Learn a weapon skill'), '', ''], [tw('Use it on a monster'), '', '']])],
    [ROE(), tx`Take the objective "First Step Forward", then talk to Isakoth in Bastok Markets (E-11). Reward: a Fire Crystal, Honey and a Lizard Tail, to make Sweet Lizard.`, undefined, boxes([[tw('Take "First Step Forward"'), '', tx`An objective of ${ROE()}, under Tutorial, Basics`], ['Isakoth', spot('Bastok Markets', 'E-11'), tw('Talk to him')]])],
    [tw('The auction house'), tx`Click an auction house counter (no need to buy or sell); the trial may not allow it. Reward: a Conquest promotion voucher: take it to Rabid Wolf, I.M. and choose ${itemChip(15762)}, the tutorial's pick, or ${I(15761)} or ${I(15763)}.`, undefined,
      boxes([[tw('An auction house counter'), '', tw('Click it: no need to buy or sell. The trial may not allow it')], GULLDAGO(tw('Gives the Conquest promotion voucher')), ['Rabid Wolf, I.M.', spot('Bastok Markets', 'E-11'), tx`Trade it and choose ${itemName(15762)}`]])],
    [tw('Level 5'), tx`Reach level 5, outside the gates or in Zeruhn Mines. Reward: Raising Earring.`, level >= 5],
    [Q('Trust: Bastok'), tx`Finish the quest (see the ${TL('trust')} tab). Reward: ${itemChip(28540)}.`, level >= 5, boxes(HOW.Naji())],
    [tw('Survival Guides'), tx`Examine the guides in Bastok Mines (I-9) and North Gustaberg (D-10), then take the free Outpost teleport home.`, undefined,
      boxes([['Survival Guide', spot('Bastok Mines', 'I-9'), tw('Examine it')], ['Survival Guide', spot('North Gustaberg', 'D-10'), tw('Examine it')], [tw('Outpost teleport'), '', tw('A free trip home')]])],
    [tw('Level 18'), tx`Reach level 18. Reward: a Copper A.M.A.N. Voucher, which the trial can't use.`, level >= 18],
    [tw('A support job'), tx`Unlock one with ${Q('Elder Memories')} or Rhapsodies mission 1-4. Reward: 12 Chocopasses and ${itemChip(27556)}.`, subOn, subWays()]];
  NOWDATA.tut = tut;
  $('tutorial').innerHTML = stepList(tut.map(([h, text, need, how], k) => { const [what, reward] = text.split(/ Reward: |獎勵：|報酬：/); return {id: `tut:${k + 1}`, label: `${k + 1}<small>${h}</small>`, body: how || what, pv: what,
    side: reward ? `<span class="tag g">${tx`Reward`}</span>${reward.replace(/[.。]$/, '')}` : '', done: isDone(`tut:${k + 1}`), need, check: true,
    mark: k === 9 ? on => { setList(ME.done, ['tut:10'], on); if (on) ME.rings = Logic.setRing(ME.rings, 'echad', true) } : undefined} }), true);
  $('missionNote').innerHTML = tx`The 60 → 65 quest needs Rank 4 and Bastok Mission 4-1 (${TE('mission0:Magicite', 'Magicite')}) started. This is the easiest place to get stuck, so do missions as you level. Rank 3 also unlocks the ${TRUST()} ${SP('Ayame')}.${level >= 45 && ME.rank < 4 ? tx` <b>You are Rank ${ME.rank}: reach Rank 4 and start Mission 4-1 before level 56.</b>` : ''} ${tx`Steps, level and story of each one: ${TL('missions')}.`}`;
  $('quests').innerHTML = stepList(quests().map(([a, b, s, title, pv, body]) => ({id: `cap:${a}`, label: tx`${a} → ${b}<small>from level ${s}</small>`,
    pv: `${Q(title)}${COLON()}${pv}`, body: `<h3>${Q(title)}</h3>${body}`,
    done: level > a, need: level >= s})));
}

/* job */
const JOBROWS = [
  ['Thief', 3, 'Fast kills from behind, better drops, the easiest Maat fight', 'A little less damage than Warrior early on', 'Starting job'],
  ['Warrior', 3, 'The easiest to play, strong damage, cheap gear', 'Must beat Maat by damage alone', 'Starting job'],
  ['Dark Knight', 3, 'The highest melee damage, and its quest is in Bastok', 'Fragile; Maat is a damage race', 'Quest at level 30'],
  ['Red Mage', 3, 'Heals the party, so a third attacker Trust fits. The second choice, with Shantotto II', 'Refresh and Phalanx scrolls are not sold in shops; Maat by damage', 'Starting job'],
  ['Beastmaster', 2, 'Its pet fights for you', 'Pet food costs gil, and gil is capped at 100,000', 'Quest at level 30'],
  ['Monk', 2, 'Strong hand-to-hand damage', 'Must beat Maat by damage alone', 'Starting job'],
  ['White Mage', 1, 'Maat is easy: sleep him with Repose and stay alive for 5 minutes', 'Very slow kills', 'Starting job'],
  ['Paladin', 1, 'Very hard to kill', 'Slow kills, and Valaineral already tanks', 'Quest at level 30'],
  ['Bard', 1, 'Songs help the Trusts', 'Slow kills', 'Quest at level 30'],
  ['Ranger', 1, 'Strong ranged damage', 'Arrows and bullets cost gil', 'Quest at level 30'],
  ['Black Mage', 1, 'Big magic damage', 'Long rests for MP; magic pulls the monster off the tank', 'Starting job']];
function rdmPath() {
  const sp = nm => { const x = D.rdm.find(y => y[0] === nm), b = x && x[3]; return `${SP(nm)}${b ? ` (${n(b[0])} gil, ${esc(b[1])}${SEP()}${ZN(b[2])})` : tw(' (not sold in these towns)')}` };
  const total = D.rdm.reduce((t, x) => t + (x[3] ? x[3][0] : 0), 0);
  return [
    [1, 4, tx`Make a ${JB('Red Mage')} in Bastok, or change to it in your Mog House. Buy ${sp('Dia')}, ${sp('Cure')} and ${sp('Protect')}. Start ${ROE()} with Isakoth (Bastok Markets E-11), get Signet, and start Gulldago's tutorial quests in Bastok Markets (D-11).`],
    [5, 13, tx`Do ${Q('Trust: Bastok')} (Clarion Star, Port Bastok K-7, then ${SP('Naji')} in Metalworks) and trade the tutorial ciphers. Your cures are still weak, so call ${SP('Valaineral')}, ${SP('Mihli Aliapoh')} and ${SP('Tenzen')}. Trade ${I(10187)} from the login points to Clarion Star now, ready for later. At 13 buy ${sp('Slow')}.`],
    [14, 17, tx`Buy ${sp('Cure II')}. Now you can be the healer: send ${SP('Mihli Aliapoh')} home and call ${SP('Valaineral')}, ${SP('Shantotto II')} and ${SP('Tenzen')}, the burst team. Start Bastok missions (from 10) and keep doing them. At 17 buy ${sp('Shell')}.`],
    [18, 19, tx`Do ${Q('Elder Memories')} with Isacio in ${Z('Selbina')} (G-10) to unlock support jobs, then collect ${itemChip(27556)} from Gulldago. ${JB('White Mage')} or ${JB('Black Mage')} adds MP and spells but must be levelled on its own; with ${TRUST()} doing the damage you can also skip it.`],
    [20, 29, tx`${sp('Sneak')} at 20 and ${sp('Invisible')} at 25: now you get through quest dungeons without oils and powders. ${sp('Regen')} at 21, ${sp('Blink')} at 23, ${sp('Enfire')} at 24, ${sp('Cure III')} at 26. Get the chocobo licence and the raptor mount at 20 (see ${TL('mounts')}).`],
    [30, 40, tx`${sp('Dia II')} at 31, ${sp('Stoneskin')} at 34, ${sp('Raise')} at 38. ${SP('Phalanx')} at 33 is ${sp('Phalanx').replace(/^[^(（]*[(（]|[)）]\s*$/g, '')}, so skip it unless you find one. From 37, Crawlers' Nest carries you to 60 (see ${TL('camps')}).`],
    [41, 49, tx`${SP('Refresh')} at 41 is not sold in these towns: without it, rest for MP between pulls. Save up: ${sp('Haste')} and ${sp('Cure IV')} both come at 48.`],
    [50, 65, tx`Level-cap quests at 50, 51 and 56. Cast your own ${SP('Sneak')} and ${SP('Invisible')} in Garlaige, Crawlers' Nest, Eldieme, Davoi, Beadeaux and Oztroja. Be Rank 4 with Mission 4-1 started before 56.`],
    [66, 70, tx`Get ${I(D.rdmTestimony)}: Magic Pots on the top floors of ${Z("Upper Delkfutt's Tower")}, or the Ruby Quadav in ${Z('Qulun Dome')}. Fight Maat in ${Z('Waughroon Shrine')}: no support job, no ${TRUST()}, 10 minutes, and he uses your own ${JB('Red Mage')} spells. Eat food first; a testimony lasts three tries.`],
    [71, 75, tx`The slowest stretch. Keep the burst team, ${SP('Haste')} on yourself, and the EXP rings going.`],
    [0, -1, tx`All the scrolls sold in these towns cost about ${n(total)} gil in total, close to the 100,000 cap, so buy them as you reach each level. If gil runs short, ${SP('Enfire')}, ${SP('Blink')} and ${SP('Raise')} can wait.`]];
}
function drawRdm(at) {
  const sold = D.rdm.filter(x => x[3]), notSold = D.rdm.filter(x => !x[3]);
  return `<h3 style="margin-top:20px">${JB('Red Mage')} with ${SP('Shantotto II')}</h3>
  <p class="sub">${tx`Your three ${TRUSTS_W()}: ${SP('Valaineral')}, ${SP('Shantotto II')} and ${SP('Tenzen')}. You are the healer. From a June 2026 speed run to 99 on a retail server. The party made skillchains, and ${SP('Shantotto II')} magic-burst each one, killing most monsters in one or two hits so the EXP chain never broke. On the trial ${SP('Shantotto II')} comes from this month's login points (see the ${TL('login')} tab).`}</p>
  <div class="pick">
    <div class="note" style="margin:0"><h3>${tx`Why ${JB('Red Mage')} works`}</h3><ul style="padding-left:18px;margin-top:4px">
      <li>${tx`You heal and buff, so no slot goes to a healer ${TRUST()}`}</li>
      <li>${tx`Cast your own ${SP('Sneak')} and ${SP('Invisible')} for quest dungeons instead of buying ${I(4165)} and ${I(4164)}`}</li>
      <li>${tx`Weaken monsters with ${SP('Dia')}, ${SP('Slow')} and ${SP('Paralyze')}, and buff the party with ${SP('Haste')} and ${SP('Refresh')} later`}</li>
      <li>${tx`Support job: ${JB('White Mage')} or ${JB('Black Mage')} for more MP and spells, or none, as with ${JB('Thief')}`}</li></ul></div>
    <div><h3>${ic('no')}${tx`Watch out on the trial`}</h3><ul>
      <li>${tx`${notSold.map(x => SP(x[0])).join(SEP())}: the scrolls aren't sold in any shop in Bastok, Jeuno, Selbina or Mhaura, and there is no auction house. ${SP('Refresh')} is the big loss`}</li>
      <li>${tx`Spells cost gil and you can hold 100,000: ${SP('Haste')} is 20,000 and ${SP('Cure IV')} 23,400`}</li>
      <li>${tx`No shortcut against Maat: you must beat him by damage, in ${Z('Waughroon Shrine')}. ${I(D.rdmTestimony)} drops from Magic Pots on the top floors of ${Z("Upper Delkfutt's Tower")} and from the Ruby Quadav in ${Z('Qulun Dome')}`}</li></ul></div>
  </div>
  <h3 style="margin-top:16px">${ic('plan')}${tx`${JB('Red Mage')} path, level by level`}</h3>
  ${levelSteps('rdm', rdmPath(), at)}
  <h3 style="margin-top:16px">${ic('spell')}${tx`${JB('Red Mage')} spells to buy as you level`}</h3>
  <div class="gear">${D.rdm.map(([nm, lv, id, b]) => `<div class="gi${at >= lv ? '' : ' up'}" data-item="${id}" tabindex="0">${iconBox(id)}<b>${SP(nm)}</b><span class="meta">${tx`Lv ${lv}`}</span><span class="src">${b ? `${esc(b[1])}${SEP()}${ZN(b[2])} · ${GIL(b[0])}` : tw('Not sold in these towns')}</span></div>`).join('')}</div>
  <p class="cnt">${tx`Spell levels, shops and prices come from the game's own data. Dashed cards are above your level.`}</p>`;
}
const ADV = {
  7: ['Blade of Darkness', 'Gumbah, Bastok Mines (J-7), upper floor', () => tx`Meet Zeid on the boat at the top of ${Z('Palborough Mines')} (H-8) for the Chaosbringer sword. Kill 100 monsters with it equipped, without ${TRUST()} and without a weapon skill for the killing blow. Then enter ${Z('Beadeaux')}.`],
  6: ["A Knight's Test", "Balasiel, Southern San d'Oria (F-7)", () => tx`Needs ${Q("A Squire's Test II")} first. Get the Book of the East and the Book of the West from the gate towers, then examine the Disused Well at ${Z('Davoi')} E-10.`],
  10: ['The Fanged One', 'Perih Vashai, Windurst Woods (K-7)', () => tx`Examine the Tiger Bones in the ${Z('Sauromugue Champaign')} cave (L-10). Let the tiger die on its own (about 3 minutes), then examine the bones again.`],
  8: ['Path of the Beastmaster', 'Brutus, Upper Jeuno (G-7)', () => tx`First ${Q("Chocobo's Wounds")} (level 20, 4 Gausebit Grass) and ${Q('Save My Son')} (Nightflowers on ${Z('Qufim Island')} F-8 at night).`],
  9: ['Path of the Bard', 'Bki Tbujhja, Lower Jeuno (H-8)', () => tx`First ${Q('A Minstrel in Despair')} (trade a Poetic Parchment to Mertaire, Lower Jeuno I-8). Then examine the Song Runes on the secret beach of ${Z('Valkurm Dunes')} (B-7).`]};
// per job: role, support job, Trusts, Maat arena, testimony sources (base-game areas only), extra notes
const JOBINFO = [
  {role: 'Melee attacker', sub: ['Thief', 'Sneak Attack and Treasure Hunter'], alt: ['Monk', 'more HP'], tr: ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], arena: 'Horlais Peak', via: 'Yughott Grotto',
   src: () => tx`Ancient Quadav in ${Z('Beadeaux')} (underground K-6), Orcish Dreadnought in ${Z('Davoi')} and ${Z('Monastic Cavern')} (H-11), Jotunn Gatekeeper on the top floors of ${Z("Upper Delkfutt's Tower")}`,
   notes: () => [tx`Great axe and axe hit hard from early on; buy a new one every few levels`, tx`${AC('Berserk')} at 15 and ${AC('Warcry')} at 35 before a weapon skill`, tx`${AC('Provoke')} pulls a monster off a Trust that's in trouble`]},
  {role: 'Melee attacker', sub: ['Warrior', 'Provoke, Berserk and Double Attack'], alt: ['Thief', 'Sneak Attack'], tr: ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], arena: "Balga's Dais", via: 'Giddeus',
   src: () => tx`Yagudo Flagellant on the top floor of ${Z('Castle Oztroja')}, Orcish Champion in ${Z('Davoi')} and ${Z('Monastic Cavern')}, Jotunn Hallkeeper on the top two floors of ${Z("Upper Delkfutt's Tower")}`,
   notes: () => [tx`Hand-to-hand hits many times a turn and needs only cheap weapons`, tx`${AC('Chakra')} heals you between pulls`, tx`Lots of HP, so you survive mistakes`]},
  {role: 'Healer', sub: ['Black Mage', 'nukes and more spells'], alt: ['Red Mage', 'enhancing spells'], tr: ['Valaineral', 'Tenzen', 'Shantotto II'], arena: "Balga's Dais", via: 'Giddeus',
   src: () => tx`Yagudo High Priest in ${Z('Castle Oztroja')} (H-5, behind the password door, every 25 minutes), Diamond Quadav in ${Z('Qulun Dome')} (I-6, every 21–24 hours)`,
   special: () => tx`${JB('White Mage')} wins by pulling Maat and staying alive for 5 minutes. Sleep him with Repose and keep curing yourself.`,
   notes: () => [tx`You heal, so all three Trust slots can fight: kills are slow if you only heal`, tx`${SP('Shantotto II')} or ${SP('Tenzen')} do the damage while you keep everyone alive`, tx`The easiest Maat fight after ${JB('Thief')}`]},
  {role: 'Magic attacker', sub: ['White Mage', 'cures and status removal'], alt: ['Red Mage', 'Refresh later'], tr: ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], arena: 'Horlais Peak', via: 'Yughott Grotto',
   src: () => tx`Sapphire Quadav in ${Z('Beadeaux')} (K-6) and ${Z('Qulun Dome')}, Yagudo Prelate on the top floor of ${Z('Castle Oztroja')}, Orcish Hexspinner in ${Z('Monastic Cavern')} (J-7, every 20 minutes)`,
   notes: () => [tx`Let ${SP('Valaineral')} hold the monster before you cast, or it turns on you`, tx`Use the element the monster is weak to; magic-burst when ${SP('Tenzen')} closes a skillchain`, tx`Long rests for MP between pulls`]},
  null, // Red Mage: own section
  null, // Thief: own section
  {role: 'Tank', sub: ['Warrior', 'Provoke and Berserk'], alt: ['White Mage', 'more cures'], tr: ['Mihli Aliapoh', 'Tenzen', 'Shantotto II'], arena: "Qu'Bia Arena", via: "Fei'Yin",
   src: () => tx`Darksteel Quadav in ${Z('Beadeaux')} (underground K-6) and ${Z('Qulun Dome')}, Orcish Protector in ${Z('Monastic Cavern')} (J-7), Orcish Overlord there every 21–24 hours`,
   notes: () => [tx`You tank, so swap ${SP('Valaineral')} for an attacker`, tx`Very safe but slow: your own damage is low`, tx`Cures yourself between pulls`]},
  {role: 'Melee attacker', sub: ['Warrior', 'Provoke, Berserk and Double Attack'], alt: ['Thief', 'Sneak Attack'], tr: ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], arena: "Qu'Bia Arena", via: "Fei'Yin",
   src: () => tx`Doom Soldier in ${Z('Toraimarai Canal')} (second map, Windurst exit H-9/I-9), Adaman Quadav in ${Z('Qulun Dome')} (I-6, every 20 minutes), Orcish Warlord in ${Z('Monastic Cavern')} (I-8/J-7, every 20 minutes)`,
   notes: () => [tx`Scythe and great sword: the biggest melee damage on the trial`, tx`Low defence: let the tank take every hit`, tx`The unlock quest is in Bastok, and the level 30 job you used becomes your support job`]},
  {role: 'Pet fighter', sub: ['White Mage', 'cures for you and your pet'], alt: ['Warrior', 'Provoke'], tr: ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], arena: 'Waughroon Shrine', via: 'Palborough Mines',
   src: () => tx`Jotunn Wildkeeper on the top two floors of ${Z("Upper Delkfutt's Tower")}; the other sources are in expansion areas`,
   notes: () => [tx`${AC('Charm')} a monster to fight for you; jug pet food costs gil, and gil is capped at 100,000`, tx`Some ${JB('Beastmaster')} abilities came later and may need an expansion`, tx`Only one testimony source in base-game areas, at 5%`]},
  {role: 'Support', sub: ['White Mage', 'cures'], alt: ['Warrior', 'Provoke'], tr: ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], arena: "Qu'Bia Arena", via: "Fei'Yin",
   src: () => tx`Yagudo Conductor on the top floor of ${Z('Castle Oztroja')}: the only base-game source`,
   notes: () => [tx`Songs make your Trusts hit faster and harder; your own damage is low`, tx`Song scrolls are cheap and sold in Bastok, Jeuno and the other towns`, tx`Slow solo kills`]},
  {role: 'Ranged attacker', sub: ['Warrior', 'Berserk'], alt: ['Thief', 'Sneak Attack'], tr: ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], arena: 'Horlais Peak', via: 'Yughott Grotto',
   src: () => tx`Orcish Farkiller in ${Z('Davoi')} (near the abandoned church) and ${Z('Monastic Cavern')} (H-11), Jotunn Wallkeeper on the top floors of ${Z("Upper Delkfutt's Tower")}`,
   notes: () => [tx`Strong damage from range, but every arrow or bullet costs gil`, tx`Stand back and let ${SP('Valaineral')} hold the monster`, tx`Gil cap of 100,000 makes ammo the main limit`]}];
const TESTIMONY = [1426, 1427, 1428, 1429, 1430, 1431, 1432, 1433, 1434, 1435, 1436];
function abilityTimeline(i, withSpells, at) {
  const J = D.jobdata[['war','mnk','whm','blm','rdm','thf','pld','drk','bst','brd','rng'][i]];
  const ab = J.ab.filter(a => !a[2]), later = J.ab.filter(a => a[2]);
  const own = J.tr.filter(x => !x[3]);
  const traits = []; for (const y of own) if (!traits.some(x => x[0] === y[0])) traits.push(y);   // first rank of each trait
  const sp = withSpells ? J.sp.filter(x => !x[4]) : [];
  const cost = sp.reduce((t, x) => t + (x[3] ? x[3][0] : 0), 0);
  return `<h3 style="margin-top:16px">${ic('fast')}${tx`Abilities by level`}</h3>
  <div class="gear">${ab.map(([nm, lv]) => `<div class="gi${at >= lv ? '' : ' up'}"><span class="pic" style="width:32px;height:32px;grid-row:span 2;font-weight:700;font-size:13px">${lv}</span><b>${AC(nm)}</b><span class="meta">${tx`Ability · Lv ${lv}`}</span></div>`).join('')}</div>
  <p class="cnt">${tx`Traits (always on): ${traits.map(t => `${W(t[0])} ${t[2]}`).join(SEP()) || tw('none')}.${later.length ? tx` Added later with an expansion, so maybe not on the trial: ${later.map(a => `${AC(a[0])} ${a[1]}`).join(SEP())}.` : ''}`}</p>
  ${sp.length ? `<h3 style="margin-top:14px">${ic('spell')}${tx`Spells to buy (${sp.length})`}</h3>
  <div class="gear">${sp.map(([nm, lv, id, b]) => `<div class="gi${at >= lv ? '' : ' up'}" data-item="${id}" tabindex="0">${iconBox(id)}<b>${SP(nm)}</b><span class="meta">${tx`Lv ${lv}`}</span><span class="src">${b ? `${esc(b[1])}${SEP()}${ZN(b[2])} · ${GIL(b[0])}` : tw('Not sold in town shops')}</span></div>`).join('')}</div>
  <p class="cnt">${tx`Scrolls sold in Bastok, Jeuno, San d'Oria, Windurst, Selbina and Mhaura cost about ${n(cost)} gil in total, against the 100,000 gil cap: buy them as you reach each level. Levels, shops and prices come from the game's own data.`}</p>` : ''}`;
}
const maatArena = i => JOBINFO[i] ? JOBINFO[i].arena : 'Waughroon Shrine';
const maatVia = i => JOBINFO[i] ? JOBINFO[i].via : 'Palborough Mines';
const maatSrc = i => JOBINFO[i] ? JOBINFO[i].src() : i === 4 ? tx`Magic Pots on the top floors of ${Z("Upper Delkfutt's Tower")}, the Ruby Quadav in ${Z('Qulun Dome')} (every 20 minutes)` : tx`use ${AC('Steal')} on Platinum Quadav in ${Z('Beadeaux')} (underground K-6) or ${Z('Qulun Dome')}`;
const maatSpecial = i => JOBINFO[i] && JOBINFO[i].special ? JOBINFO[i].special() : i === 5 ? tx`${JB('Thief')} wins by stealing Maat's ${I(4181)}: don't carry one in.` : tw('Beat him by damage within 10 minutes: no support job, no Trusts, and he uses your own job\'s abilities.');
function maatCard(i) {
  return `<div class="note"><h3>${tx`Maat at level 66–70: ${itemChip(TESTIMONY[i])}`}</h3><p>${tx`Get it from: ${maatSrc(i)}. Fight in ${Z(maatArena(i))} (through ${Z(maatVia(i))}). ${maatSpecial(i)} A testimony lasts three tries.`}</p></div>`;
}
function genericPath(i) {
  const info = JOBINFO[i], j = JOBS[i], adv = ADV[i];
  const start = adv ? tx`Level a starting job (${JB('Warrior')} is simplest) to 30 with the route in Where to level, then do ${Q(adv[0])} to unlock ${JB(j)} and start it at 1. Your level 30 job becomes your support job.` : tx`Make a ${JB(j)} in Bastok, or change to it in your Mog House.`;
  return [
    [1, 4, tx`${start} Start ${ROE()} with Isakoth (Bastok Markets E-11), get Signet, and start Gulldago's tutorial quests (Bastok Markets D-11).`],
    [5, 17, tx`Do ${Q('Trust: Bastok')} and trade the tutorial ciphers. Call ${info.tr.map(SP).join(SEP())}. Start Bastok missions at 10.`],
    [18, 29, tx`Do ${Q('Elder Memories')} in ${Z('Selbina')} (G-10) for support jobs, then collect ${itemChip(27556)} from Gulldago. Support job: ${JB(info.sub[0])} (${tw(info.sub[1])}) or ${JB(info.alt[0])} (${tw(info.alt[1])}). Level it on its own to half your level, or skip it.`],
    [30, 49, tx`Keep your weapon and spells current (see below and the ${TL('gear')} tab). From 37, Crawlers' Nest carries you to 60.`],
    [50, 65, tx`Level-cap quests at 50, 51 and 56. Be Rank 4 with Mission 4-1 started before 56.`],
    [66, 70, tx`Get your testimony and fight Maat (see the box below).`],
    [71, 75, tx`The slowest stretch: keep the EXP rings and regimes going.`]];
}
function jobDetail(i) {
  const j = JOBS[i], row = JOBROWS.find(r => r[0] === j), info = JOBINFO[i], adv = ADV[i];
  const head = `<div class="card" style="margin-top:12px;display:flow-root">${pic('job', j, 'jobart')}<div><h3 style="font-size:20px">${JB(j)} <span class="stars" aria-label="${tx`${row[1]} of ${3}`}">${'★'.repeat(row[1])}${'☆'.repeat(3 - row[1])}</span></h3>
    <p class="meta">${tx`${(info ? tw(info.role) : i === 4 ? tw('Healer and support') : tw('Melee attacker'))} · ${adv ? tx`Unlocked by ${Q(adv[0])} at level 30` : tw('Starting job')} · Main weapons: ${MAINSK[i].map(k => L2(SKILLS[k])).join(SEP())}`}</p></div>
    <p style="font-size:14px">${tx`<b>Good:</b> ${tw(row[2])}. <b>Watch out:</b> ${tw(row[3])}.`}</p></div>`;
  const at = i === gJob ? level : Math.max(1, ME.jobs[i]);
  let body;
  if (i === 5) body = thiefBlock(at);
  else if (i === 4) body = drawRdm(at);
  else body = `<div class="pick">
      <div class="note" style="margin:0"><h3>${tx`Playing ${JB(j)} with ${TRUST()}`}</h3><ul style="padding-left:18px;margin-top:4px">${info.notes().map(x => `<li>${x}</li>`).join('')}</ul></div>
      <div><h3>${ic('list')}${tx`Set-up`}</h3><ul>
        <li>${tx`Support job: ${JB(info.sub[0])} for ${tw(info.sub[1])}, or ${JB(info.alt[0])} for ${tw(info.alt[1])}. Like every support job, it must be levelled on its own; skipping it is fine`}</li>
        <li>${tx`Your three ${TRUSTS_W()}: ${info.tr.map(SP).join(SEP())}`}</li>
        ${adv ? `<li>${tx`Unlock: ${Q(adv[0])}, start with ${tw(adv[1])}. ${adv[2]()}`}</li>` : ''}</ul></div></div>
    <h3 style="margin-top:16px">${ic('plan')}${tx`${JB(j)} path, level by level`}</h3>
    ${levelSteps('job' + i, genericPath(i), at)}`;
  return head + body + maatCard(i) + abilityTimeline(i, i !== 4, at);
}
function thiefBlock(at) {
  const pathRows = [
    [1, 4, tx`Make a ${JB('Thief')} in Bastok. Start ${ROE()} with Isakoth in Bastok Markets (E-11), get Signet, and start Gulldago's tutorial quests in Bastok Markets (D-11).`],
    [5, 9, tx`Do ${Q('Trust: Bastok')}: Clarion Star in Port Bastok (K-7), then ${SP('Naji')} in Metalworks (J-8). Trade the tutorial ciphers for ${SP('Valaineral')}, ${SP('Mihli Aliapoh')}, ${SP('Tenzen')} and ${SP('Joachim')}.`],
    [10, 17, tx`Start Bastok missions and keep doing them as you level: you need Rank 4 by level 56, and Rank 3 unlocks ${SP('Ayame')}.`],
    [18, 29, tx`Do ${Q('Elder Memories')} with Isacio in ${Z('Selbina')} (G-10) to unlock support jobs, and collect ${itemChip(27556)} from Gulldago. Change to ${JB('Warrior')} in your Mog House and level it to 9, then go back to ${JB('Thief')} with ${JB('Warrior')} as support.`],
    [30, 49, tx`Every 10 ${JB('Thief')} levels, bring ${JB('Warrior')} up to half your ${JB('Thief')} level. At ${JB('Warrior')} 25 your support job gives ${AC('Double Attack')}.`],
    [50, 65, tx`Level-cap quests from Maat at 50, 51 and 56 (see the ${TL('caps')} tab). Be Rank 4 with Mission 4-1 started before 56.`],
    [66, 70, tx`Use ${AC('Steal')} on Platinum Quadav in ${Z('Beadeaux')} for ${itemChip(1431)}, then fight Maat in ${Z('Waughroon Shrine')} (through ${Z('Palborough Mines')}) and steal his ${itemChip(4181)}.`],
    [71, 75, tx`Last five levels, the slowest stretch. ${JB('Warrior')} at 37 gives full support, if you chose to level it.`]];
  return `<div class="pick">
    <div class="note" style="margin:0"><h3>${tx`Why ${JB('Thief')}`}</h3><ul style="padding-left:18px;margin-top:4px">
      <li>${tx`${AC('Sneak Attack')} from behind, then a weapon skill: a sure critical hit`}</li>
      <li>${tx`${AC('Trick Attack')} behind ${SP('Valaineral')} moves the monster's anger onto him`}</li>
      <li>${tx`${AC('Treasure Hunter')} makes items drop more often, including the level 50 quest items`}</li>
      <li>${tx`Every other job except ${JB('White Mage')} must beat Maat by damage. ${JB('Thief')} wins by stealing one scroll`}</li></ul></div>
    <div><h3>${tx`Why ${JB('Warrior')} as support`}</h3><ul>
      <li>${tx`${AC('Provoke')} pulls a monster back off a Trust in trouble`}</li>
      <li>${tx`${AC('Berserk')} for more attack, and ${AC('Double Attack')} once ${JB('Warrior')} is 25`}</li>
      <li>${tx`A support job never gains EXP and works at most at half your main level, so you level ${JB('Warrior')} on its own: 37 for ${JB('Thief')} 75, about 19% more EXP`}</li>
      <li>${tx`${JB('Ninja')} and Dancer, the usual ${JB('Thief')} supports, are blocked on the trial`}</li>
      <li>${tx`<b>Optional:</b> a speed-leveller in ${REDDIT()} skipped the support job entirely: ${TRUSTS_W()} do most of the damage, and Maat removes it anyway. Skip it, or keep ${JB('Warrior')} low, to save that 19%`}</li></ul></div>
  </div>
  <h3 style="margin-top:16px">${ic('plan')}${tx`${JB('Thief')} path, level by level`}</h3>
  ${levelSteps('thf', pathRows, at)}`;
}
function drawJob() {
  const shown = jView ?? gJob;
  const rows = JOBROWS.map(([j, st, good, bad, how]) => `<tr><td data-l="${tx`Job`}"><b>${pic('job', j, 'av job')}${JB(j)}</b></td><td data-l="${tx`Solo`}"><span class="stars" aria-label="${tx`${st} of ${3}`}">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span></td><td data-l="${tx`Good`}">${tw(good)}</td><td data-l="${tx`Watch out`}">${tw(bad)}</td><td data-l="${tx`How to get`}">${tw(how)}</td></tr>`).join('');
  $('jobPane').innerHTML = `<h2>${tx`${JB('Thief')} is the easiest way to 75 alone; ${JB('Red Mage')} with ${SP('Shantotto II')} is next`}</h2>
  <p class="sub">${tx`${TRUSTS_W()} already give you a tank and a healer, so your job mostly has to kill fast. Pick a job to see its path, abilities, spells and Maat plan. The six starting jobs can be chosen at character creation or changed in your Mog House; the other five need a quest at level 30. Looking at a job here doesn't change yours.`}</p>
  <div class="chips" id="jobChips" role="tablist" aria-label="${tx`Job`}">${JOBS.map((j, k) => { const st = JOBROWS.find(r => r[0] === j)[1]; return `<button type="button" role="tab" aria-pressed="${k === shown}" aria-selected="${k === shown}" data-j="${k}">${JB(j)} ${'★'.repeat(st)}</button>` }).join('')}</div>
  ${jobDetail(shown)}
  <h3 style="margin-top:20px">${ic('job')}${tx`How every trial job does solo with ${TRUST()}`}</h3>
  <p class="sub">${tx`My own rating, not from a guide. ${JB('Samurai')}, ${JB('Ninja')}, ${JB('Dragoon')} and ${JB('Summoner')} are blocked on the trial.`}</p>
  <div class="tbl"><table class="stack"><thead><tr><th>${tx`Job`}</th><th>${tx`Solo`}</th><th>${tx`Good`}</th><th>${tx`Watch out`}</th><th>${tx`How to get`}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
$('jobPane').addEventListener('click', e => { const b = e.target.closest('#jobChips button'); if (!b) return;
  jView = +b.dataset.j; all() });

/* records of eminence */
function drawRoe() {
  const steps = [
    [tw('Open it'), tx`Main menu, Quests, ${ROE()}. The Objective List has the tasks; take one to start it. Most only count once taken, so take them before you go out.`],
    [tw('First objective'), tx`Take Tutorial, Basics, "First Step Forward", then talk to Isakoth in Bastok Markets (E-11): 300 EXP and 100 ${SPK()}, and the rest of the list opens.`],
    [tw('Up to 30 at once'), tx`You can hold 30 objectives. Keep the repeating ones active all the time and swap area objectives as you move camps.`]];
  const best = [
    [tw('Gain Experience Points'), tx`A timed challenge: 1,500 EXP and 300 ${SPK()} for every 5,000 EXP while it runs, on Sundays, Mondays and Wednesdays.`],
    [tw('Call Forth an Alter Ego (Tutorial)'), tx`Ciphers for ${SP('Valaineral')}, ${SP('Mihli Aliapoh')}, ${SP('Tenzen')}, ${SP('Adelheid')} and ${SP('Joachim')}. Trade them to Clarion Star in Port Bastok (K-7).`],
    [tw('Undertake a FoV / GoV Training Regime (Tutorial)'), tw('Each pays 500 EXP the first time you take a Field Manual or Grounds of Valor regime.')],
    [tw('Combat (Region) and Conflict objectives'), tx`Kill monsters in the area you are levelling in: for example "Conflict: South Gustaberg" or the Original Areas objectives. They also count your kills, which helps quests such as ${Q('Blade of Darkness')}.`],
    [tw('Take area objectives early'), tw('Take every "defeat 10…" objective for the area before you go out, so every kill counts from the start.')],
    [tw('Area objectives with gear'), tw('Some areas give gear when you finish their objectives. In 2016: Fei\'Yin gave a Tortoise Earring, The Eldieme Necropolis a Swordbelt, and Bostaunieux Oubliette an Accura Cape.')],
    [tw('Assist Channel'), tw('Unlocks the help chat for new players (/aj Japanese, /ae English): talk to the A.M.A.N. Liaison in Bastok Mines (K-9), Bastok Markets (H-7) or Port Bastok (J-12).')]];
  $('roePane').innerHTML = `<h2>${tx`${ROE()}: tasks that pay EXP and ${SPK()}`}</h2>
  <p class="sub">${tx`${ROE()} is the game's list of objectives: kill monsters here, gain this much EXP, finish this tutorial. Each pays EXP and ${SPK()}, a currency you spend at Isakoth in Bastok Markets (E-11). With no auction house on the trial, ${SPK()} are your main source of gear.`}</p>
  <ol class="steps">${steps.map(([h, t]) => `<li><h3>${h}</h3>${t}</li>`).join('')}</ol>
  ${jumps([['roe-best', tw('Objectives')], ['sp-earn', tw('Earn Sparks')], ['sp-buy', tw('What to buy')], ['sp-gil', tw('Sell for gil')], ['sp-all', tw('Everything he sells')]])}
  <h3 class="sec" id="roe-best">${ic('roe')}${tx`Objectives worth keeping active`}</h3>
  <div class="tbl"><table class="stack"><thead><tr><th>${tx`Objective`}</th><th>${tx`What it gives`}</th></tr></thead><tbody>${best.map(([o, g]) => `<tr><td data-l="${tx`Objective`}"><b>${esc(o)}</b></td><td data-l="${tx`Gives`}">${g}</td></tr>`).join('')}</tbody></table></div>
  <p class="cnt">${tx`The gear row comes from ${REDDIT()}. EXP rings do not raise ${ROE()} rewards. Some objectives also pay Unity Accolades, which the trial can't use.`}</p>`;
}
const jumps = list => `<div class="chips">${list.map(([id, t]) => `<button type="button" data-jump="${id}">${t}</button>`).join('')}</div>`;
for (const pane of ['roePane', 'pointsPane']) $(pane).addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b && b.dataset.jump) $(b.dataset.jump).scrollIntoView({behavior: 'smooth'});
});

/* other points: what else a trial character can earn and trade, each written like the Eminence tab */
// guild point gear by craft (points.js): [craft, Union Representative, where]
const GUILD_REPS = [['Smith', 'Lorena', 'Metalworks', 'E-7'], ['Gold', 'Ellard', 'Bastok Markets', 'H-8'], ['Alchemy', 'Hemewmew', 'Bastok Mines', 'K-7'],
  ['Wood', 'Andreas', "Northern San d'Oria", 'E-3'], ['Cloth', 'Hauh Colphioh', 'Windurst Woods', 'G-12'], ['Leather', 'Alivatand', "Southern San d'Oria", 'E-8'],
  ['Bone', 'Samigo-Pormigo', 'Windurst Woods', 'H-13'], ['Cooking', 'Qhum Knaidjn', 'Windurst Waters', 'E-9']];
const CRAFT_NAMES = () => ({Smith: tw('Smithing'), Gold: tw('Goldsmithing'), Alchemy: tw('Alchemy'), Wood: tw('Woodworking'), Cloth: tw('Clothcraft'),
  Leather: tw('Leathercraft'), Bone: tw('Bonecraft'), Cooking: tw('Cooking')});
let cpMine = true;   // Bastok gear: only what your job can wear

const steps = list => `<ol class="steps">${list.map(([h, t]) => `<li><h3>${h}</h3>${t}</li>`).join('')}</ol>`;
// a table whose rows become cards on a phone: head cells, and rows of cells
const pointTable = (head, rows, cls = []) => `<div class="tbl"><table class="stack spark"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r, k) => `<tr class="${cls[k] || ''}">${r.map((c, j) => `<td data-l="${strip(head[j])}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const wiki = (page2, name) => `<a href="https://www.bg-wiki.com/ffxi/${page2}">${name}</a>`;

function cpGear() {
  const bit = 1 << gJob, byRank = new Map();
  for (const [rank, cp, place, id] of POINTS.cp) {
    if (!rank || (cpMine && !(ITEM(id).jobs & bit))) continue;
    if (!byRank.has(rank)) byRank.set(rank, {cp: new Set(), items: []});
    const row = byRank.get(rank);
    row.cp.add(cp);
    row.items.push(`${itemChip(id)} <span class="m">Lv ${ITEM(id).lv}${place === 1 ? ` · ${tw('1st')}` : place === 2 ? ` · ${tw('1st or 2nd')}` : ''}</span>`);
  }
  const ranks = [...byRank.keys()].sort((a, b) => a - b);
  return pointTable([tw('Bastok rank'), tw('Points each'), tw('Gear')],
    ranks.map(r => [`${r}${r === ME.rank ? ` <span class="tag h">${tw('Yours')}</span>` : ''}`, [...byRank.get(r).cp].sort((a, b) => b - a).map(n).join(' / '), `<span class="chiprow">${byRank.get(r).items.map(x => `<span>${x}</span>`).join('')}</span>`]),
    ranks.map(r => r > ME.rank ? 'later' : ''));
}

function drawPoints() {
  const cost = id => n(POINTS.cp.find(r => r[3] === id)[1]);
  const common = [
    [4182, tw('Get up where you fell when you are knocked out.')],
    [4181, tw('Go back to your Home Point.')],
    [15761, tx`+75% EXP, up to 10,000 bonus. Recharge: 100 points.`],
    [15762, tx`+50% EXP, up to 15,000 bonus. Recharge: 100 points. Free once from the fifth tutorial quest.`],
    [15763, tx`+50% EXP, up to 30,000 bonus. Recharge: 200 points.`],
    [15542, tw('A ring that warps you to an outpost.')],
    [28540, tw('A ring that warps you to your Home Point, again and again.')],
    [15541, tw('A second, dearer ring that warps you to an outpost.')]];

  const all = [
    [SPK(), tw('Records of Eminence objectives'), tx`Gear, skill books, items: ${TL('roe')} tab`],
    [tw('Login points'), tw('Logging in each day of the monthly campaign'), tx`That month's list: ${TL('login')} tab`],
    [tw('Conquest Points'), tw('Fighting with Signet on'), tw('EXP bands, warp rings, Bastok gear')],
    [tw('Guild Points'), tw('Handing a crafting guild what it asks for each day'), tw('Crafting gear and recipes')],
    [tw('Seals'), tw('Monster drops'), tw('Orbs that open fights with treasure')],
    [tw('Tabs'), tw('Training regimes'), tw('Buffs and warps, not items')]];

  const guildWhat = [
    ['200', W('Novice'), tw('HQ crystals')],
    ['8,000–40,000', W('Novice'), tw('Key items that open new recipes')],
    ['10,000', W('Novice'), tw("The guild's belt: synthesis support for a while")],
    ['70,000', W('Journeyman'), tw('A piece with +1 craft skill')],
    ['80,000', W('Craftsman'), tw("The guild's ring: +1% success, but no high quality results while worn")],
    ['100,000', W('Artisan'), tw("The guild's apron: +1 craft skill")],
    ['50,000–200,000', `${W('Artisan')} / ${W('Veteran')}`, tw('Mog House furniture and signs that bring a Moghancement')]];
  const crafts = CRAFT_NAMES();

  const orbs = [
    ['Cloudy Orb', 20, tx`Level 20: ${Z("Balga's Dais")}, ${Z('Waughroon Shrine')}, ${Z('Horlais Peak')}, ${Z('Ghelsba Outpost')}`, tw("Beastmen's Seals")],
    ['Sky Orb', 30, tx`Level ${30}`, tw("Beastmen's Seals")],
    ['Star Orb', 40, tx`Level ${40}`, tw("Beastmen's Seals")],
    ['Comet Orb', 50, tx`Level ${50}`, tw("Beastmen's Seals")],
    ['Moon Orb', 60, tx`Level ${60}`, tw("Beastmen's Seals")],
    ['Atropos / Clotho / Lachesis Orb', 30, tw('No level limit'), tw("Kindred's Seals")],
    ['Themis Orb', 99, tw('No level limit'), tw("Kindred's Seals")]];

  const tabs = [
    [tw('Sneak and Invisible'), 5], [tx`Reraise I, II, III`, '10 / 20 / 30'], [tx`Protect or Shell, 30 minutes`, 15],
    [tx`Regen or Refresh, 1 hour`, 20], [tx`Haste, 30 minutes`, 20], [tw('Warp to your Home Point or your nation'), 50],
    [tx`Field food for 30 minutes: Dried Meat (attack), Salted Fish (defence), Hard Cookie (MP), Instant Noodles (HP)`, 50]];

  $('pointsPane').innerHTML = `<h2>${tx`Other points: what else you can trade`}</h2>
  <p class="sub">${tx`${SPK()} are not the only thing a trial character can save up. These are the rest, with what each one buys.`}</p>
  ${pointTable([tw('Points'), tw('How you get them'), tw('What they buy')], all.map(([a, b, c]) => [`<b>${a}</b>`, b, c]))}
  ${jumps([['pt-cp', tw('Conquest Points')], ['pt-gp', tw('Guild Points')], ['pt-seal', tw('Seals')], ['pt-tab', tw('Tabs')], ['pt-no', tw('Not on the trial')]])}

  <h3 class="sec" id="pt-cp">${ic('points')}${tx`Conquest Points: EXP bands, warp rings and Bastok gear`}</h3>
  <p class="sub">${tx`Fighting with Signet on earns Conquest Points for your nation. Its overseers trade them for items, and for a set of Bastok gear at each rank.`}</p>
  ${steps([
    [tw('Get Signet'), tx`Before leaving town, ask a gate guard or an overseer: Rabid Wolf, I.M. (Bastok Markets E-11), Flying Axe, I.M. (Port Bastok L-7) or Crying Wind, I.M. (Bastok Mines H-10).`],
    [tw('Fight'), tx`A tenth of your EXP becomes points, ring bonus included: 200 EXP is 20 points. In a region your nation does not hold, half as much again.`],
    [tw('Spend them'), tx`Trade at the same overseers. See what you have: Main menu, Status, Currencies.`],
    [tw('Supply runs'), tx`Carrying supplies to an outpost pays points and opens a teleport to it, which then costs 10–150 points or 100–1,500 gil.`]])}
  ${pointTable([tw('Item'), tw('Points'), tw('What for')], common.map(([id, use]) => [itemChip(id), cost(id), use]))}
  <p class="cnt">${tx`This guide's own order: keep an EXP band charged, then the ${I(28540)}. Buy rank gear only where it beats what you wear.`}</p>
  <h3 style="margin-top:16px">${ic('gear')}${tx`Bastok gear by rank`}</h3>
  <p class="sub">${tx`Rows above Rank ${ME.rank}, your rank in My character, are faded. 1st: sold only while Bastok leads the Conquest. 1st or 2nd: while it is not last. It is counted again every week.`}</p>
  <div class="spctl"><label class="tg"><input type="checkbox" id="cpMine"${cpMine ? ' checked' : ''}>${tx`Only what ${JB(JOBS[gJob])} can wear`}</label></div>
  <div id="cpGear">${cpGear()}</div>

  <h3 class="sec" id="pt-gp">${ic('craft')}${tx`Guild Points: crafting gear and recipes`}</h3>
  <p class="sub">${tx`A crafting guild gives points for the item it asks for each day. They buy HQ crystals, crafting gear and key items that open more recipes. How to craft is on the ${TL('craft')} tab.`}</p>
  ${steps([
    [tw('Reach skill 28'), tx`A contract needs the rank of Novice in that craft. You can hold one guild's contract at a time.`],
    [tw('Join'), tx`Talk to the guild's Union Representative, in the table below.`],
    [tw("Hand in the day's item"), tx`A new item every day at midnight in Japan (3 pm UK time in winter), chosen by your rank, with a limit on the points.`],
    [tw('Changing guilds'), tx`Your points with the old guild stay. You can earn with the new one after the next midnight in Japan.`]])}
  ${pointTable([tw('Points'), tw('Rank needed'), tw('What they buy')], guildWhat)}
  ${pointTable([tw('Craft'), tw('Union Representative'), '10,000', '70,000', '80,000', '100,000'],
    GUILD_REPS.map(([key, who, zone, at]) => [`<b>${crafts[key]}</b>`, `${esc(who)}${SEP()}${Z(zone)} (${at})`, ...POINTS.guilds[key].map(itemChip)]))}
  <p class="cnt">${tx`The big rewards take many days. The wiki's list of trial limits doesn't mention guild points, but this is not checked on a trial account.`}</p>

  <h3 class="sec" id="pt-seal">${ic('trophy')}${tx`Seals: trade them for battle orbs`}</h3>
  <p class="sub">${tx`Beastmen's Seals and Kindred's Seals drop from monsters. Shami swaps a pile of them for an orb, which opens a special fight (BCNM) with a treasure chest at the end.`}</p>
  ${steps([
    [tw('Collect'), tx`Beat monsters that check as Easy Prey or higher. ${itemChip(1127)}: only from monsters of level 50 and up.`],
    [tw('Store'), tx`Give them to Shami in ${Z('Port Jeuno')} (H-8), who keeps them for you.`],
    [tw('Buy an orb'), tx`Ask Shami for the orb, then take it to one of its battlefields. One person's orb is enough.`],
    [tw('Fight'), tx`Lower orbs cap your level for the fight. These fights are made for three or more players.`]])}
  ${pointTable([tw('Orb'), tw('Seals'), tw('Seal type'), tw('Fight')], orbs.map(([orb, cost2, where, kind]) => [`<b>${W(orb)}</b>`, n(cost2), kind, where]))}
  <div class="note"><p>${tx`Keep 4 × ${I(1127)} for ${Q('Riding on the Clouds')}, the level 65 cap quest. The wiki doesn't clearly say whether ${TRUSTS_W()} can be called in these fights, and a trial character can't invite players, only join them. Try a cheap orb before saving for a dear one.`}</p></div>

  <h3 class="sec" id="pt-tab">${ic('terms')}${tx`Tabs: buffs and warps from a Field Manual`}</h3>
  <p class="sub">${tx`Training regimes pay tabs beside the EXP and gil, once per game day. A Field Manual trades them for effects, not items. The regimes are on the ${TL('camps')} tab.`}</p>
  ${pointTable([tw('What you get'), tw('Tabs')], tabs.map(([what, c]) => [what, String(c)]))}

  <h3 class="sec" id="pt-no">${ic('no')}${tx`Not on the trial`}</h3>
  <div class="tips">
    <div><h3>${ic('no')}${tx`Closed to trial accounts`}</h3><ul><li>${tx`Unity Accolades: trial accounts can't join Unity Concord`}</li><li>${tx`The Gobbie Mystery Box and the A.M.A.N. Trove: their keepers say they can't be used during the trial`}</li></ul></div>
    <div><h3>${ic('no')}${tx`Earned in expansion areas`}</h3><ul><li>${tx`Imperial Standing, Allied Notes, Cruor, Bayld and the like: the trial can't enter those areas`}</li></ul></div>
  </div>
  <p class="cnt">${tx`Sources: BG Wiki ${wiki('Conquest_Points', 'Conquest Points')}, ${wiki('Conquest_Points/Bastok_Items', 'Bastok rewards')}, ${wiki('Category:Guild_Points', 'Guild Points')}, ${wiki('Shami', 'Shami')}, ${wiki('Fields_of_Valor', 'Fields of Valor')} and ${wiki('Free_Trial', 'Free Trial')}, read 1 January 2027. Item stats and levels are from game data, not checked at the overseers.`}</p>`;
}
$('pointsPane').addEventListener('change', e => { if (e.target.id === 'cpMine') { cpMine = e.target.checked; $('cpGear').innerHTML = cpGear() } });

/* login campaign (December 2026, campaign 162) */
const PICKS = [
  [10187, 150, 'Must have', () => tx`The strongest magic damage ${TRUST()}: she magic-bursts skillchains and holds TP to 2,500 to close them. Fragile, so keep a tank. ${JB('Black Mage')} / ${JB('White Mage')}. Trade the cipher to Clarion Star.`, 1],
  [1127, 20, 'Must have', () => tx`Four seals (5 points each) for ${Q('Riding on the Clouds')}, the level 65 cap quest. Saves farming them later.`, 1, 4],
  [26164, 500, 'Good', () => tx`+150% EXP, up to 30,000 bonus per use, 3 uses that never recharge: up to 90,000 bonus EXP. Only one ring bonus works at a time (the Jubilee Ring stacks on top), so keep it for 60–75 while ${I(27556)} is on its 2-hour wait. See EXP rings in the ${TL('fast')} tab.`, 0],
  [10082, 10, 'Cheap', () => mountPic('Ixion', 'mtfloat') + tx`A mount to ride: a unicorn. It only makes you travel faster. Show this item to Mapitoto in ${Z('Upper Jeuno')} once you have the chocobo licence and the raptor: before that he does nothing with it. See the ${TL('mounts')} tab.`, 0],
  [10154, 10, 'Cheap', () => tx`A second tank: Rune Fencer / ${JB('Warrior')}. Builds hate fast and holds TP to close skillchains.`, 0],
  [10113, 10, 'Cheap', () => tx`${JB('Thief')} attacker who uses weapon skills as soon as she has TP.`, 0],
  [10118, 10, 'Cheap', () => tx`${JB('Monk')} / ${JB('Warrior')} attacker: weapon skills at 1,000 TP that lower the monster's defence.`, 0],
  [10134, 10, 'Optional', () => tx`Can't be hurt and raises magic attack, good beside ${SP('Shantotto II')} or ${SP('Adelheid')}. With only three slots she usually isn't worth one.`, 0],
  [10123, 10, 'Optional', () => tx`Can't be hurt and gives the party HP regen. Same problem: she takes a slot.`, 0]];
function drawLogin() {
  const spend = PICKS.slice(0, 4).reduce((t, p) => t + p[1], 0) + 18 * 10;   // + all 18 ten-point ciphers
  $('loginPane').innerHTML = `<h2>${tx`December login points: take ${SP('Shantotto II')}, Kindred's Seals and the Caliber Ring`}</h2>
  <p class="sub">${tx`The Repeat Login Campaign gives points for logging in each day. Spend them at the Greeter Moogle in Port Bastok (J-13). This list is for December 2026 (campaign 162); the rewards change every month.`}</p>
  <div class="tips">
    <div><h3>${ic('login')}${tx`Earning points`}</h3><ul><li>${tx`Days 1–14: 50 points a day. Day 15: 500. Day 16 on: 100 a day`}</li><li>${tx`Points come at midnight Japan time (3 pm in the UK in winter) when you log in or change area`}</li><li>${tx`Logging in every day from 12 December gives about 2,100 points by 4 January`}</li></ul></div>
    <div><h3>${ic('clock')}${tx`Dates`}</h3><ul><li>${tx`Earning ends 4 January 2027, 6:00 am PST`}</li><li>${tx`Exchange ends 11 January 2027, 6:59 am PST`}</li><li>${tx`Up to 700 points carry over to the next month; the rest are lost`}</li></ul></div>
    <div><h3>${ic('tip')}${tx`Check first`}</h3><ul><li>${tx`See your points: Main menu, Status, Currencies`}</li><li>${tx`The wiki doesn't say whether trial accounts get points. Talk to the Greeter Moogle once to see`}</li></ul></div>
  </div>
  <h3 style="margin-top:16px">${ic('gift')}${tx`Worth exchanging`}</h3>
  <div class="picks">${PICKS.map(([id, cost, tier, why, top, qty]) => `<div class="pk${top ? ' best' : ''}" data-item="${id}" tabindex="0">${icon(id, '')}<div><b>${I(id)}${qty ? ' ×' + qty : ''}</b><div><span class="tag${top ? ' h' : tier === 'Good' ? ' g' : ''}">${tw(tier)}</span></div></div><span class="cost">${n(cost)}<small>${tw('points')}</small></span><p>${why()}</p></div>`).join('')}</div>
  <div class="note"><h3>${tx`A plan for about 2,100 points`}</h3><p>${tx`${I(10187)}, 4 × ${I(1127)}, the ${I(26164)}, ${I(10082)} and all 18 ten-point ciphers cost ${n(spend)} points. The Trust tab says what each cipher's ${TRUST()} does. Keep up to 700 of the rest for January's list, since anything above 700 is lost.`}</p></div>
  <h3 style="margin-top:6px">${tx`Skip these on the trial`}</h3>
  <div class="tips">
    <div><ul><li>${tx`${I(26165)}: capacity points, which only matter at level 99`}</li><li>${tx`Level 1 costume weapons and clothes (Kyukoto, Yagyu Shortblade, Erudite's Staff, Arthro's Scepter, Denim Pants, Ilm Weskit, Troth, Glinting Shield): 1 damage or 1 defence`}</li></ul></div>
    <div><ul><li>${tx`Endgame items: Rem's Tale, Etched Memory, Codex of Etchings, Frayed Pouches, Alabaster Matter, Kupons, Kindred's Crests`}</li><li>${tx`Monster pop items (Honey Wine, Sweet Tea, Beastly and Savory Shank) for level 80+ fights`}</li></ul></div>
    <div><ul><li>${tx`Furniture, fishing bait and costumes`}</li><li>${tx`Beastmen's Seals: take Kindred's Seals directly instead of trading three for one`}</li></ul></div>
  </div>
  <p class="cnt">${tx`Source: BG Wiki, Repeat Login Campaign and the item and cipher pages, read 12 December 2026.`}</p>`;
}

/* trusts (checked against BG Wiki on 13 December 2026) */
// the normal way, no event: [name, job, role, what it does, stage]. How to get each one: HOW
const TRUSTS = [
  ['Naji', 'Warrior / Warrior', 'Attacker', 'Uses Provoke whenever he can. Uses weapon skills at 1,000 TP but does not try to skillchain.', 'Lv 5'],
  ['Valaineral', 'Paladin / Warrior', 'Tank', "Holds the monster's attention and cures himself. Your first tank.", 'Lv 5'],
  ['Mihli Aliapoh', 'White Mage', 'Healer', 'Cures anyone under half HP, the tank first, and removes status ailments.', 'Lv 5'],
  ['Tenzen', 'Samurai', 'Attacker', 'Holds TP until 1,500 to close a skillchain after your weapon skill.', 'Lv 5'],
  ['Adelheid', 'Scholar / Black Mage', 'Magic damage', 'Casts the storm the monster is weak to, nukes, and magic-bursts your skillchains.', 'Lv 5'],
  ['Joachim', 'Bard / White Mage', 'Support', 'Sings March (faster attacks) and Madrigal (accuracy), and cures.', 'Lv 5'],
  ['Excenmille', 'Paladin', 'Tank', 'Uses Sentinel and Flash to hold attention, and cures if there is no White Mage.', 'Lv 5'],
  ['Kupipi', 'White Mage', 'Healer', 'Cures, removes ailments first, and keeps Protect and Shell on you.', 'Lv 5'],
  ['Ayame', 'Samurai', 'Attacker', 'Holds TP until 3,000 to open a skillchain for you to close.', 'Rank 3'],
  ['Curilla', 'Paladin', 'Tank', 'A Paladin tank.', 'Rank 3'],
  ['Nanaa Mihgo', 'Thief', 'Attacker', 'A Thief attacker.', 'Rank 3'],
  ['Volker', 'Warrior', 'Attacker or tank', 'Tanks with Defender if no one else is tanking, otherwise attacks.', 'Rank 6'],
  ['Trion', 'Paladin / Warrior', 'Tank', 'A Paladin tank.', 'Rank 6'],
  ['Ajido-Marujido', 'Black Mage / Red Mage', 'Magic damage', 'Nukes.', 'Rank 6'],
  ['Iron Eater', 'Warrior', 'Attacker', 'A Warrior attacker.', 'Rank 6'],
  ['Shantotto', 'Black Mage', 'Magic damage', 'The original Shantotto, not Shantotto II.', 'Nine Trusts']];

// this month's login ciphers: [name, job, role, tier 0 take first / 1 useful / 2 rarely worth a slot, what it does]
const CIPHERS = [
  ['Shantotto II', 'Black Mage / White Mage', 'Magic damage', 0, 'The strongest magic-burst Trust. Fragile. 150 points; every other cipher is 10.'],
  ['Amchuchu', 'Rune Fencer / Warrior', 'Tank', 1, 'A second tank who builds hate fast; good against monsters that cast magic.'],
  ['Rughadjeen', 'Paladin', 'Tank', 1, 'Sentinel, and cures up to Cure IV and Raise: a tank who heals himself.'],
  ['Karaha-Baruha', 'White Mage / Summoner', 'Healer', 1, 'Cures, Protect, Shell and Haste. The least HP of the healers.'],
  ['Naja Salaheem', 'Monk / Warrior', 'Attacker', 1, "Weapon skills at 1,000 TP that lower the monster's defence and magic defence."],
  ['Lion', 'Thief', 'Attacker', 1, "Uses TP at once and stuns the monster's TP moves."],
  ['Rongelouts', 'Warrior', 'Attacker', 1, 'Warcry and Berserk; uses TP as soon as he has it.'],
  ['Lhe Lhangavo', 'Monk / Warrior', 'Attacker', 1, 'Provokes when you fall below half HP; holds TP to 2,000 for skillchains.'],
  ['Zeid', 'Dark Knight', 'Attacker', 1, 'Drains HP and stuns.'],
  ['Luzaf', 'Corsair / Ninja', 'Attacker', 1, 'Fights and shoots; holds TP to 2,500 to open skillchains.'],
  ['Najelith', 'Ranger', 'Ranged', 1, 'Stays back and shoots; closes skillchains at about 1,500 TP.'],
  ['Robel-Akbel', 'Black Mage / Summoner', 'Magic damage', 1, 'Nukes, Stun, and magic-bursts skillchains. Stands still.'],
  ['Teodor', 'Black Mage / Dark Knight', 'Magic damage', 1, "Magic-bursts only. Healers' cures don't work on him."],
  ['Abenzio', 'Monk / Warrior', 'Attacker', 2, 'Paralyses, silences and stuns, but never skillchains.'],
  ['Darrcuiln', 'Warrior / Red Mage', 'Attacker', 2, 'A beast that bites and roars. Lots of HP.'],
  ['Sakura', 'Geomancer / Bard', 'Support', 2, "Can't be hurt. An aura of HP regen for the party."],
  ['Star Sibyl', 'Geomancer / Bard', 'Support', 2, "Can't be hurt. An aura of magic attack and magic accuracy."],
  ['Kuyin Hathdenna', 'Geomancer / Bard', 'Support', 2, "Can't be hurt. An aura of accuracy."],
  ['Brygid', 'Geomancer / Bard', 'Support', 2, "Can't be hurt. An aura of defence."]];
const TIER = ['Take first', 'Useful', 'Rarely worth a slot'];

// a Trust's jobs, such as 'Paladin / Warrior'
const jobsText = j => page !== 'en' ? j.split(' / ').map(JBP).join(' / ') : esc(j);
// strongest first within each role: [role, [[name, why, 1 = a source says so]]]. Sources: BG Wiki's New Player Leveling
// Guide and Trust pages, and the damage test below; the rest is this guide's own order from what each Trust does.
const STRENGTH = [
  ['Tank', [
    ['Valaineral', "The tank BG Wiki's new-player guide starts you with; strong at low levels", 1],
    ['Amchuchu', "BG Wiki's guide calls her a good tank; builds hate fast and stands up to magic", 1],
    ['Rughadjeen', 'A Paladin who also cures himself, up to Cure IV', 0],
    ['Trion', 'A Paladin / Warrior tank', 0],
    ['Excenmille', 'Holds the monster with Sentinel and Flash, and attacks', 0],
    ['Curilla', "Doesn't use Provoke, so she loses the monster more often (BG Wiki)", 1]]],
  ['Healer', [
    ['Kupipi', "The better healer than Mihli Aliapoh, says BG Wiki's guide; keeps Protect and Shell up", 1],
    ['Mihli Aliapoh', '"An okay starting healer" (BG Wiki\'s guide)', 1],
    ['Karaha-Baruha', 'Also casts Haste, but has the least HP of the healers', 0]]],
  ['Magic damage', [
    ['Shantotto II', '"The best damage-dealing trust in the game, and it\'s not close" (BG Wiki\'s guide)', 1],
    ['Ajido-Marujido', 'A Black Mage / Red Mage nuker', 0],
    ['Robel-Akbel', 'Nukes, Stun, and magic-bursts skillchains', 0],
    ['Adelheid', 'Storms and magic bursts', 0],
    ['Shantotto', 'The original Black Mage Shantotto', 0],
    ['Teodor', "Bursts only, and healers can't cure him", 0]]],
  ['Melee', [
    ['Tenzen', 'The most damage in the test above: 65 per second at level 99', 1],
    ['Naja Salaheem', "Her weapon skill lowers the monster's defence and magic defence", 0],
    ['Lion', 'Uses TP at once and stuns monster moves', 0],
    ['Rongelouts', 'Warcry and Berserk; uses TP at once', 0],
    ['Naji', '35 per second in the same test', 1],
    ['Ayame', '33 per second in the same test: she holds TP to 3,000', 1],
    ['Zeid', 'Drains HP and stuns', 0],
    ['Iron Eater', 'A Warrior attacker', 0],
    ['Volker', 'Attacks, or tanks with Defender when no one else does', 0],
    ['Lhe Lhangavo', 'Provokes when your HP falls below half', 0],
    ['Luzaf', "Good at closing skillchains (BG Wiki's guide)", 1],
    ['Nanaa Mihgo', 'A Thief attacker', 0],
    ['Abenzio', 'Paralyses and silences, but never skillchains', 0],
    ['Darrcuiln', 'A beast that bites and roars', 0]]],
  ['Ranged', [
    ['Najelith', 'Shoots from range and closes skillchains', 0]]],
  ['Support', [
    ['Joachim', 'Songs for attack speed and accuracy, and cures', 0],
    ['Star Sibyl', "A magic attack aura: good beside Shantotto II. Can't be hurt", 0],
    ['Kuyin Hathdenna', "An accuracy aura. Can't be hurt", 0],
    ['Sakura', "An HP regen aura. Can't be hurt", 0],
    ['Brygid', "A defence aura. Can't be hurt", 0]]]];
// name -> [role, place in it, order over all roles]
const RANK = new Map(STRENGTH.flatMap(([role, list]) => list.map(([nm], k) => [nm, role, k + 1])).map(([nm, role, k], i) => [nm, [role, k, i]]));
const byRank = (a, b) => RANK.get(a)[2] - RANK.get(b)[2];
const rankTag = nm => { const [role, k] = RANK.get(nm); return `<span class="tag${role === 'Tank' || role === 'Healer' ? ' g' : ''}" data-tip="${tx`Strength: number ${k} of the ${tw(role).toLowerCase()} Trusts on this page`}">${tw(role)} #${k}</span>` };

// three to call, per job (same order as JOBS): [without the event, with December's ciphers, why]
const TEAMS = [
  [['Valaineral', 'Mihli Aliapoh', 'Tenzen'], ['Valaineral', 'Mihli Aliapoh', 'Shantotto II'], 'You attack; she bursts your skillchains'],
  [['Valaineral', 'Mihli Aliapoh', 'Tenzen'], ['Valaineral', 'Mihli Aliapoh', 'Shantotto II'], 'You attack; she bursts your skillchains'],
  [['Valaineral', 'Tenzen', 'Adelheid'], ['Valaineral', 'Tenzen', 'Shantotto II'], 'You heal, so no healer slot; two damage dealers'],
  [['Valaineral', 'Mihli Aliapoh', 'Tenzen'], ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], 'You are the magic damage. Tenzen makes skillchains for you to burst'],
  [['Valaineral', 'Tenzen', 'Adelheid'], ['Valaineral', 'Tenzen', 'Shantotto II'], 'You heal from about level 14; before that call Mihli Aliapoh too'],
  [['Valaineral', 'Mihli Aliapoh', 'Tenzen'], ['Valaineral', 'Mihli Aliapoh', 'Shantotto II'], 'Trick Attack behind Valaineral; she bursts your weapon skills'],
  [['Mihli Aliapoh', 'Tenzen', 'Adelheid'], ['Mihli Aliapoh', 'Tenzen', 'Shantotto II'], 'You tank, so both other slots deal damage'],
  [['Valaineral', 'Mihli Aliapoh', 'Tenzen'], ['Valaineral', 'Mihli Aliapoh', 'Shantotto II'], 'You attack; she bursts your skillchains'],
  [['Valaineral', 'Mihli Aliapoh', 'Tenzen'], ['Valaineral', 'Mihli Aliapoh', 'Shantotto II'], 'Your pet adds the damage'],
  [['Valaineral', 'Mihli Aliapoh', 'Tenzen'], ['Valaineral', 'Mihli Aliapoh', 'Shantotto II'], 'Your songs make all three stronger'],
  [['Valaineral', 'Mihli Aliapoh', 'Tenzen'], ['Valaineral', 'Mihli Aliapoh', 'Shantotto II'], 'Stand back and shoot while Valaineral holds it']];

// where and how to get each Trust, as numbered boxes (BG Wiki's quest pages, read 31 December 2026 and 1 January 2027)
const alterEgo = nm => page === 'ja' ? `フェイス：${D.terms['spells:' + nm]}` : `Alter Ego: ${nm}`;
const payFor = (prev, objective) => () => [[tx`Call ${SP(prev)}`, tw('Outside town'), tx`First take the objective "${objective ? word(objective) : esc(alterEgo(prev))}": the call pays the cipher`], STAR(tw('Trade the cipher: the Trust is yours'))];
const GOTIT = () => tw('You get the Trust');
const HOW = {
  Naji: () => [STAR(tx`You get the ${KI('Blue institute card')}`), [SP('Naji'), spot('Metalworks', 'J-8'), tw('He teaches you to call him')],
    [tx`Call ${SP('Naji')}`, tx`${Z('South Gustaberg')} or ${Z('North Gustaberg')}`, tw('Only your first Trust quest needs this')], [SP('Naji'), spot('Metalworks', 'J-8'), tw('You get the permit. Done')]],
  Valaineral: payFor('Naji', 'Call Forth an Alter Ego'), 'Mihli Aliapoh': payFor('Valaineral'), Tenzen: payFor('Mihli Aliapoh'), Adelheid: payFor('Tenzen'), Joachim: payFor('Adelheid'),
  'Shantotto II': () => [['Greeter Moogle', spot('Port Bastok', 'J-13'), tx`Exchange ${150} login points for the cipher`], STAR(tw('Trade the cipher: the Trust is yours'))],
  Excenmille: () => [['Gondebaud', spot("Southern San d'Oria", 'L-6'), tx`You get the ${KI('Red institute card')}`], [SP('Excenmille'), spot("Northern San d'Oria", 'D-9'), tx`You get the permit and the Trust. Done`]],
  Kupipi: () => [['Wetata', spot('Windurst Woods', 'G-10'), tx`You get the ${KI('Green institute card')}`], [SP('Kupipi'), spot('Heavens Tower'), tx`Go in from ${Z('Windurst Walls')}. You get the permit and the Trust. Done`]],
  Ayame: () => [[SP('Ayame'), spot('Metalworks', 'K-7'), GOTIT()]],
  Curilla: () => [[SP('Curilla'), spot("Chateau d'Oraguille", 'I-9'), GOTIT()]],
  'Nanaa Mihgo': () => [[SP('Nanaa Mihgo'), spot('Windurst Woods', 'J-3'), tx`Talk until ${Q("Mihgo's Amigo")} starts`], [tw('4 Yagudo Necklaces'), tx`${Z('Giddeus')} or ${Z('Tahrongi Canyon')}`, tw('Drops from Yagudo')],
    [SP('Nanaa Mihgo'), spot('Windurst Woods', 'J-3'), tw('Trade the 4 necklaces. Then talk again: you get the Trust')]],
  Volker: () => [['Lucius', spot('Metalworks', 'I-9'), GOTIT()]],
  Trion: () => [["Door: Prince Royal's Room", spot("Chateau d'Oraguille", 'H-7'), tw('Examine the door: you get the Trust')]],
  'Ajido-Marujido': () => [['Apururu', spot('Windurst Woods', 'H-9'), GOTIT()]],
  'Iron Eater': () => [[SP('Iron Eater'), spot('Metalworks', 'J-8'), GOTIT()]],
  Shantotto: () => [[SP('Shantotto'), spot('Windurst Walls', 'K-7'), tx`Starts ${Q('Curses, Foiled A-Golem!?')}`], ['Torino-Samarino', spot('Beaucedine Glacier', 'I-7'), tw("In the tower. Talk twice: you get Shantotto's new spell")],
    [tw('The north-west Cermet Door'), spot("Fei'Yin", 'F-6'), tw('In the basement. On the way kill as little as you can: too many kills break the spell')], [SP('Shantotto'), spot('Windurst Walls', 'K-7'), tw('Finishes the quest. Then talk again: you get the Trust')]]
};
// the walk from Bastok to the two other nations
const ROADS = {
  Excenmille: ['South Gustaberg', 'North Gustaberg', 'Konschtat Highlands', 'Valkurm Dunes', 'La Theine Plateau', 'West Ronfaure', "Southern San d'Oria"],
  Kupipi: ['South Gustaberg', 'North Gustaberg', 'Konschtat Highlands', 'Valkurm Dunes', 'Selbina', 'Mhaura', 'Buburimu Peninsula', 'Tahrongi Canyon', 'East Sarutabaruta', 'Windurst Woods']};
const trustInfo = nm => { const t = TRUSTS.find(x => x[0] === nm); if (t) return {job: t[1], does: t[3], when: t[4]}; const c = CIPHERS.find(x => x[0] === nm); return {job: c[1], does: c[4], when: ''} };
// one Trust as a card: portrait, place in the strength list, what it does, what it needs, and how to get it
function trustCard(nm, road) {
  const {job, does, when: stage} = trustInfo(nm), {state} = Logic.trustState(nm, ME, bestLevel());
  return `<article class="nat${state === 'have' ? ' got' : state === 'locked' ? ' locked' : ''}">
      <div class="who">${pic('trust', nm, 'av l')}<div><h3>${SP(nm)} ${rankTag(nm)}</h3><p class="meta">${stage ? `<span class="tag" data-tip="${tx`When you can get it`}">${tw(stage)}</span>` : ''}${jobsText(job)}</p>${haveBtn(nm)}</div></div>
      <p>${tw(does)}</p>
      <div>${needBlock(nm)}</div>
      ${boxes(HOW[nm]())}
      ${road ? `<h4>${tx`Walk from Bastok`}</h4><ol class="road">${road.map(roadStop).join('')}</ol>` : ''}
    </article>`;
}
const trustCards = names => cards(names.map(nm => trustCard(nm)));
// a zone on a walking route, with the monster levels of its Field Manual pages (towns have none)
function roadStop(z) {
  const r = REG.filter(x => x.z === z), lo = Math.min(...r.map(x => x.lo)), hi = Math.max(...r.map(x => x.hi));
  return `<li${r.length && lo >= 7 ? ' class="hard"' : ''}>${Z(z)}${r.length ? `<small>${tx`Lv ${lo}–${hi}`}</small>` : ''}${z === 'Mhaura' ? `<small>${tx`boat, 100 gil`}</small>` : ''}</li>`;
}
function nationCards() {
  return cards(Object.entries(ROADS).map(([nm, road]) => trustCard(nm, road))) + tipRow([
    [tx`Best time: Mission 2-3`, tx`The red zones have monsters far stronger than level 5. Mission 2-3 takes you to both nations anyway, so get both ${TRUSTS_W()} on that trip.`],
    [tx`Save the walk back`, tx`Touch the Home Point and Survival Guide in each city, so you can teleport there next time.`],
    [tx`Skipped ${Q('Trust: Bastok')}?`, tx`Then your first of these two quests has one more part: call the new ${TRUST()} in ${Z('West Ronfaure')} or ${Z('East Ronfaure')} (${SP('Excenmille')}), or in ${Z('West Sarutabaruta')} or ${Z('East Sarutabaruta')} (${SP('Kupipi')}), then talk to the same person again.`]]);
}

// per step of the order: [id, the Trusts it gives, can you do it now]
const ORDERMETA = () => [['tr:bastok', ['Naji'], level >= 5], ['tr:roe', ROE5, hasT('Naji')], ['tr:login', ['Shantotto II'], hasT('Naji')],
  ['tr:nations', ['Excenmille', 'Kupipi'], level >= 5],
  ['tr:r3', ['Ayame', 'Curilla', 'Nanaa Mihgo'], ME.rank >= 3], ['tr:r6', ['Volker', 'Trion', 'Ajido-Marujido', 'Iron Eater'], ME.rank >= 6],
  ['tr:nine', ['Shantotto'], hasAll(NINE)]];
const haveBtn = nm => `<button type="button" class="tchip" data-trust="${esc(nm)}" aria-pressed="${hasT(nm)}">${hasT(nm) ? tw('Have it') : tw('I have it')}</button>`;
// what a Trust needs, each marked against My character: below a need the NPC or door gives nothing and says nothing
const NEED_TEXT = {
  level: v => tx`Level ${v}`,
  rank: v => tx`Rank ${v} in any nation (finish Mission ${v === 3 ? '2-3' : '5-2'})`,
  trust: v => ({Naji: tx`${Q('Trust: Bastok')} done`, Excenmille: tx`${Q("Trust: San d'Oria")} done`, Kupipi: tx`${Q('Trust: Windurst')} done`})[v] || tx`${SP(v)} learned`,
  nine: v => tx`The nine nation Trusts (you have ${v.filter(hasT).length} of 9)`,
  do: v => v === 'amigo' ? tx`The quest ${Q("Mihgo's Amigo")}`
    : v === 'fame' ? tx`Windurst fame 4`
    : tx`The quest ${Q('Curses, Foiled A-Golem!?')} (level 10 or higher)`
};
const needList = needs => `<ul class="needs">${needs.map(n => `<li class="${n.ok === null ? 'todo' : n.ok ? 'yes' : 'no'}">${NEED_TEXT[n.kind](n.value)}</li>`).join('')}</ul>`;
const bestLevel = () => Math.max(level, ...ME.jobs);
function needBlock(nm) {
  const {state, needs} = Logic.trustState(nm, ME, bestLevel());
  if (state === 'have') return `<p class="state have">${tx`✓ You have it`}</p>`;
  return `<p class="state ${state}">${state === 'now' ? tx`You can get it now` : tx`Not yet. Needs:`}</p>${needList(needs)}`;
}
// the rank beside a name in the strength list, red while yours is lower
function rankMark(nm) {
  const r = Logic.TRUST_NEEDS[nm]?.find(n => n[0] === 'rank')?.[1];
  return r ? ` <span class="tag${ME.rank < r ? ' h' : ''}">${tx`Rank ${r}`}</span>` : '';
}
function drawTrust() {
  // [when, what to do (the Now tab shows it too), cards]
  const order = [
    [tw('Lv 5'), tx`<b>${Q('Trust: Bastok')}.</b> Do this first: Clarion Star in Port Bastok (K-7) starts it. Every cipher is traded to Clarion Star too, and is taken only once this quest is done.`, trustCards(['Naji'])],
    [tw('Lv 5'), tx`<b>The ${ROE()} chain.</b> Five ${TRUSTS_W()} in a row: calling each one pays the cipher for the next. Begin with the objective "Call Forth an Alter Ego" in Tutorial, Basics, then call ${SP('Naji')} outside town.`, trustCards(ROE5)],
    [tw('Lv 5'), tx`<b>December's login ciphers.</b> Exchange them at the Greeter Moogle in Port Bastok (J-13) and trade them to Clarion Star. Take ${SP('Shantotto II')} first.`,
      trustCards(['Shantotto II']) + tipRow([[tw('Below level 5?'), tw('Points come at any level, so you can collect ciphers now and trade them once you have the permit.')], [tw('The other 18'), tw('They cost 10 points each. The table below covers all 19.')]])],
    [tw('Lv 5'), tx`<b>The other two nations.</b> ${SP('Excenmille')} (a tank) and ${SP('Kupipi')} (a healer). With ${Q('Trust: Bastok')} done, each is just two conversations: nothing to fight and no ${TRUST()} to call.`, nationCards()],
    [tw('Rank 3'), tx`<b>After Mission 2-3.</b> ${SP('Ayame')}, ${SP('Curilla')} and ${SP('Nanaa Mihgo')}. Each needs Rank 3 in any nation: below it you get nothing, with no message.`, trustCards(['Ayame', 'Curilla', 'Nanaa Mihgo'])
      + tipRow([[tx`${Q("Mihgo's Amigo")} won't start?`, tw('Finish any other quest you have open with her first: from Thief level 40 she may start The Tenshodo Showdown instead.')]])],
    [tw('Rank 6'), tx`<b>After Mission 5-2 (The Shadow Lord).</b> ${SP('Volker')}, ${SP('Trion')} and ${SP('Ajido-Marujido')} need Rank 6 in any nation: below it you get nothing, with no message. ${SP('Iron Eater')} comes last.`, trustCards(['Volker', 'Trion', 'Ajido-Marujido', 'Iron Eater'])],
    [tw('Nine Trusts'), tx`<b>The original ${SP('Shantotto')}.</b> Get the nine nation ${TRUSTS_W()}, then do her quest in Windurst Walls (K-7). It needs level 10 or higher and Windurst fame 4.`,
      `<h4>${tx`The nine: you have ${NINE.filter(hasT).length}`}</h4><div class="tchips">${NINE.map(nm => `<button type="button" class="tchip" data-trust="${esc(nm)}" aria-pressed="${hasT(nm)}">${pic('trust', nm, 'av s')}${SP(nm)}</button>`).join('')}</div>` + trustCards(['Shantotto'])]];
  NOWDATA.order = order;
  const job = JOBS[gJob], mine = TEAMS[gJob];
  const row = (i, team) => `<tr><td data-l="${tx`Job`}"><b>${JB(JOBS[i])}</b>${i === gJob ? ` <span class="tag h">${tw('Your job')}</span>` : ''}</td><td data-l="${tx`No event`}">${team[0].map(SPH).join(SEP())}</td><td data-l="${tx`With ciphers`}">${team[1].map(SPH).join(SEP())}</td><td data-l="${tx`Why`}">${tw(team[2])}</td></tr>`;
  $('trustPane').innerHTML = `<h2>${tx`${TRUST()}: get them in this order, then call your best three`}</h2>
  <p class="sub">${tx`${TRUST()} magic calls NPC party members, and the trial lets you call three at once. Everything starts at level 5 with ${Q('Trust: Bastok')}. Five more come from ${ROE()} straight away. After that, Bastok missions unlock more at Rank 3 and Rank 6, and the monthly login campaign adds ciphers.`}</p>
  <h3 style="margin-top:16px">${ic('list')}${tx`The order to get them`}</h3>
  ${stepList(order.map(([lv, how, more = ''], k) => { const [id, ts, need] = ORDERMETA()[k], done = hasAll(ts);
    return {id, label: esc(lv), body: `<p>${how}</p>${more}`, pv: how, side: `<span class="tag g">${tx`Gives`}</span>${ts.map(SPH).join(SEP())}`, done, need, check: true, mark: on => setList(ME.trusts, ts, on)} }))}
  <div class="note"><h3>${ic('login')}${tx`Without the login event`}</h3><p>${tx`Every step above except the login ciphers is the normal way, and needs no event. The ciphers in the table below have no quest. Their Trusts come only from the monthly login campaign, or from Mog Pell items, which I haven't checked for the trial. The list changes every month. Ciphers such as ${SP('Shantotto II')} come back from time to time, but not on a fixed date.`}</p></div>
  <div class="tips">
    <div><h3>${ic('no')}${tx`Not on the trial`}</h3><ul><li>${tx`${SP('Halver')} and ${SP('Semih Lafihna')}: in Bastok Mission 2-3 their ciphers are given only from Rhapsodies mission 1-6, and the trial stops at 1-4, so talking to ${SP('Halver')} or ${SP('Kupipi')} gives nothing. With the full game, get both after Rhapsodies 1-7`}</li><li>${tx`Prishe, Ulmia, Cherukiki and Shikaree Z: Chains of Promathia missions`}</li><li>${tx`Zazarg, Gadalar and the other Aht Urhgan Trusts, and the Ark Angels`}</li><li>${tx`Klara, Rainemard, Romaa Mihgo and Excenmille (S): Wings of the Goddess quests`}</li><li>${tx`Unity, Domain Invasion and Mog Garden Trusts`}</li></ul></div>
    <div><h3>${ic('no')}${tx`Possible, but not worth it`}</h3><ul><li>${tx`${SP('Maat')}: beat ${Q('Shattering Stars')} on six different jobs, so six jobs to 70`}</li></ul></div>
    <div><h3>${ic('chart')}${tx`Rank and level`}</h3><ul><li>${tx`Rank 3 comes when Bastok Mission 2-3 is done, Rank 6 when Mission 5-2 is done`}</li><li>${tx`Keep doing missions as you level: the ${TL('caps')} tab needs Rank 4 by level 56 anyway`}</li><li>${tx`A ${TRUST()} always has your level, so one you get late is as strong as an early one`}</li></ul></div>
  </div>
  <h3 style="margin-top:18px">${ic('me')}${tx`What suits you: ${JB(job)}`}</h3>
  <p class="sub">${tx`Call ${mine[1].map(SPH).join(SEP())}. Without ${SP('Shantotto II')}, call ${mine[0].map(SPH).join(SEP())}. ${tw(mine[2])}. Change your job in My character, at the top.${ME.trusts.length ? tw(' Faded names are Trusts you don\'t have yet.') : ''}`}</p>
  <div class="tbl"><table class="stack"><thead><tr><th>${tx`Job`}</th><th>${tx`Without the event`}</th><th>${tx`With December's ciphers`}</th><th>${tx`Why`}</th></tr></thead><tbody>
    ${row(gJob, mine)}${TEAMS.map((team, i) => i === gJob ? '' : row(i, team)).join('')}</tbody></table></div>
  <div class="tips">
    <div><h3>${ic('people')}${tx`Swaps later on`}</h3><ul><li>${tx`From Rank 6, ${SP('Volker')} can stand in for ${SP('Valaineral')}: he tanks with Defender`}</li><li>${tx`${SP('Amchuchu')} or ${SP('Rughadjeen')} from the login list are a second tank if ${SP('Valaineral')} keeps dying`}</li><li>${tx`${SP('Karaha-Baruha')} also casts Haste, but has less HP than ${SP('Mihli Aliapoh')}`}</li></ul></div>
    <div><h3>${ic('people')}${tx`One rule for three slots`}</h3><ul><li>${tx`A tank, a healer and one more damage dealer`}</li><li>${tx`If you tank or heal yourself, give that slot to another damage dealer`}</li><li>${tx`The Geomancer ciphers can't be hurt, but their auras rarely beat a third fighter`}</li></ul></div>
  </div>
  <div class="note"><h3>${ic('fast')}${tx`The burst team: a skillchain, then ${SP('Shantotto II')}`}</h3><p>${tx`You or ${SP('Tenzen')} use a weapon skill, the other closes it into a skillchain, and ${SP('Shantotto II')} magic-bursts it. She can also close a skillchain herself. As ${JB(job)}, call ${mine[1].map(SP).join(SEP())}: ${tw(mine[2]).charAt(0).toLowerCase() + tw(mine[2]).slice(1)}. See the ${TL('job')} tab.`}</p></div>
  <div class="tips">
    <div><h3>${ic('trust')}${tx`Call them`}</h3><ul><li>${tx`Main menu, Magic, ${TRUST()}, then choose one. Or type <code>/ma "${SPR('Valaineral')}" &lt;me&gt;</code>`}</li><li>${tx`Call them outside town, before you attack: you can't call one once a monster is attacking you`}</li><li>${tx`The spell costs no MP and takes 3 seconds. Each one can be recast every 4 minutes; the timer resets when you change areas`}</li></ul></div>
    <div><h3>${ic('gear')}${tx`Make them fight`}</h3><ul><li>${tx`They only attack a monster after you have hit it, even if you are a mage`}</li><li>${tx`Let the tank hit first, then attack: the monster stays on the tank`}</li><li>${tx`Only the party leader can call them, and you can't have two of the same one`}</li></ul></div>
    <div><h3>${ic('chart')}${tx`Keep them strong`}</h3><ul><li>${tx`A ${TRUST()} has your level from when it was called. After a level up, send them home and call them again`}</li><li>${tx`Send all home: <code>/refa all</code>. One: target it and type <code>/returntrust</code>`}</li><li>${tx`If a player joins a full party, all of them are sent home`}</li></ul></div>
  </div>
  <h3 style="margin-top:16px">${ic('key')}${tx`One key for all three: a macro`}</h3>
  <p class="sub">${tx`Open the macro menu from the main menu, pick an empty slot and type these lines. Then press it with Ctrl or Alt and the number.`}</p>
  <pre>${mine[1].map(nm => `/ma "${SPR(nm)}" &lt;me&gt;`).join('\n/wait 5\n')}</pre>
  <h3 style="margin-top:16px">${ic('chart')}${tx`Which ${TRUST()} deals the most damage`}</h3>
  <p class="sub">${tx`Damage per second at level 99 against Greater Colibri, with ${SP('Joachim')} in the party: one player's test in ${REDDIT()}. The stronger ones in that test need Unity or Rhapsodies, which the trial can't use.`}</p>
  <ul class="dps">${[['Tenzen', 65], ['Naji', 35], ['Ayame', 33], ['Valaineral', 30], ['Excenmille', 26], ['Mihli Aliapoh', 21]].map(([t, v]) => `<li><span>${SP(t)}</span><span class="t"><i style="width:calc((100% - 40px)*${v / 65})"></i>${v}</span></li>`).join('')}</ul>
  <div class="tips">
    <div><h3>${tx`${SP('Tenzen')} is your best attacker`}</h3><ul><li>${tx`He uses weapon skills freely and closes skillchains`}</li><li>${tx`${SP('Ayame')} often holds her TP to 3,000 or never uses it, so she did less damage`}</li></ul></div>
    <div><h3>${ic('spell')}${tx`Keep them topped up`}</h3><ul><li>${tx`When the party is at full HP and the ${TRUST()} match your level, ${SP('Joachim')} sings for attack speed and accuracy instead of healing songs`}</li><li>${tx`Recall them after each level up`}</li></ul></div>
    <div><h3>${ic('no')}${tx`Send one home`}</h3><ul><li>${tx`<code>/refa</code> and the name with no spaces, for example <code>/refa valaineral</code>, then call a new one`}</li><li>${tx`<code>/refa all</code> sends all of them home`}</li></ul></div>
  </div>
  <h3 style="margin-top:18px">${ic('trophy')}${tx`Strongest first, by role`}</h3>
  <p class="sub">${tx`Compare ${TRUSTS_W()} within a role: a tank and a nuker do different jobs. Lines marked * follow a source: BG Wiki's <a href="https://www.bg-wiki.com/ffxi/New_Player_Leveling_Guide">New Player Leveling Guide</a>, its Trust pages, or the damage test above. The rest is this guide's own order from what each one does. Faded names are ones you don't have yet.`}</p>
  <div class="tips">${STRENGTH.map(([role, list]) => `<div><h3>${tw(role)}</h3><ol class="rank">${list.map(([nm, why, src]) => `<li><b>${pic('trust', nm)}${SPH(nm)}</b>${src ? '<small> *</small>' : ''}${rankMark(nm)}<span class="meta">${tw(why)}</span></li>`).join('')}</ol></div>`).join('')}</div>
  <h3 style="margin-top:18px">${ic('gift')}${tx`December's login ciphers: all 19`}</h3>
  <p class="sub">${tx`Campaign 162: exchange by 11 January 2027. All 18 ten-point ciphers cost 180 points together, so take them all with ${SP('Shantotto II')} and choose your three later. Most wiki notes describe them at level 99; at your level they use only what that level allows.`}</p>
  <p class="sub">${tx`Every cipher needs:`}</p>${needList([{kind: 'trust', value: 'Naji', ok: hasT('Naji')}])}
  <div class="tbl"><table class="stack"><thead><tr><th>${TRUST()}</th><th>${tx`Job`}</th><th>${tx`Role`}</th><th>${tx`Worth it`}</th><th>${tx`What it does`}</th><th>${tx`Have`}</th></tr></thead><tbody>
    ${CIPHERS.slice().sort((a, b) => byRank(a[0], b[0])).map(([nm, j, role, tier, does]) => `<tr><td data-l="${strip(TRUST())}"><b>${pic('trust', nm)}${SP(nm)}</b></td><td data-l="${tx`Job`}">${jobsText(j)}</td><td data-l="${tx`Role`}">${rankTag(nm)}</td><td data-l="${tx`Worth it`}"><span class="tag${tier === 0 ? ' h' : tier === 1 ? ' g' : ''}">${tw(TIER[tier])}</span></td><td data-l="${tx`Does`}">${tw(does)}</td><td data-l="${tx`Have`}">${haveBtn(nm)}</td></tr>`).join('')}</tbody></table></div>
  <h3 style="margin-top:18px">${ic('trust')}${tx`Every ${TRUST()} you can get on the trial without the event, strongest first`}</h3>
  <p class="sub">${tx`✓ and ✗ are checked against My character: set your rank at the top and press "I have it" on each Trust you have. When something is missing, the NPC or door gives nothing, with no message. Conditions from BG Wiki, read 31 December 2026.`}</p>
  <div class="grid">${TRUSTS.map(t => t[0]).sort(byRank).map(nm => trustCard(nm)).join('')}</div>
  <p class="cnt">${tx`Sources, read 13 December 2026: BG Wiki <a href="https://www.bg-wiki.com/ffxi/BGWiki:Trusts">Trust list</a>, <a href="https://www.bg-wiki.com/ffxi/Trust:_Bastok">Trust: Bastok</a>, <a href="https://www.bg-wiki.com/ffxi/Trust:_San_d%27Oria">Trust: San d'Oria</a>, <a href="https://www.bg-wiki.com/ffxi/Trust:_Windurst">Trust: Windurst</a>, <a href="https://www.bg-wiki.com/ffxi/Records_of_Eminence">Records of Eminence</a>, <a href="https://www.bg-wiki.com/ffxi/Repeat_Login_Campaign">Repeat Login Campaign</a> and each cipher's page. The wiki doesn't say whether trial accounts earn login points; its <a href="https://www.bg-wiki.com/ffxi/Free_Trial">Free Trial</a> page says trial players can take part in events and quests.`}</p>`;
}

/* faster fights */
// EXP rings on BG Wiki (13 December 2026): [name, bonus, cap, uses, reuse, how to get]
// [key, item id or name, bonus, cap, uses, reuse, how to get]
// the Adventurer Gratitude Campaign gives the Jubilee Ring until 31 January 2027, 6:59 am PST
const JUBILEE_END = Date.UTC(2027, 0, 31, 14, 59);
const RINGS = [
  ['jubilee', 27593, '+50%, stacks', 'No limit', 'Never used up', 'None: always on while worn', () => tx`Log in once between 21 December 2026 and 31 January 2027 (Adventurer Gratitude Campaign): it arrives in your items by itself. The wiki doesn't say whether trial accounts get it. Also doubles combat and magic skill gains`],
  ['echad', 27556, '+150%', '30,000', 'No limit', '2 hours', () => tx`Tenth tutorial quest: unlock a support job (level 18), then talk to Gulldago in Bastok Markets (D-11)`],
  ['caliber', 26164, '+150%', '30,000', '3, never recharged', '15 minutes', () => tx`500 points in December's login campaign, at the Greeter Moogle in Port Bastok (J-13)`],
  ['empress', 15762, '+50%', '15,000', '7; recharge for 100 Conquest Points each', '15 minutes', () => tx`Free with the fifth tutorial quest's voucher, or 1,000 Conquest Points. That quest has you click an auction house counter, which the trial may not allow: if it fails, buy the band. From Rabid Wolf, I.M. in Bastok Markets (E-11), Flying Axe, I.M. in Port Bastok (L-7) or Crying Wind, I.M. in Bastok Mines (H-10)`],
  ['chariot', 15761, '+75%', '10,000', '7; recharge for 100 Conquest Points each', '15 minutes', () => tw('The voucher instead, or 500 Conquest Points, from the same three')],
  ['emperor', 15763, '+50%', '30,000', '3; recharge for 200 Conquest Points each', '15 minutes', () => tw('The voucher instead, or 2,000 Conquest Points')]];
const ringName = (x, chip) => typeof x === 'number' ? (chip ? itemChip(x) : I(x)) : esc(x);
const hasRing = k => ME.rings.includes(k);
const ringBox = (k, label) => `<label class="tg"><input type="checkbox" data-ring="${k}"${hasRing(k) ? ' checked' : ''}>${label}</label>`;
// what the rings you own mean for you, in a sentence
function ringAdvice() {
  if (!ME.rings.length) return tw('Tick the rings you have, here or in My character, and this line says what to get next.');
  const have = RINGS.filter(r => hasRing(r[0])).map(r => ringName(r[1])).join(SEP()), next = [];
  if (!hasRing('jubilee') && Date.now() < JUBILEE_END) next.push(tx`${I(27593)} by logging in before 31 January 2027`);
  if (!hasRing('echad')) next.push(tx`${I(27556)} from Gulldago's tenth tutorial quest, once you have a support job`);
  if (!['empress', 'chariot', 'emperor'].some(hasRing)) next.push(tx`a band from Rabid Wolf, I.M. (Bastok Markets E-11): ${I(15762)} is the tutorial's pick`);
  if (!hasRing('caliber')) next.push(tx`${I(26164)} for 500 login points, until 11 January 2027`);
  return tx`You have ${have}.${next.length ? tx` Still to get: ${next.join(page === 'en' ? '; ' : '；')}.` : tw(' That is every ring the trial can get.')}`;
}
// the tips box for your own job
function jobTricks() {
  if (gJob === 5) return `<div><h3>${tx`${JB('Thief')} tricks`}</h3><ul><li>${tx`${AC('Sneak Attack')} from behind the monster, then a weapon skill: a sure critical hit`}</li><li>${tx`${AC('Trick Attack')} while standing behind ${SP('Valaineral')} puts the monster's anger on him`}</li><li>${tx`Dagger weapon skills as you level: ${AC('Wasp Sting')}, ${AC('Viper Bite')}, ${AC('Cyclone')}, ${AC('Dancing Edge')}, ${AC('Evisceration')}`}</li><li>${tx`${AC('Flee')} runs you away if a pull goes wrong`}</li></ul></div>`;
  const tips = gJob === 4 ? [tx`Keep ${SP('Dia')} and ${SP('Slow')} on the monster: it dies faster and hits less often`, tx`From 24 ${SP('Enfire')} adds damage to each of your hits`, tx`${SP('Haste')} yourself from 48`, tx`Cure between your own attacks, and let ${SP('Valaineral')} hold the monster`] : JOBINFO[gJob].notes();
  return `<div><h3>${tx`${JB(JOBS[gJob])} tricks`}</h3><ul>${tips.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
}
function drawFast() {
  $('fastPane').innerHTML = `<h2>${tx`How to kill faster and level sooner`}</h2>
  <p class="sub">${tx`EXP per hour comes from three things: killing each monster quickly, not waiting between monsters, and bonuses on every kill.`}</p>
  <div class="tips">
    <div><h3>${ic('eye')}${tx`Pick the right monster`}</h3><ul><li>${tx`Check a monster before you pull: aim for Even Match or one step above`}</li><li>${tx`Kill them one after another for chain bonus EXP. Move on when your camp's monsters start checking as Easy Prey`}</li><li>${tx`Pull to the Trusts, not into other monsters: most dungeon monsters link`}</li><li>${tx`With ${TRUSTS_W()} you can fight 3 to 5 levels below a regime's listed range`}</li></ul></div>
    <div><h3>${ic('fast')}${tx`Skillchains with your ${TRUST()}`}</h3><ul><li>${tx`At 1,000 TP use a weapon skill. Two weapon skills close together make a skillchain: extra damage`}</li><li>${tx`${SP('Tenzen')} waits for your weapon skill and closes it; ${SP('Ayame')} opens one for you to close`}</li><li>${tx`${SP('Adelheid')} adds a magic burst on top of the skillchain`}</li></ul></div>
    ${jobTricks()}
    <div><h3>${ic('gear')}${tx`Keep your weapon current`}</h3><ul><li>${tx`A new weapon every 5–10 levels matters more than armour. See the ${TL('gear')} tab`}</li><li>${tx`Weapon skill goes up as you hit. If it falls behind, Isakoth sells skill books for 200 ${SPK()} each, such as ${itemChip(6148)}`}</li></ul></div>
    <div><h3>${ic('clock')}${tx`Less waiting`}</h3><ul><li>${tx`${SP('Joachim')}'s songs and ${SP('Mihli Aliapoh')}'s cures mean less resting`}</li><li>${tx`Rest with <code>/heal</code> while the Trusts recover`}</li><li>${tx`Travel by Home Point and Survival Guide, and use ${itemChip(28540)} to return to your Home Point`}</li><li>${tx`Get your chocobo licence and the raptor mount at level 20 to speed up long walks: see the ${TL('mounts')} tab`}</li><li>${tx`The Field Manual and Grounds of Valor books sell Sneak and Invisible for tabs, which you earn from regimes`}</li>${gJob === 5 ? `<li>${tx`${JB('Thief')}'s ${AC('Flee')} speeds up long walks between quest steps`}</li>` : ''}</ul></div>
    <div><h3>${ic('trophy')}${tx`Bonus on every kill`}</h3><ul><li>${tx`An EXP ring's bonus, one at a time, plus the ${I(27593)}: see below`}</li><li>${tx`Keep a training regime active everywhere you fight`}</li><li>${tx`Keep Signet on: it also gives crystals for crafting`}</li><li>${tx`Turn on ${ROE()} objectives for your area, and "Gain Experience Points" for 1,500 bonus EXP every 5,000`}</li></ul></div>
  </div>
  <h3 style="margin-top:20px">${ic('ring')}${tx`EXP rings: one ring bonus at a time, and the Jubilee Ring on top`}</h3>
  <p class="sub">${tx`Using an EXP ring puts a bonus on you that adds to every kill, until it has paid its maximum or 12 hours have passed. You can have only one ring bonus at a time. Using a second ring replaces the first, and whatever the first had left is lost. So take turns: start the next ring only when the last one's bonus has run out.`}</p>
  <p class="sub" style="margin-top:10px">${tx`The ${I(27593)} is different: you don't use it. It adds +50% for as long as you wear it, and it stacks with the bonus from another ring.`}</p>
  <p class="sub" style="margin-top:10px"><b>${ringAdvice()}</b></p>
  <div class="tbl"><table class="stack"><thead><tr><th>${tx`Have`}</th><th>${tx`Ring`}</th><th>${tx`Bonus`}</th><th>${tx`Most per use`}</th><th>${tx`Uses`}</th><th>${tx`Wait between uses`}</th><th>${tx`How to get it on the trial`}</th></tr></thead><tbody>
    ${RINGS.map(([k, nm, b, cap, uses, wait, get]) => `<tr><td data-l="${tx`Have`}">${ringBox(k, `<span class="sr">${tx`Have`}</span>`)}</td><td data-l="${tx`Ring`}"><b>${ringName(nm, true)}</b></td><td data-l="${tx`Bonus`}">${tw(b)}</td><td data-l="${tx`Most`}">${/\d/.test(cap) ? EXP(cap) : tw(cap)}</td><td data-l="${tx`Uses`}">${tw(uses)}</td><td data-l="${tx`Wait`}">${tw(wait)}</td><td data-l="${tx`How`}">${get()}</td></tr>`).join('')}</tbody></table></div>
  <p class="cnt">${tx`You can own only one of the three bands. The tutorial recommends ${I(15762)}: it pays the most bonus EXP in total. Not on the trial: the Allied Ring (a Wings of the Goddess campaign), the Anniversary Ring (old events), Kupofried's Ring (a seasonal event) and the Resolution Ring (level 73 Alchemy).`}</p>
  <div class="tips">
    <div><h3>${ic('list')}${tx`The order to use them`}</h3><ul><li>${tx`Wear the ${I(27593)} all the time: it stacks with every ring below`}</li><li>${tx`${I(27556)} first, every time it is ready: it is free and comes back every 2 hours`}</li><li>${tx`When its bonus has run out and it is still waiting, use the band`}</li><li>${tx`Save the ${I(26164)}'s three uses for 60–75, where 30,000 bonus EXP is a big part of a level`}</li><li>${tx`Before 18, when you have no ${I(27556)} yet, use the band`}</li></ul></div>
    <div><h3>${ic('eye')}${tx`Know when one has run out`}</h3><ul><li>${tx`The bonus shows as a status icon. When the icon is gone, the next ring is safe to use`}</li><li>${tx`At +150% you reach a 30,000 cap after 20,000 normal EXP. At +50% a 15,000 cap takes 30,000 normal EXP`}</li><li>${tx`The bonus stays if you take the ring off, change job or die`}</li></ul></div>
    <div><h3>${ic('tip')}${tx`How to use one`}</h3><ul><li>${tx`Put it on in a ring slot, wait a few seconds, then use it from Items, or type <code>/item "${IP(27556)}" &lt;me&gt;</code>`}</li><li>${tx`Then take it off again: the bonus stays. With the ${I(27593)} in one ring slot, swap only the other one`}</li></ul></div>
    <div><h3>${ic('chart')}${tx`What it adds to`}</h3><ul><li>${tx`EXP from kills, after the chain bonus`}</li><li>${tx`Not ${ROE()} or training regime rewards`}</li><li>${tx`With Signet on, Conquest Points are a tenth of your EXP, bonus included, so a ring also earns the points that recharge your band`}</li></ul></div>
  </div>`;
}

/* chocobo and mounts (BG Wiki, 26 December 2026) */
// the Starlight Celebration (cowbells for the buffalo) ends 31 December 2026, 6:59 am PST
const STARLIGHT_END = Date.UTC(2026, 11, 31, 14, 59);
const mountDone = k => isDone('mt:' + k);
// the steps in the order to do them: [key, label, small label, can do it now, ends (ms), what it is, boxes and tips]
const MAPITOTO = gives => ['Mapitoto', spot('Upper Jeuno', 'G-7'), gives];
const MOUNTSTEPS = () => [
  ['ixion', 'Any level', 'by 11 Jan', true, LOGIN_SWAP_END, tx`<b>The Ixion mount, a unicorn to ride, for 10 login points.</b> The cheapest mount there is: one day's login already gives 50 points.`,
    mountPic('Ixion', 'mtfloat') + boxes([['Greeter Moogle', spot('Port Bastok', 'J-13'), tx`Exchange 10 points for the item ${I(10082)}`], [tw('Keep the item'), '', tw('Until you have the licence and the raptor (the two level 20 steps below)')], MAPITOTO(tw('Show it: the mount is yours for good'))])],
  ['buffalo', 'Any level', 'by 31 Dec', true, STARLIGHT_END, tx`<b>The buffalo mount, from the Starlight Celebration.</b> The event ends on 31 December at 14:59 UK time.`,
    mountPic('Buffalo', 'mtfloat') + boxes([[tw('The event moogle'), spot('Bastok Mines', 'H-9'), tx`Buy ${itemName(4091)}, ${itemName(4092)} and ${itemName(4093)}, 1,000 gil each`], ['Macchi Gazlitah', spot("Ru'Lude Gardens", 'H-9'), tw('Trade all three. Go only if your character can get to Jeuno safely')]])],
  ['pell', 'Week 2', 'by 31 Jan', true, JUBILEE_END, tx`<b>A free Silver Mog Pell for logging in.</b> It is part of the Adventurer Gratitude Campaign, 21 December to 31 January. The wiki doesn't say whether trial accounts get it.`,
    boxes([[tw('Log in, first week'), '', tx`${itemName(27593)} arrives in your items`], [tw('Log in, second week'), '', tx`${itemName(9166)} arrives in your items`], ['Festive Moogle', spot('Port Bastok', 'J-13'), tw('Trade it once your character is 14 days old, and choose one mount')]])
    + `<h4>${tw('One of these five mounts')}</h4>` + gets([['Tiger', 10050], ['Crab', 10051], ['Red Crab', 10052], ['Bomb', 10053], ['Crawler', 10056]].map(([k, id]) => [mountPic(k, ''), NM(k, mja(id)), tx`The item ${I(id)}`]))],
  ['grass', 'Lv 11–19', 'before the licence', level >= 11, 0, tx`<b>Collect 4 ${itemChip(534)}.</b> With no auction house you have to farm them, in one of two places:`,
    gets([[famPic('rabbit', 'Wadi Hare'), 'Wadi Hare', `${Z('Dangruf Wadi')} · ${tx`Lv ${11}–${14}`}<br>${tx`Just off ${Z('South Gustaberg')}`}`], [famPic('fly', 'Crane Fly'), 'Crane Fly', `${Z('Meriphataud Mountains')} · ${tx`Lv ${18}–${21}`}<br>${tw('On the levelling route at 16–20')}`]])],
  ['pass', 'Lv 18', 'free rides', level >= 18, 0, tx`<b>12 ${itemChip(1789)} from the tenth tutorial quest.</b> Each is a 15-minute chocobo ride, with no licence.`,
    boxes([GULLDAGO(tw('Finish his tenth quest')), [tw('A stable attendant'), '', tw('Trade one and ride. You lose the bird if you change area')]])],
  ['licence', 'Lv 20', 'in Jeuno', level >= 20, 0, tx`<b>The chocobo licence: the quest ${Q("Chocobo's Wounds")}.</b> All of it is at the stables in ${Z('Upper Jeuno')}. Bring 4 ${I(534)}.`,
    boxes([['Brutus', spot('Upper Jeuno', 'G-7'), tx`The first talk starts ${Q('Chocobo on the Loose!')}`], [tw('Brutus, twice more'), '', tw('Choose "Nope, never!" to start this quest')], [tw('The chocobo beside Osker'), '', tw('Trade one grass, once in each real minute')], [KI('Chocobo license'), '', tw('Now you can rent chocobos at the stables')]])
    + tipRow([[tw('6 tries, about 6 minutes'), tw('The first 2 always fail and use no grass.')]])],
  ['raptor', 'Lv 20', 'same visit', level >= 20 && mountDone('licence'), 0, tx`<b>The raptor, your first mount: the quest ${Q('Full Speed Ahead!')}</b> A short ride against the clock.`,
    mountPic('Raptor', 'mtfloat') + boxes([['Rusese', tx`M&amp;P Market (H-6)`, tx`Buy the ${KI('Map of the Jeuno area')}, about 600 gil`], MAPITOTO(tw('Beside the stables. He lends you his raptor')), [tw('5 pieces of food'), Z('Batallia Downs'), tw('At the pillars of light, before the motivation bar empties')],
      ['Syrillia', spot('Batallia Downs', 'E-6'), tw('Talk to her without getting off')], MAPITOTO(tw('The raptor is yours'))])
    + `<h4>${tx`A good route in ${Z('Batallia Downs')}`}</h4><ol class="road">${['J-8', 'I-7', 'H-6', 'G-6', 'F-7', 'E-6'].map(x => `<li>${x}</li>`).join('')}</ol>`
    + tipRow([[tw('Keep it going'), tx`Type <code>/cheer</code> when the bar is over half, and don't climb hills.`], [tw('Out of time?'), tw('You can retry on an easier setting.')]])],
  ['register', 'Lv 20', 'then', level >= 20 && mountDone('raptor'), 0, tx`<b>Add your other mounts.</b> Their items have ♪ in the name.`, boxes([MAPITOTO(tw('Show him each item: that mount is yours for good'))])]];
// the picture of a mount (pics.js); cut-outs are drawn on white
const mountPic = (k, cls) => { const p = window.PICS?.mount?.[k]; return p ? `<img class="${cls}${p[2] ? ' cut' : ''}" src="${p[0]}" alt="" loading="lazy">` : '' };
// the Japanese name of a mount: its item's name without the ♪
const mja = id => D.items[id]?.ja.replace(/^♪/, '');
const pell = () => tw('Pick one with a Silver Mog Pell'), PELL = ['Two weekly logins', 'By 31 January, character 14 days old', 'Probably: not confirmed'];
// [picture, name (html), what it looks like, how, what it costs, when, on the trial]
const MOUNTS = () => [
  ['Raptor', NM('Raptor', mja(10049)), tx`A slim two-legged lizard with blue stripes`, tx`${Q('Full Speed Ahead!')}, after the licence`, 'A map, about 600 gil', 'Level 20, any time', 'Yes: get this one'],
  ['Ixion', NM('Ixion', mja(10082)), tx`A unicorn: a dark horse with a purple mane and one long twisted horn`, tw("December's login points"), '10 points', 'Exchange by 11 January', 'Yes, if trial accounts earn points'],
  ['Buffalo', NM('Buffalo', mja(10077)), tx`A heavy dark bull with big curved horns`, tw('Starlight Celebration cowbells'), '3,000 gil', 'By 31 December', 'Yes'],
  ['Tiger', NM('Tiger', mja(10050)), tx`A black tiger with two very long fangs`, pell(), ...PELL],
  ['Crab', NM('Crab', mja(10051)), tx`A big blue-grey crab: you sit on its shell`, pell(), ...PELL],
  ['Red Crab', NM('Red Crab', mja(10052)), tx`The same kind of crab in a dark red shell`, pell(), ...PELL],
  ['Bomb', NM('Bomb', mja(10053)), tx`A floating red fire monster with a grinning face`, pell(), ...PELL],
  ['Crawler', NM('Crawler', mja(10056)), tx`A giant yellow and black caterpillar`, pell(), ...PELL],
  ['Chocobo', tx`Your own chocobo`, tx`The big yellow bird, raised by you. Its speed and riding time depend on how you raise it`, tw('Chocobo raising, then the whistle'), 'About a month of care', 'After level 20, whenever you like', 'Should work: original content'],
  ['Sheep', NM('Sheep', mja(10054)), tx`A big woolly sheep`, tx`Mog Garden quest ${Q('Glittering Gals')}`, 'Months of garden work', 'From Rank 3', 'Possible, not tested']];
// [picture, name (html), what it looks like, how, why the trial can't]
const NOMOUNTS = () => [
  ['Fenrir', NM('Fenrir', 'フェンリル'), tx`A large purple wolf`, Q('The Moonlit Path'), 'No: needs avatar fights in expansion areas'],
  ['Morbol', NM('Morbol', 'モルボル'), tx`A green plant monster with a wide mouth and long tentacles`, tx`Mog Garden quest ${Q('Sally Forth!')}`, 'No: its fertiliser is sold only at the auction house or in an expansion town'],
  ['Levitus', NM('Levitus', 'レビテト'), tx`A small floating platform you stand on`, Q('The Flying Machine of Eld'), 'No: needs expansion areas'],
  ['Omega', NM('Omega', 'オメガ'), tx`A four-legged machine`, tw('A past anniversary event'), 'No: the event is over']];
const mountLine = (label, v) => `<p class="meta"><b>${label}${COLON()}</b>${v}</p>`;
const mountCard = (k, name, looks, note, ok, lines) => `<article class="mt${ok ? '' : ' no'}">${mountPic(k, 'mtpic')}<div><h3>${name}</h3><p class="looks">${looks}</p><p><span class="tag${ok ? ' g' : ''}">${tw(note)}</span></p>${lines}</div></article>`;
function drawMounts() {
  const now = Date.now();
  const items = MOUNTSTEPS().map(([k, lv, small, need, ends, what, how]) => ({
    id: 'mt:' + k, label: `${tw(lv)}<small>${tw(small)}</small>`, body: `<p>${what}</p>${how}`, pv: what,
    done: mountDone(k) || (k === 'pass' && isDone('tut:10')), need, check: true,
    skip: ends && now >= ends && !mountDone(k) ? tw('Ended') : '',
    mark: k === 'raptor' ? on => setList(ME.done, on ? ['mt:licence', 'mt:raptor'] : ['mt:raptor'], on)
      : k === 'licence' ? on => setList(ME.done, on ? ['mt:licence'] : ['mt:licence', 'mt:raptor'], on) : undefined}));
  $('mountPane').innerHTML = `<h2>${tx`Chocobo and mounts: licence and raptor at level 20`}</h2>
  <p class="sub">${tx`A rented chocobo or your own mount cuts the long walks between quests. Do the licence and the raptor on the day you reach level 20: the raptor is yours for good, costs nothing to call, and needs no stable. Your levelling route goes to ${Z('Qufim Island')} through Jeuno at 20, so do both on the way.`}</p>
  <div class="note"><h3>${ic('mounts')}${tx`What a mount is for`}</h3><p>${tx`A mount is an animal or machine you ride outdoors to travel much faster. That is all it does: it doesn't fight or carry anything. They all travel the same (only a chocobo you raise yourself differs), so one is enough and the rest are for looks. Pictures of each are below the steps.`}</p>
  <p style="margin-top:6px">${tx`<b>What the ♪ means.</b> The item that unlocks a mount has ♪ in front of its name: ${I(10082)} is simply the item for the Ixion mount. You don't use it yourself. Show it once to Mapitoto in ${Z('Upper Jeuno')} (G-7), and from then on you call the mount from Abilities, Mount. He does nothing with it until you have the chocobo licence and the raptor.`}</p></div>
  <h3 style="margin-top:16px">${ic('list')}${tx`What to do, and when`}</h3>
  ${stepList(items)}
  <h3 style="margin-top:18px">${ic('mounts')}${tx`The mounts, and which a trial character can get`}</h3>
  <div class="mounts">${MOUNTS().map(([k, name, looks, how, cost, when, note]) => mountCard(k, name, looks, note, true, mountLine(tx`How`, how) + mountLine(tx`Cost`, tw(cost)) + mountLine(tx`When`, tw(when)))).join('')}</div>
  <h3 style="margin-top:18px">${ic('no')}${tx`Not on the trial`}</h3>
  <div class="mounts">${NOMOUNTS().map(([k, name, looks, how, note]) => mountCard(k, name, looks, note, false, mountLine(tx`How`, how))).join('')}</div>
  <p class="cnt">${tx`Mounts that other months' login campaigns sell are not in December's list.`}</p>
  <div class="tips">
    <div><h3>${ic('mounts')}${tx`Riding a mount`}</h3><ul><li>${tx`Main menu, Abilities, Mount, or type <code>/mount raptor</code>`}</li><li>${tx`Outdoors only, wherever chocobos can go. You get off when you enter a town or a dungeon`}</li><li>${tx`A ride lasts 30 minutes, and you can call again after 1 minute`}</li><li>${tx`You can't mount while a monster is after you`}</li></ul></div>
    <div><h3>${ic('coin')}${tx`Rented chocobo`}</h3><ul><li>${tx`Needs the licence, except with a ${I(1789)}`}</li><li>${tx`With the licence you can rent from level 15 at the stables in the three nations and Jeuno, and from level 20 elsewhere`}</li><li>${tx`It costs gil each time, so the raptor is better once you have it`}</li></ul></div>
    <div><h3>${ic('tip')}${tx`Your own chocobo (optional)`}</h3><ul><li>${tx`${Q('Chocobo on the Loose!')} from Brutus gives an egg; trade it to the trainer in Bastok Mines`}</li><li>${tx`About a month of care until you can ride it, then a whistle quest`}</li><li>${tx`Show the whistle to Mapitoto to add it to your mounts. It can dig with Gysahl Greens while you ride`}</li></ul></div>
  </div>
  <p class="cnt">${tx`Sources, read 26 December 2026: BG Wiki <a href="https://www.bg-wiki.com/ffxi/Chocobo%27s_Wounds">Chocobo's Wounds</a>, <a href="https://www.bg-wiki.com/ffxi/Full_Speed_Ahead!">Full Speed Ahead!</a>, <a href="https://www.bg-wiki.com/ffxi/Category:Mounts">Mounts</a>, <a href="https://www.bg-wiki.com/ffxi/Repeat_Login_Campaign">Repeat Login Campaign</a>, <a href="https://www.bg-wiki.com/ffxi/Starlight_Celebration_Guide">Starlight Celebration</a>, <a href="https://www.bg-wiki.com/ffxi/Adventurer_Gratitude_Campaign_Guide">Adventurer Gratitude Campaign</a>, <a href="https://www.bg-wiki.com/ffxi/Chocobo_Raising">Chocobo Raising</a> and <a href="https://www.bg-wiki.com/ffxi/Category:Mog_Garden">Mog Garden</a>. Mounts are not on the trial's list of restrictions, but none of this has been tried on a trial account.`}</p>`;
}

/* Rhapsodies of Vana'diel (BG Wiki, 13 December 2026) */
function drawRov() {
  const TR = TRUSTS_W();
  // the missions the trial can do: [mission, level, title, what to do (for the Now tab), reward (html) or '', boxes, a note under them]
  const missions = [
    ['1-1', 'Lv 3', "Rhapsodies of Vana'diel", tx`Enter Bastok at level 3 or higher and a cutscene starts it. Missed it? Talk to a Tales' Beginning NPC: Bastok Mines (I-9), Bastok Markets (I-8) or Port Bastok (D-7).`, '',
      [[tw('Enter Bastok'), tw('At level 3 or higher'), tw('A cutscene starts it')]], tw("Missed it? Talk to a Tales' Beginning NPC: Bastok Mines (I-9), Bastok Markets (I-8) or Port Bastok (D-7).")],
    ['1-2', '', 'Resonance', tx`Enter ${Z('Selbina')} (through ${Z('Valkurm Dunes')}) or Mhaura. From Bastok, take ${Z('Selbina')}: the next steps follow that choice.`, '',
      [[tx`Enter ${Z('Selbina')}`, tx`Through ${Z('Valkurm Dunes')}`, tw('A cutscene plays')]], tx`${Z('Mhaura')} works too, but from Bastok ${Z('Selbina')} is the one to take: the next steps follow that choice.`],
    ['1-3', '', 'Emissary from the Seas', tx`Talk to Naillina in the Mayor's Residence in ${Z('Selbina')} (F-9).`, '',
      [['Naillina', spot('Selbina', 'F-9'), tw("In the Mayor's Residence. Talk to her")]]],
    ['1-4', '', 'Set Free', tx`Get 3 Bee Pollen from Huge Wasps in ${Z('Konschtat Highlands')} or ${Z('La Theine Plateau')}, then trade them to Abelard in ${Z('Selbina')} (G-9). Choose Gilgamesh's introductory letter. At level 18, talk to Isacio in ${Z('Selbina')} (G-10) twice and support jobs are unlocked.`,
      tx`<b>Gilgamesh's introductory letter</b>Support jobs at level 18, with no ${Q('Elder Memories')}. If you already have a support job, you get a Copper A.M.A.N. Voucher instead, which the trial can't use.`,
      [[tw('3 Bee Pollen'), tx`${Z('Konschtat Highlands')} or ${Z('La Theine Plateau')}`, tw('Drops from Huge Wasps')], ['Abelard', spot('Selbina', 'G-9'), tw("Trade him the pollen and choose Gilgamesh's introductory letter")], ISACIO(tw('Talk to him twice at level 18. Support jobs are unlocked'))]]];
  NOWDATA.rov = missions;
  const items = missions.map(([m, lv]) => ({done: isDone('rov:' + m), need: lv ? level >= +lv.match(/\d+/)[0] : true}));
  const states = Logic.stepStates(items, true);
  // every reward in chapter 1: [mission, reward, what it does, 1 = the trial gets it]
  const rewards = [
    ['1-1', tw('Access to Escha - Zi\'Tah and Escha - Ru\'Aun'), tw('Opens two areas added long after the original game'), 0, tw('No use on the trial')],
    ['1-4', tw("Gilgamesh's introductory letter"), tx`Unlocks support jobs at level 18, with no ${Q('Elder Memories')}`, 1, tw('Yes')],
    ['1-5', tw('Reisenjima Sanctorium orb'), tw('A key item for a later chapter'), 0, tw('No: needs Norg')],
    ['1-6', tw('Rhapsody in White'), tx`+30% EXP, four ${TR} at once, skills rise twice as fast, Home Points cost 80% less gil`, 0, tw('No: needs Norg')],
    ['1-7', tx`Ciphers for ${SP('Halver')} and ${SP('Semih Lafihna')}`, tx`Two ${TR}`, 0, tw('No: needs Norg')],
    ['1-11', tx`Rhapsody in Umber and the cipher for Lion II`, tx`Another +30% EXP, and ${TR} in Maat's fights`, 0, tw('No: needs Norg and Escha')]];
  $('rovPane').innerHTML = `<h2>${tx`Rhapsodies of Vana'diel on the trial: four missions and a free support job`}</h2>
  <p class="sub">${tx`Rhapsodies of Vana'diel is a free mission line that starts by itself at level 3. On the trial it stops at mission 1-4: mission 1-5 takes a boat to Norg, a Rise of the Zilart town that trial accounts can't enter. The reward that matters is 1-4's: support jobs without ${Q('Elder Memories')}.`}</p>
  <h3 style="margin-top:16px">${ic('gift')}${tx`Rewards in chapter 1`}</h3>
  <div class="tbl"><table class="stack"><thead><tr><th>${tx`Mission`}</th><th>${tx`Reward`}</th><th>${tx`What it does`}</th><th>${tx`On the trial`}</th></tr></thead><tbody>
    ${rewards.map(([m, r, what, ok, note]) => `<tr${ok ? ' class="ok"' : ''}><td data-l="${tx`Mission`}"><b>${m}</b></td><td data-l="${tx`Reward`}">${r}</td><td data-l="${tx`What it does`}">${what}</td><td data-l="${tx`Trial`}"><span class="tag${ok ? ' g' : ''}">${esc(note)}</span></td></tr>`).join('')}</tbody></table></div>
  <p class="cnt">${tx`Missions 1-2, 1-3, 1-8, 1-9 and 1-10 give no reward of their own.`}</p>
  <h3 style="margin-top:16px">${ic('rov')}${tx`The four missions the trial can do`}</h3>
  <ol class="rov">${missions.map(([m, lv, title, , reward, how, note], k) => { const st = states[k];
    return `<li class="${st}"><input type="checkbox" class="ck" data-step="rov:${m}"${items[k].done ? ' checked' : ''} aria-label="${tx`Done: mission ${m}`}" data-tip="${tx`Tick when you have finished mission ${m}`}">
      <div class="num">${m}${lv ? `<small>${lv}</small>` : ''}</div>
      <div><h3>${W(title)}${st === 'done' ? ` <span class="tag g" data-tip="${tx`You have done this mission`}">${tx`Done`}</span>` : st === 'now' ? ` <span class="tag h" data-tip="${tx`Your next mission`}">${tx`Now`}</span>` : ''}</h3>${boxes(how)}${note ? `<p class="meta">${note}</p>` : ''}</div>
      <div class="rw${reward ? '' : ' none'}">${reward ? `<span class="tag g">${tx`Reward`}</span>${reward}` : tw('No reward')}</div></li>` }).join('')}
    <li class="stop"><span></span><div class="num">1-5</div><div><h3>${tx`The Beginning: the trial stops here`}</h3><p>${tx`Pacomart in ${Z('Selbina')} (H-10) would take you by boat to Norg. Trial accounts can't enter Norg, so this mission and everything after it is out of reach.`}</p></div><div class="rw none">${tx`Out of reach`}</div></li></ol>
  <div class="tips">
    <div><h3>${ic('clock')}${tx`When to do them`}</h3><ul><li>${tx`1-1 starts by itself the first time you enter Bastok at level 3`}</li><li>${tx`Do 1-2 to 1-4 on your first trip to ${Z('Selbina')}, before level 18, so the letter gives you the support job`}</li><li>${tx`Huge Wasps for the Bee Pollen are near the Crag of Dem in ${Z('Konschtat Highlands')}`}</li></ul></div>
    <div><h3>${ic('no')}${tx`Because the trial stops at 1-4`}</h3><ul><li>${tx`No Rhapsody in White: you call three ${TR}, not four`}</li><li>${tx`No ${SP('Halver')} or ${SP('Semih Lafihna')}: Bastok Mission 2-3 gives their ciphers only from Rhapsodies 1-6`}</li><li>${tx`Chapter 2 needs Chains of Promathia missions too`}</li></ul></div>
  </div>
  <p class="cnt">${tx`Sources: BG Wiki <a href="https://www.bg-wiki.com/ffxi/Rhapsodies_of_Vana%27diel">Rhapsodies of Vana'diel</a> and its mission and key item pages, read 13 December 2026. That trial accounts can't enter Norg was checked in the game in December 2026.`}</p>`;
}

/* isakoth (lower half of the Eminence tab): earning Sparks, what to buy for a job, and selling it for gil */
// armour sold as one set, by the pieces' ids
const SETS = {bronze: [12448, 12576, 12704, 12832, 12960], robe: [12472, 12600, 12728, 12856, 12984], leather: [12440, 12568, 12696, 12824, 12952],
  kenpogi: [12456, 12584, 12712, 12840, 12968], scale: [12432, 12560, 12688, 12816, 12944], headgear: [12464, 12592, 12720, 12848, 12976],
  bone: [12454, 12582, 12710, 12834, 12966], lizard: [12441, 12569, 12697, 12825, 12953], trader: [15207, 14446, 14053, 15404, 15343],
  chain: [12424, 12552, 12680, 12808, 12936], shade: [15165, 14426, 14858, 14327, 15315], eisen: [15167, 14431, 14860, 14329, 15317],
  seer: [15163, 14424, 14856, 14325, 15313], garish: [15164, 14425, 14857, 14326, 15314], noct: [15161, 14422, 14854, 14323, 15311],
  padded: [12450, 12578, 12706, 12836, 12962], ironscale: [13871, 13783, 14001, 14118], velvet: [12475, 12603, 12731, 12859, 12987],
  plate: [12416, 12544, 12672, 12800, 12928], raptor: [12444, 12572, 12700, 12828, 12956], banded: [12426, 12554, 12682, 12810, 12938],
  mythril: [12417, 12545, 12673, 12801, 12929], shinobi: [12460, 12588, 12716, 12844, 12972], crow: [15242, 14498, 14907, 15578, 15663]};
// what to buy, by job in JOBS order: w weapons, a armour sets, s shields, c wands for casting, i instruments
const BUYS = [
  {w: [16640, 16709, 16705, 16643, 18214, 16706, 18207, 16645, 16730, 16707], a: ['bronze', 'leather', 'scale', 'lizard', 'chain', 'ironscale', 'banded', 'mythril'],
    note: () => tx`A great axe wherever Isakoth sells a good one, an axe in the gaps. With a great axe you need no shield.`},
  {w: [16385, 16391, 16392, 16406, 16399, 16412, 16419, 16422, 16423], a: ['bronze', 'kenpogi', 'bone', 'shade', 'padded', 'shinobi'],
    note: () => tx`Hand-to-hand weapons add little damage of their own, so a new pair matters less than for other jobs: spend on armour first.`},
  {w: [17034, 17042, 17043, 17044, 17045, 17080], c: [17051, 17054, 17056], a: ['robe', 'headgear', 'trader', 'seer', 'velvet', 'crow'], s: [12290, 12292, 12293, 12311, 12295],
    note: () => tx`With Trusts you mostly heal and hit with a club. The wands add MND for stronger cures. Crow lowers enmity, so monsters turn on you less.`},
  {w: [17088, 17095, 17096, 17097, 17098, 17100], c: [17051, 17052, 17053, 17054, 17056], a: ['robe', 'trader', 'seer', 'velvet'],
    note: () => tx`Your damage comes from spells, so wands with INT beat a staff when you nuke. Nothing above level 38 here is better body armour.`},
  {w: [16600, 16530, 16572, 16536, 16517, 16532, 16581, 16567, 16514, 16541], c: [17051, 17054, 17056], a: ['bronze', 'leather', 'scale', 'lizard', 'shade', 'padded', 'ironscale', 'raptor'],
    s: [12290, 12291, 12292, 12300, 12301, 12302, 12303, 12305, 12385], note: () => tx`A sword and a shield while you level. The Acheron Shield at 75 is also the best piece to sell.`},
  {w: [16465, 16449, 16466, 16473, 19105, 16475, 17610, 17612, 16477, 16470], a: ['bronze', 'leather', 'lizard', 'shade', 'padded', 'raptor'],
    note: () => tx`A dagger every time a better one opens. Isakoth's swords look stronger, but a Thief's sword skill is low.`},
  {w: [16600, 16530, 16572, 16536, 16517, 16532, 16576, 16567, 16514, 16541], a: ['bronze', 'leather', 'scale', 'lizard', 'chain', 'eisen', 'ironscale', 'plate', 'banded', 'mythril'],
    s: [12299, 12292, 12306, 12307, 12323, 12308, 12324, 12309, 12387], note: () => tx`Defence first: keep the newest shield and armour. The Koenig Shield is also one of the best pieces to sell.`},
  {w: [16768, 16769, 16774, 16594, 16584, 16590, 18050, 16585, 16789, 16777], a: ['bronze', 'leather', 'scale', 'lizard', 'chain', 'ironscale', 'banded', 'mythril'],
    note: () => tx`A scythe or a great sword, whichever hits harder at your level. Both take two hands, so no shield.`},
  {w: [16640, 16641, 16642, 16643, 17955, 16644, 16657, 16651, 16645, 16653], a: ['bronze', 'leather', 'scale', 'lizard', 'chain', 'ironscale', 'banded'],
    s: [12299, 12414, 12300, 12301, 12302, 12303, 12305, 12385], note: () => tx`An axe and a shield. Your pet takes the hits, so spend on the axe first.`},
  {w: [16465, 16450, 16466, 16451, 19105, 16456, 17610, 17612, 16470], i: [17344, 17347, 17351, 17348, 17355, 17352, 17350, 17361, 17359], a: ['bronze', 'leather', 'headgear', 'lizard', 'shade', 'garish', 'velvet', 'crow'],
    note: () => tx`Instruments come first: each makes its song stronger. Then the dagger.`},
  {w: [17160, 17161, 17162, 17163, 17164, 17242, 17213], a: ['leather', 'scale', 'lizard', 'noct', 'ironscale', 'raptor'],
    note: () => tx`Bows up to level 50, then a crossbow. Isakoth sells no arrows or bolts you can use: buy those from shops.`}];
const KINDS = () => ({w: tw('Weapon'), a: tw('Armour set'), s: tw('Shield'), c: tw('For casting'), i: tw('Instrument')});
// a pick as rows by level: [kind, level, item ids]
const pickRows = job => Object.entries(BUYS[job]).filter(([k]) => k !== 'note')
  .flatMap(([k, list]) => list.map(x => { const ids = k === 'a' ? SETS[x] : [x]; return [k, ITEM(ids[0]).lv, ids] }))
  .sort((a, b) => a[1] - b[1]);
const costOf = ids => ids.reduce((t, id) => t + COST.get(id), 0), sellsFor = ids => ids.reduce((t, id) => t + sellOf(id), 0);

// what each thing that isn't gear or a book is for
const USES = {
  4181: () => tx`Takes you back to your Home Point. Worth carrying a few.`,
  4182: () => tx`If you are knocked out, you can get up where you fell.`,
  4064: () => tx`Upgrades level 99 gear. No use on the trial.`,
  28546: () => tx`More Capacity Points, which only level 99 characters earn. No use on the trial.`,
  9009: () => tx`Upgrades level 99 armour. No use on the trial.`};
for (let id = 4065; id <= 4073; id++) USES[id] = USES[4064];
// the skill each book raises, from item 6147 on
const BOOKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 25, 26, 27, ['Guard', 'ガード'], ['Evasion', '回避'], ['Shield', '盾'], ['Parrying', '受け流し'],
  ['Divine magic', '神聖魔法'], ['Healing magic', '回復魔法'], ['Enhancing magic', '強化魔法'], ['Enfeebling magic', '弱体魔法'], ['Elemental magic', '精霊魔法'],
  ['Dark magic', '暗黒魔法'], ['Singing', '歌唱'], ['Stringed instruments', '弦楽器'], ['Wind instruments', '管楽器'], ['Ninjutsu', '忍術'], ['Summoning magic', '召喚魔法'],
  ['Blue magic', '青魔法'], ['Geomancy', '風水魔法'], ['Handbell', '風水鈴']];
const bookSkill = id => { const b = BOOKS[id - 6147]; return L2(typeof b === 'number' ? SKILLS[b] : b) };

const MENUS = () => [[1, tw('Items')], [2, tw('Skill books')], [3, 'Lv 1–9'], [4, 'Lv 10–19'], [5, 'Lv 20–29'], [6, 'Lv 30–39'], [7, 'Lv 40–50'],
  [8, 'Lv 51–70'], [9, 'Lv 71–98'], [10, 'Lv 99'], [12, tw('Trust ciphers')], [0, tw('Everything')]];
let sView = null, spMenu = 3, spSort = 'menu', spFind = '', spMine = false, spGil = 0;
const sparkJob = () => sView ?? gJob;

// one thing he sells: what it is for, who can wear it, and what comes back for the Sparks
function shopRow([menu, id, cost]) {
  const d = ITEM(id), [de, dj] = DESC[id] || ['', ''], sell = sellOf(id), text = (page === 'ja' ? dj : de) || de;
  const jobs = d.jobs === 4194303 ? tw('All jobs') : JOBAB.filter((_, k) => d.jobs & (1 << k)).join(' ');
  const use = menu === 2 ? tx`Raises ${bookSkill(id)} skill a little, less as it nears your limit.`
    : menu === 12 ? tx`A Trust. Sold only while the Alter Ego Extravaganza campaign runs.`
    : USES[id] ? USES[id]() : `<span class="m">Lv ${d.lv}${jobs ? ' · ' + jobs : ''}</span><br>${esc(text.replace(/\n/g, ' '))}`;
  return `<tr><td data-l="${tx`Item`}">${itemChip(id)}</td><td data-l="${tx`What for`}">${use}</td><td data-l="${strip(SPK())}">${n(cost)}</td><td data-l="${tx`Shop pays`}">${sell ? n(sell) : tw("won't buy")}</td><td data-l="${tx`Gil each`}">${sell ? (sell / cost).toFixed(1) : '–'}</td></tr>`;
}
const SORTS = {menu: null, ratio: (a, b) => sellOf(b[1]) / b[2] - sellOf(a[1]) / a[2], gil: (a, b) => sellOf(b[1]) - sellOf(a[1]), cost: (a, b) => a[2] - b[2]};
function drawShopList() {
  const q = spFind.trim().toLowerCase(), bit = 1 << sparkJob();
  let rows = SHOP.menu.filter(([menu, id]) => {
    const d = ITEM(id);
    if (q) return `${d.en} ${d.ja}`.toLowerCase().includes(q);
    return (!spMenu || menu === spMenu) && (!spMine || !d.jobs || (d.jobs & bit && d.lv <= 75));
  });
  if (SORTS[spSort]) rows = [...rows].sort(SORTS[spSort]);
  $('spList').innerHTML = `<div class="tbl"><table class="stack spark"><thead><tr><th>${tx`Item`}</th><th>${tx`What for`}</th><th>${SPK()}</th><th>${tx`A shop pays (gil)`}</th><th>${tx`Gil per Spark`}</th></tr></thead><tbody>${rows.map(shopRow).join('') || `<tr><td colspan="5">${tx`Nothing here by that name.`}</td></tr>`}</tbody></table></div>
  <p class="cnt">${q ? tx`${rows.length} found in every menu.` : tx`${rows.length} shown.`}</p>`;
}

function drawSellPlan() {
  const pieces = SHOP.menu.filter(([menu, id, c]) => menu >= 3 && menu <= 9 && sellOf(id) >= c * 9.9).map(([, id]) => ({id, sell: sellOf(id)}));
  const plan = Logic.sellPlan(Math.max(0, 100000 - spGil), pieces);
  const sparks = plan.reduce((t, p) => t + COST.get(p.id) * p.qty, 0), gil = plan.reduce((t, p) => t + p.sell * p.qty, 0);
  $('spPlan').innerHTML = plan.length ? `<p>${plan.map(p => `<b>${p.qty}×</b> ${itemChip(p.id)}`).join(' ')}</p><p>${tx`Costs <b>${n(sparks)}</b> ${SPK()} and sells for <b>${n(gil)}</b> gil, leaving you with ${n(spGil + gil)}.`}</p>`
    : `<p>${tx`Your wallet is full: keep your ${SPK()} until you have spent some gil.`}</p>`;
}

const TIMED_WHAT = () => ({'Gain Experience': tw('earn 5,000 EXP from kills'), 'Spoils (Seals)': tw('get 3 seals from battle'),
  'Crack Treasure Caskets': tw('open 20 treasure caskets'), 'Physical Damage Kills': tw('20 kills with physical damage'), 'Magic Damage Kills': tw('20 kills with magic'),
  'Vanquish Aquans': tw('20 kills: crabs, pugils'), 'Vanquish Amorphs': tw('20 kills: worms, leeches, slimes'), 'Vanquish Arcana': tw('20 kills: bombs, magic pots, evil weapons'),
  'Vanquish Beasts': tw('20 kills: rabbits, sheep, tigers'), 'Vanquish Birds': tw('20 kills: birds, bats'), 'Vanquish Lizards': tw('20 kills: lizards, raptors'),
  'Vanquish Plantoids': tw('20 kills: mandragoras, funguars, saplings'), 'Vanquish Undead': tw('20 kills: skeletons, ghosts'), 'Vanquish Vermin': tw('20 kills: bees, beetles, crawlers, scorpions')});
function drawClock() {
  const what = TIMED_WHAT(), [now, ...next] = Logic.timedChallenges(Date.now(), 7);
  $('spClock').innerHTML = `<p class="big">${tx`On now: <b>${W(now.name)}</b> (${what[now.name]}), until ${when(now.end)}`}</p>
  <ul>${next.map(c => `<li><b>${when(c.start)}</b> ${W(c.name)} <span class="meta">${what[c.name]}</span></li>`).join('')}</ul>`;
}

function drawSparks() {
  const job = sparkJob(), lv = job === gJob ? level : Math.max(1, ME.jobs[job] || 1), kinds = KINDS(), rows = pickRows(job);
  const nowLv = {};   // the newest of each kind you can wear
  for (const [k, at] of rows) if (at <= lv) nowLv[k] = at;
  const all = rows.flatMap(r => r[2]);
  const pick = rows.map(([k, at, ids]) => `<tr class="${at > lv ? 'later' : nowLv[k] === at ? 'now' : 'done'}"><td data-l="${tx`Lv`}">${at}${nowLv[k] === at ? ` <span class="tag h">${tw('Now')}</span>` : ''}</td><td data-l="${tx`Type`}">${kinds[k]}</td><td data-l="${tx`Item`}">${ids.map(itemChip).join(' ')}</td><td data-l="${strip(SPK())}">${n(costOf(ids))}</td><td data-l="${tx`Shop pays`}">${n(sellsFor(ids))}</td></tr>`).join('');
  const best = [...SHOP.menu].filter(([menu, id, c]) => menu >= 3 && menu <= 9 && sellOf(id) >= c * 9.9).sort((a, b) => sellOf(b[1]) - sellOf(a[1])).slice(0, 8);
  const earn = [
    [tw('Timed challenge (above)'), tw('Given to you by itself'), tx`<b>300</b> per completion, about 15 a kill`, tw('As often as you like for 4 hours')],
    [tx`Daily: Vanquish Multiple Enemies (D)`, tw('30 kills'), tx`100 + a Copper Voucher (1,000)`, tw('Daily')],
    [tx`Daily: Heal for 500+ HP (D), Buff Allies (D)`, tw('30 big cures, or 50 buffs, on others'), tx`300 + a Copper Voucher (1,000) each`, tw('Daily')],
    [tx`Spoils 1: crystals`, tw('10 of one crystal from battle (keep Signet on)'), tx`<b>200</b>, so 20 a crystal`, tw('Repeats')],
    [tx`Spoils 2: drops`, tw('2 of one drop: Bat Wing, Rabbit Hide, Honey, Flint Stone, Lizard Skin, Beetle Shell and more'), tx`100`, tw('Repeats')],
    [tx`Vanquish Multiple Enemies I`, tw('200 kills'), tx`1,000, so 5 a kill`, tw('Repeats')],
    [tx`Deal 500+ Damage`, tw('200 hits of 500 damage or more'), tx`1,000`, tw('Repeats, once you hit that hard')],
    [tx`Conflict objectives for your area`, tw('10 kills there'), tw('A small sum'), tw('Repeats')]];
  const once = [
    [tw('Tutorial objectives'), tx`16 tasks of 100 each: <b>1,600</b>. Do these first`],
    [tw('Job levels'), tx`Level 30: 100, level 50: 200, level 75: 300. That is <b>600 for each job</b>`],
    [tw('Guild Masters and first syntheses'), tx`100 for speaking to each of 8 Guild Masters, and 100 for each of 8 first syntheses: up to <b>1,600</b>`],
    [tw('Heal for 500+ HP, 100 times'), tx`<b>2,000</b>`],
    [tw('Total Damage I, Total Damage Taken I, Total Healing I'), tx`<b>1,000</b> each, and 3,000 for each of the two steps after`],
    [tw('Vanquish Multiple Enemies II and III'), tx`2,000 at 500 kills, then <b>5,000</b> at 750`],
    [tw('Deal 10–20, 110–120, 310–320, 510–520 damage, 10 times each'), tx`300 each: easy with weak hits on weak monsters`],
    [tw('Missions, level cap quests, weapon skill and job quests'), tx`300 a mission, 100 a quest`]];

  $('sparksPane').innerHTML = `<h3 class="sec" id="sp-earn">${ic('roe')}${tx`Earn ${SPK()}`}</h3>
  <p class="sub">${tx`The fastest is the timed challenge: a new one every 4 hours, and it pays again each time you complete it. Take the other repeating objectives too, so each kill counts more than once.`}</p>
  <div class="panel clock" id="spClock"></div>
  <ol class="steps">
    <li><h3>${tx`1. Take once, forget`}</h3>${tx`Take the one-time objectives that fill up by themselves: damage, healing, damage taken, kills.`}</li>
    <li><h3>${tx`2. Before going out`}</h3>${tx`Take the crystal and drop objectives for your camp, Vanquish Multiple Enemies I and the area's Conflict objectives.`}</li>
    <li><h3>${tx`3. Play with the clock`}</h3>${tx`When the challenge suits you (a monster family near your level), fight that family for as long as you can.`}</li>
    <li><h3>${tx`4. Dailies`}</h3>${tx`Three daily objectives pay a Copper Voucher each. Finish them if vouchers work for your character.`}</li>
  </ol>
  <div class="tbl"><table class="stack spark"><thead><tr><th>${tx`Again and again`}</th><th>${tx`Do`}</th><th>${SPK()}</th><th>${tx`How often`}</th></tr></thead><tbody>${earn.map(([o, d, s, r]) => `<tr><td data-l="${tx`Objective`}"><b>${o}</b></td><td data-l="${tx`Do`}">${d}</td><td data-l="${strip(SPK())}">${s}</td><td data-l="${tx`How often`}">${r}</td></tr>`).join('')}</tbody></table></div>
  <div class="tbl"><table class="stack spark"><thead><tr><th>${tx`One time only`}</th><th>${SPK()}</th></tr></thead><tbody>${once.map(([o, s]) => `<tr><td data-l="${tx`Objective`}"><b>${o}</b></td><td data-l="${strip(SPK())}">${s}</td></tr>`).join('')}</tbody></table></div>
  <p class="cnt">${tx`For example, 34 timed challenges (680 kills) make about 10,000 ${SPK()}, enough to fill your wallet. EXP rings do not raise ${ROE()} rewards.`}</p>

  <h3 class="sec" id="sp-isakoth">${ic('shop')}${tx`Isakoth: what your ${SPK()} buy`}</h3>
  <p class="sub">${tx`Isakoth, in Bastok Markets (E-11), trades ${SPK()} for gear, skill books and a few items. Gear bought from him can be sold to any shop, which makes ${SPK()} the trial's best source of gil.`}</p>
  <ol class="steps">
    <li><h3>${tx`Talk to him`}</h3>${tx`Take and finish "First Step Forward" first. He asks no level to sell you a piece: a level 1 character can buy level 75 gear to sell.`}</li>
    <li><h3>${tx`Weekly limit`}</h3>${tx`You can spend 100,000 ${SPK()} a week. It resets on Sunday at 3 pm UK time (midnight in Japan).`}</li>
    <li><h3>${tx`Gil limit`}</h3>${tx`A trial character holds 100,000 gil at most, which is only about 10,000 ${SPK()} of gear. ${SPK()} don't count towards it, so save them and sell when you need gil.`}</li>
    <li><h3>${tx`Copper Vouchers`}</h3>${tx`Trade them to him: 1 voucher becomes 1,000 ${SPK()}. This is not checked on a trial account.`}</li>
  </ol>
  <h3 class="sec" id="sp-buy">${ic('gear')}${tx`What to buy for ${JB(JOBS[job])}`}</h3>
  <div class="tips">
    <div><h3>${tx`Weapons first`}</h3><p>${tx`A better weapon adds more than a better armour piece. Skip a step if you have something as good.`}</p></div>
    <div><h3>${tx`Nothing is wasted`}</h3><p>${tx`Sell a piece when you outgrow it: most give back 10 gil for each Spark.`}</p></div>
    <div><h3>${tx`Where he stops`}</h3><p>${tx`He sells no armour above level 50, and no rings or earrings you can wear. Get those from shops and quests.`}</p></div>
    <div><h3>${tx`Don't buy`}</h3><p>${tx`Rem's Tales, the Capacity Ring, Etched Memory and the whole Lv 99 menu: all for level 99, and shops won't take them.`}</p></div>
  </div>
  <div class="chips" id="spJobs" role="group" aria-label="${tx`Job`}">${JOBS.map((j, k) => `<button type="button" aria-pressed="${k === job}" data-j="${k}">${JB(j)}</button>`).join('')}</div>
  <p class="sub">${BUYS[job].note()}</p>
  <div class="tbl"><table class="stack spark"><thead><tr><th>${tx`Lv`}</th><th>${tx`Type`}</th><th>${tx`Item`}</th><th>${SPK()}</th><th>${tx`A shop pays (gil)`}</th></tr></thead><tbody>${pick}</tbody></table></div>
  <p class="cnt">${tx`Everything above: ${n(costOf(all))} ${SPK()}, and ${n(sellsFor(all))} gil back when sold. These picks are this guide's own choice, by damage, defence and stats.`}</p>

  <h3 class="sec" id="sp-gil">${ic('coin')}${tx`Sell for gil`}</h3>
  <p class="sub">${tx`Most pieces costing over 100 ${SPK()} sell for about 10 gil a Spark, so buy the dear ones: fewer trips and fewer bag slots. Buy a few, sell them at any shop, and stop at 100,000 gil.`}</p>
  <div class="spgil"><label>${tx`Gil you have now`} <input id="spGil" type="number" min="0" max="100000" step="1000" value="${spGil}"></label><div id="spPlan"></div></div>
  <div class="tbl"><table class="stack spark"><thead><tr><th>${tx`Best to sell`}</th><th>${SPK()}</th><th>${tx`A shop pays (gil)`}</th><th>${tx`Gil per Spark`}</th></tr></thead><tbody>${best.map(([, id, c]) => `<tr><td data-l="${tx`Item`}">${itemChip(id)}</td><td data-l="${strip(SPK())}">${n(c)}</td><td data-l="${tx`Shop pays`}">${n(sellOf(id))}</td><td data-l="${tx`Gil each`}">${(sellOf(id) / c).toFixed(1)}</td></tr>`).join('')}</tbody></table></div>
  <p class="cnt">${tx`Don't buy these to sell: ${itemChip(16593)} and ${itemChip(17955)} fetch 1 gil, a skill book fetches 103 gil for 200 ${SPK()}, and the 50 and 60 ${SPK()} pieces give back less than 10 a Spark.`}</p>

  <h3 class="sec" id="sp-all">${ic('list')}${tx`Everything he sells`}</h3>
  <p class="sub">${tx`The menus as you see them at Isakoth. With Copper Vouchers he also swaps them for other points, or 2 vouchers for a Pluton, Beitetsu or Riftborn Boulder (level 99 materials).`}</p>
  <div class="chips" id="spMenus" role="group" aria-label="${tx`Menu`}">${MENUS().map(([k, t]) => `<button type="button" aria-pressed="${k === spMenu}" data-menu="${k}">${t}</button>`).join('')}</div>
  <div class="spctl"><input class="find" id="spFind" type="search" placeholder="${tx`Search every menu`}" aria-label="${tx`Search every menu`}" value="${esc(spFind)}">
    <label>${tx`Order`} <select id="spSort">${[['menu', tw('As in the game')], ['ratio', tw('Most gil per Spark')], ['gil', tw('Most gil')], ['cost', tw('Cheapest')]].map(([k, t]) => `<option value="${k}"${k === spSort ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    <label class="tg"><input type="checkbox" id="spMine"${spMine ? ' checked' : ''}>${tx`Only what ${JB(JOBS[job])} can wear on the trial`}</label></div>
  <div id="spList"></div>
  <p class="cnt">${tx`Sources: BG Wiki <a href="https://www.bg-wiki.com/ffxi/Category:Sparks_Of_Eminence_Rewards">Sparks of Eminence rewards</a>, <a href="https://www.bg-wiki.com/ffxi/Category:Records_of_Eminence">Records of Eminence</a> and <a href="https://www.bg-wiki.com/ffxi/Copper_Voucher">Copper Voucher</a>, read 1 January 2027. The menu and shop prices are from game data, not checked at Isakoth on a trial account; BG Wiki gives no shop prices.`}</p>`;
  drawSellPlan(); drawClock(); drawShopList();
}
$('sparksPane').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.j !== undefined) { sView = +b.dataset.j; drawSparks() }
  else if (b.dataset.menu !== undefined) { spMenu = +b.dataset.menu; spFind = ''; drawSparks() }
});
$('sparksPane').addEventListener('input', e => {
  if (e.target.id === 'spFind') { spFind = e.target.value; drawShopList() }
  if (e.target.id === 'spGil') { spGil = Math.min(100000, Math.max(0, Math.round(+e.target.value) || 0)); drawSellPlan() }
});
$('sparksPane').addEventListener('change', e => {
  if (e.target.id === 'spSort') { spSort = e.target.value; drawShopList() }
  if (e.target.id === 'spMine') { spMine = e.target.checked; drawShopList() }
});

/* gear */
const SPARKS = new Map(D.sparks), CRAFT = new Map(), SHOPPED = new Set(D.shops.flatMap(s => s.stock.map(x => x[0])));
for (const r of D.recipes) if (!CRAFT.has(r.r) || CRAFT.get(r.r).lv > r.lv) CRAFT.set(r.r, r);
let gJob = +(store('ffxi-trial:job:v1') ?? 5), gSlot = 'wpn', gSrc = 'all', gWt = 'main';
const MAINSK = [[6, 5], [1], [11], [12], [3, 2], [2], [3], [7, 4], [5], [2], [25, 26]];
if (!(gJob >= 0 && gJob < 11)) gJob = 5;
// jobs picked on the Job tab, and on Gear or Crafting, only to look at them: null follows your own job
let jView = null, gView = null;
const gearJob = () => gView ?? gJob;
// gil a shop pays for an item (0: won't buy it), from desc.js
const sellOf = id => (window.DESC && window.DESC[id] && window.DESC[id][3]) || 0;
function drawSparksGear() {
  const bit = 1 << gearJob(), lo = Math.max(1, level - 9), hi = Math.min(75, level + 5);
  const typeOf = d => d.sk ? L2(SKILLS[d.sk]) : L2P((SLOTS.find(s => s[0] !== 'wpn' && d.slot & s[3]) || ['', 'Other', 'その他']).slice(1, 3));
  const rows = D.sparks.filter(([id]) => { const d = D.items[id]; return d && d.lv >= lo && d.lv <= hi && d.jobs & bit })
    .sort((a, b) => D.items[b[0]].lv - D.items[a[0]].lv || a[1] - b[1]);
  $('sparksGear').innerHTML = `<h3 style="margin-top:20px">${ic('roe')}${tx`Gear from ${ROE()}: earn ${SPK()}, buy at Isakoth, sell it on`}</h3>
  <p class="sub">${tx`${ROE()} objectives pay ${SPK()}. Isakoth in Bastok Markets (E-11) trades them for ${n(D.sparks.length)} pieces of gear, from 50 ${SPK()} for level 1 pieces. When you outgrow a piece, a shop pays about 10 gil for each ${page === 'en' ? NM('Spark', D.terms['term:Sparks']) : SPK()} it cost (less for the cheapest pieces). The ${TL('roe')} tab lists every price.`}</p>
  <ol class="steps">
    <li><h3>${tx`1. Start`}</h3>${tx`Talk to Isakoth, then take and finish the objective "First Step Forward" (Tutorial, Basics): 100 ${SPK()} and 300 EXP, and the rest of the list opens.`}</li>
    <li><h3>${tx`2. Earn`}</h3>${tx`Keep objectives active while you level (see the ${TL('roe')} tab). The timed challenges are the quickest: a new one every 4 hours, 300 ${SPK()} each time you complete it.`}</li>
    <li><h3>${tx`3. Buy`}</h3>${tx`Talk to Isakoth and choose the menu for your level: Lv.1–9, 10–19, 20–29, 30–39, 40–50, 51–70 or 71–98. You can spend up to 100,000 ${SPK()} a week; the limit resets on Sunday at 3 pm UK time.`}</li>
    <li><h3>${tx`4. Wear it`}</h3>${tx`From its level, if your job is listed on it. The table below lists only what your job can wear.`}</li>
    <li><h3>${tx`5. Sell it`}</h3>${tx`Sell what you outgrow to any shop. The trial lets you hold only 100,000 gil, so spend gil before you sell more.`}</li>
  </ol>
  <h3 style="margin-top:16px">${tx`${SPK()} gear for ${JB(JOBS[gearJob()])}, levels ${lo} to ${hi}`}</h3>
  <div class="tbl"><table class="stack"><thead><tr><th>${tx`Item`}</th><th>${tx`Lv`}</th><th>${tx`Type`}</th><th>${SPK()}</th><th>${tx`A shop pays`}</th></tr></thead><tbody>
    ${rows.slice(0, 60).map(([id, c]) => { const d = D.items[id]; return `<tr><td data-l="${tx`Item`}">${itemChip(id)}${d.lv > level ? ` <span class="tag h">${tw('soon')}</span>` : ''}</td><td data-l="${tx`Lv`}">${d.lv}</td><td data-l="${tx`Type`}">${typeOf(d)}${d.dmg ? ` · ${page === 'ja' ? 'D' : 'DMG '}${d.dmg}` : ''}</td><td data-l="${strip(SPK())}">${n(c)}</td><td data-l="${tx`Shop`}">${sellOf(id) ? GIL(sellOf(id)) : tw("won't buy")}</td></tr>` }).join('') || `<tr><td colspan="5">${tx`Nothing for this job between these levels.`}</td></tr>`}</tbody></table></div>
  <p class="cnt">${tx`${rows.length} pieces${rows.length > 60 ? tw(', first 60 shown') : ''}, highest level first, from ten levels below yours to five above. Job comes from the box above, level from My character. Prices and shop values are from the game's data; hover over an item for its stats.`}</p>`;
}
function drawGear() {
  $('gJob').innerHTML = JOBS.map((j, i) => `<option value="${i}"${i === gearJob() ? ' selected' : ''}>${JBP(j)}</option>`).join('');
  $('gSlot').innerHTML = SLOTS.map(s => `<option value="${s[0]}"${s[0] === gSlot ? ' selected' : ''}>${L2P([s[1], s[2]])}</option>`).join('');
  [...$('gSrc').options].forEach((o, i) => o.textContent = ui(['Any', 'NPC shop', 'Sparks', 'Crafting'][i], ['すべて', 'NPCショップ', 'エミネンス', '合成'][i]));
  $('gWtL').hidden = gSlot !== 'wpn';
  $('gWt').innerHTML = `<option value="main">${ui('Main for this job', '得意武器')}</option><option value="all">${ui('All', 'すべて')}</option>` + Object.entries(SKILLS).map(([k, v]) => `<option value="${k}">${L2P(v)}</option>`).join('');
  $('gWt').value = gWt;
  $('gLv').value = level; $('gLo').textContent = level;
  const mask = SLOTS.find(s => s[0] === gSlot)[3], bit = 1 << gearJob(), rows = [];
  for (const [id, d] of Object.entries(D.items)) {
    if (!d.lv || !(d.jobs & bit) || !(d.slot & mask) || d.lv > level + 5 || d.lv < level - 12 || /^Pet F|broth/i.test(d.en)) continue;
    if (gSlot === 'wpn' && gWt !== 'all' && !(gWt === 'main' ? d.sk && MAINSK[gearJob()].includes(d.sk) : d.sk == gWt)) continue;
    const src = [];
    if (d.buy && SHOPPED.has(+id)) src.push(['shop', tw('Shop'), `${esc(d.buy[1])}${SEP()}${ZN(d.buy[2])} · ${GIL(d.buy[0])}`]);
    if (SPARKS.has(+id)) src.push(['sparks', SPK(), tx`Isakoth · ${n(SPARKS.get(+id))}${sellOf(id) ? tx` · sells for ${n(sellOf(id))} gil` : ''}`]);
    if (CRAFT.has(+id)) { const r = CRAFT.get(+id); src.push(['craft', ui('Craft', '合成'), `${L2(CRAFTS[r.c])} ${r.lv}`]) }
    const use = gSrc === 'all' ? src : src.filter(s => s[0] === gSrc);
    if (use.length) rows.push([d, id, use]);
  }
  rows.sort((a, b) => b[0].lv - a[0].lv || a[0].en.localeCompare(b[0].en));
  $('gearList').innerHTML = rows.slice(0, 90).map(([d, id, src]) => `<div class="gi${d.lv > level ? ' up' : ''}" data-item="${id}" tabindex="0">${icon(id, '')}<b>${I(id)}</b><span class="meta">${tx`Lv ${d.lv}${d.sk ? tx` · ${L2(SKILLS[d.sk])} · DMG ${d.dmg} · Delay ${d.delay}` : ''}${d.lv > level ? ` <span class="tag h">${tw('soon')}</span>` : ''}`}</span><span class="src">${src.map(s => `<span class="tag">${s[1]}</span>${s[2]}`).join('<br>')}</span></div>`).join('') || tx`<p class="sub">${tx`Nothing for this job and type near this level. Try another type or source.`}</p>`;
  $('gearCnt').textContent = tx`${rows.length} items from level ${Math.max(1, level - 12)} to ${Math.min(75, level + 5)}${rows.length > 90 ? tw(', highest 90 shown') : ''}. Dashed cards are for the next few levels.`;
  drawSparksGear();
  $('equipHow').innerHTML = `
    <div><h3>${ic('gear')}${tx`Change equipment`}</h3><ul><li>${tx`Main menu, ${TE('term:Equipment', 'Equipment')}: pick a slot, then the item`}</li><li>${tx`Or type <code>/equip main "${IP(16465)}"</code>. Slots: main, sub, range, ammo, head, body, hands, legs, feet, neck, waist, ear1, ear2, ring1, ring2, back`}</li><li>${tx`You can wear an item from its level, if your job is listed on it`}</li></ul></div>
    <div><h3>${ic('key')}${tx`Swap sets with one key`}</h3><ul><li>${tx`Put several <code>/equip</code> lines in one macro, for example your weapon and armour for fighting`}</li><li>${tx`Keep a second macro for resting gear, so you swap back with one key`}</li></ul></div>
    <div><h3>${ic('shop')}${tx`Where to buy`}</h3><ul><li>${tx`Bastok's shops carry most gear up to about level 50; Jeuno's shops in ${ZN(244)} and ${ZN(245)} carry more`}</li><li>${tx`Sell old gear to any shop for gil. You can hold up to 100,000`}</li><li>${tx`${SPK()} gear is often the best choice: you earn ${SPK()} from objectives just by playing`}</li></ul></div>`;
}
$('gJob').addEventListener('change', e => { gView = +e.target.value; all() });
$('gSlot').addEventListener('change', e => { gSlot = e.target.value; drawGear() });
$('gSrc').addEventListener('change', e => { gSrc = e.target.value; drawGear() });
$('gWt').addEventListener('change', e => { gWt = e.target.value; drawGear() });
$('gLv').addEventListener('input', e => set(+e.target.value));

/* crafting */
let cCraft = 'Smith', cLv = 20;
function drawCraft() {
  $('craftIntro').innerHTML = tx`${TE('term:Synthesis', 'Synthesis')} turns a crystal and materials into an item. On the trial it is a way to make gear you can't buy, not a way to earn gil: you can't sell to other players and you can hold only 100,000 gil.`;
  $('craftHow').innerHTML = `
    <div><h3>${ic('craft')}${tx`How to make something`}</h3><ul><li>${tx`Get the crystal: monsters drop them while you have Signet`}</li><li>${tx`Buy the materials from a guild shop or general shop, or collect them from monsters`}</li><li>${tx`Main menu, ${TE('term:Synthesis', 'Synthesis')}: choose the crystal, add the materials, then start`}</li></ul></div>
    <div><h3>${ic('chart')}${tx`Raising your skill`}</h3><ul><li>${tx`You gain skill from recipes at or a little above your skill. Recipes far below your skill give nothing`}</li><li>${tx`Harder recipes can fail and lose some materials`}</li><li>${tx`Every 10 skill levels you stop until you pass the guild's rank test: ask that guild's master`}</li></ul></div>
    <div><h3>${ic('job')}${tx`Which craft for which job`}</h3><ul><li>${tx`${L2(CRAFTS.Smith)}: swords, daggers, axes and metal armour`}</li><li>${tx`${L2(CRAFTS.Leather)}: light armour for ${JB('Thief')} and ${JB('Monk')}`}</li><li>${tx`${L2(CRAFTS.Cloth)}: robes for mages`}</li><li>${tx`${L2(CRAFTS.Wood)}: bows, staves and shields`}</li></ul></div>`;
  $('guildRows').innerHTML = D.guilds.map(g => `<tr><td>${L2(CRAFTS[g.craft])}</td><td>${esc(g.npc)}</td><td>${ZN(g.z)}</td></tr>`).join('');
  $('cCraft').innerHTML = Object.entries(CRAFTS).filter(([k]) => D.recipes.some(r => r.c === k)).map(([k, v]) => `<option value="${k}"${k === cCraft ? ' selected' : ''}>${L2P(v)}</option>`).join('');
  $('cJob').innerHTML = $('gJob').innerHTML; $('cJob').value = gearJob();
  $('cLv').value = cLv; $('cLo').textContent = cLv;
  const bit = 1 << gearJob(), list = D.recipes.filter(r => r.c === cCraft && r.lv <= cLv && D.items[r.r].jobs & bit).sort((a, b) => b.lv - a.lv);
  $('recList').innerHTML = list.slice(0, 60).map(r => { const d = D.items[r.r];
    return `<div class="rec"><div class="ch" data-item="${r.r}" tabindex="0">${icon(r.r, '')}<div><b>${I(r.r)}${r.q > 1 ? ' ×' + r.q : ''}</b><div class="meta">${tx`${L2(CRAFTS[r.c])} ${r.lv}${Object.entries(r.sub).map(([k, v]) => `, ${L2(CRAFTS[k])} ${v}`).join('')} · wear at Lv ${d.lv}`}</div></div></div>
    <div class="ing"><span data-item="${r.x}" tabindex="0">${icon(r.x)}${I(r.x)}</span>${r.in.map(([i, c]) => { const b = D.items[i]?.buy; return `<span data-item="${i}" tabindex="0">${icon(i)}${I(i)}${c > 1 ? ' ×' + c : ''} <small>${b ? `${esc(b[1])}${SEP()}${GIL(b[0])}` : tw('not sold')}</small></span>` }).join('')}</div></div>` }).join('') || tx`<p class="sub">${tx`No recipes for this job at this skill. Raise the skill or pick another craft.`}</p>`;
  $('recCnt').textContent = tx`${list.length} recipes${list.length > 60 ? tw(', highest 60 shown') : ''}. "Not sold" means it comes from monsters, gathering or another recipe.`;
}
$('cCraft').addEventListener('change', e => { cCraft = e.target.value; drawCraft() });
$('cJob').addEventListener('change', e => { gView = +e.target.value; all() });
$('cLv').addEventListener('input', e => { cLv = +e.target.value; drawCraft() });

/* chart */
const svg = $('climb'), P = {l: 38, r: 4, t: 34, b: 24};
let geo = {bw: 1};
const draw = () => {
  const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
  const bw = (W - P.l - P.r) / 74, y = v => H - P.b - (H - P.t - P.b) * v / 42000, gap = bw > 7 ? 2 : 1; geo = {bw};
  let s = '';
  for (const v of [0, 10000, 20000, 30000, 40000]) s += `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" stroke="#ffffff${v ? '2e' : '80'}"/><text x="${P.l - 8}" y="${y(v) + 4}" text-anchor="end">${v ? v / 1000 + 'K' : 0}</text>`;
  need.forEach((v, i) => { const L = i + 1, w = bw - gap, x = P.l + i * bw + gap / 2, h = H - P.b - y(v), r = Math.min(4, w / 2, h);
    s += `<path d="M${x} ${H - P.b}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z" fill="${L == level ? '#ff8a5f' : L < level ? '#7f9fe8' : '#ffffff'}"/>` });
  caps.forEach(c => { const x = P.l + (c - 1) * bw; s += `<line x1="${x}" x2="${x}" y1="20" y2="${y(need[c - 1]) - 5}" stroke="#ffffffb0"/><text class="g" x="${x}" y="14" text-anchor="middle">${c}</text>` });
  s += `<text x="${P.l + 48 * bw - 14}" y="14" text-anchor="end">${tx`Cap quests at`}</text>`;
  for (const l of [1, 10, 20, 30, 40, 50, 60, 70]) s += `<text x="${P.l + (l - .5) * bw}" y="${H - 5}" text-anchor="middle">${l}</text>`;
  svg.innerHTML = s;
};
const bandsExp = [[1,50],[50,55],[55,60],[60,65],[65,70],[70,75]].map(([a, b]) => [a, b, cum[b - 1] - cum[a - 1]]);
function drawLevel() {
  $('lv').value = level; $('lo').textContent = level;
  const camps = [...new Set([...REG.filter(r => level >= r.lo && level <= r.hi).map(r => r.z), ...EXTRA.filter(e => level >= e[1] && level <= e[2]).map(e => e[0])])];
  $('nCamp').innerHTML = level == 75 ? tw('Done. You are at the trial cap') : `${camps.slice(0, 3).map(Z).join(SEP())}${camps.length > 3 ? tx`, and ${camps.length - 3} more` : ''}<br><button type="button" id="seeCamps">${tx`See every choice`}</button>`;
  const i = level <= 50 ? 0 : level <= 55 ? 1 : level <= 60 ? 2 : level <= 65 ? 3 : level <= 70 ? 4 : -1, q = quests()[i];
  $('nQuest').innerHTML = !q ? tw('None left') : level < q[2] ? tx`${Q(q[3])}, at level ${q[2]}${level >= 18 ? tw('. Keep doing Bastok missions') : ''}` : tx`${Q(q[3])}. You can do it now`;
  $('nExp').textContent = tx`${n(total - cum[level - 1])} (${Math.round(cum[level - 1] / total * 100)}% done)`;
  $('bars').innerHTML = bandsExp.map(([a, b, v]) => `<li class="${level >= a && level < b ? 'on' : ''}"><span>${a}–${b}</span><span class="t"><i style="width:calc((100% - 76px)*${v / 235550})"></i>${n(v)}</span></li>`).join('');
  draw();
}
function set(l) { level = l; store('ffxi-trial:level:v1', l); band = bandOf(level); all() }
$('lv').addEventListener('input', e => set(+e.target.value));
$('nCamp').addEventListener('click', e => { if (e.target.id === 'seeCamps') show('camps') });
const at = e => Math.min(74, Math.max(1, Math.floor((e.clientX - svg.getBoundingClientRect().left - P.l) / geo.bw) + 1));
const tip = $('tip');
svg.addEventListener('pointermove', e => { const L = at(e); tip.innerHTML = tx`<b>${n(need[L - 1])} EXP</b>Level ${L} to ${L + 1}`; tip.style.display = 'block';
  const w = tip.offsetWidth; tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, e.clientX - w / 2)) + 'px'; tip.style.top = e.clientY - 66 + 'px' });
svg.addEventListener('pointerleave', () => tip.style.display = 'none');
svg.addEventListener('click', e => set(at(e)));
const ro = new ResizeObserver(draw); ro.observe(svg);

/* item hover box: the game's own description of an item, in both languages */
const DESC = window.DESC || {};
const JOBAB = ['WAR', 'MNK', 'WHM', 'BLM', 'RDM', 'THF', 'PLD', 'DRK', 'BST', 'BRD', 'RNG', 'SAM', 'NIN', 'DRG', 'SMN', 'BLU', 'COR', 'PUP', 'DNC', 'SCH', 'GEO', 'RUN'];
function itemTip(id) {
  const d = ITEM(id); if (!d) return '';
  const [de, dj, fl] = DESC[id] || ['', '', 0];
  const own = page === 'ja', main = own && d.ja ? d.ja : d.en, other = own ? d.en : d.ja;
  const [d1, d2] = own ? [dj, de] : [de, dj];
  const jobs = d.jobs ? (d.jobs === 4194303 ? tw('All jobs') : JOBAB.filter((_, k) => d.jobs & (1 << k)).join(' ')) : '';
  const src = [];
  if (d.buy && SHOPPED.has(+id)) src.push(tx`Shop: ${esc(d.buy[1])}, ${ZN(d.buy[2])} · ${n(d.buy[0])} gil`);
  if (COST.has(+id)) src.push(tx`Isakoth, Bastok Markets (E-11) · ${n(COST.get(+id))} ${SPK()}`);
  if (DESC[id]) src.push(DESC[id][3] ? tx`A shop pays ${n(DESC[id][3])} gil for it` : tw("Shops won't buy it"));
  const meta = `${fl & 1 ? '<span class="tag">Rare</span>' : ''}${fl & 2 ? '<span class="tag">Ex</span>' : ''}${d.lv ? tx`Lv ${d.lv}${jobs ? ' · ' + jobs : ''}` : ''}`;
  return `<b>${esc(main)}</b>${other && other !== main ? `<span class="o">${esc(other)}</span>` : ''}${meta ? `<p class="m">${meta}</p>` : ''}${d1 ? `<p>${esc(d1)}</p>` : ''}${d2 ? `<p class="m">${esc(d2)}</p>` : ''}${src.length ? `<p class="m">${src.join('<br>')}</p>` : ''}`;
}
let tipFor = null;
function showTip(el) {
  const h = el.dataset.item ? itemTip(el.dataset.item) : esc(el.dataset.tip); if (!h) return;
  tipFor = el; tip.className = el.dataset.item ? 'item' : 'item text'; tip.innerHTML = h; tip.style.display = 'block';
  const r = el.getBoundingClientRect(), w = tip.offsetWidth, ht = tip.offsetHeight;
  tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, r.left)) + 'px';
  tip.style.top = (r.bottom + 8 + ht < innerHeight ? r.bottom + 8 : Math.max(8, r.top - ht - 8)) + 'px';
}
function hideTip() { if (!tipFor) return; tipFor = null; tip.style.display = 'none'; tip.className = '' }
document.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const el = e.target.closest('[data-item],[data-tip]'); if (el) { if (el !== tipFor) showTip(el) } else hideTip() });
document.addEventListener('click', e => { if (e.target.closest('a')) return; const el = e.target.closest('[data-item]') || (e.target.closest('summary') ? null : e.target.closest('span[data-tip],h3[data-tip]')); if (el && el !== tipFor) showTip(el); else hideTip() });
document.addEventListener('focusin', e => { const el = e.target.closest('[data-item],[data-tip]'); if (el) showTip(el) });
document.addEventListener('focusout', hideTip);
document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip() });
addEventListener('scroll', hideTip, {passive: true});

/* glossary: [English, abbreviation, Japanese, from the Japanese wiki (not the game's own text), meaning, 意味, tab] */
const TERMS = [
  ['Getting started', [
    ['Free Trial', 'FT', 'フリートライアル', 1, 'The free version of the game: original areas only, levels up to 75, no auction house or trading.', '無料体験版。初期エリアのみ、レベル75まで、競売やトレードは不可。', 'rules'],
    ['Experience points', 'EXP', '経験値', 1, 'Points for defeating monsters. Enough of them raises your level.', 'モンスターを倒すともらえる。一定量でレベルが上がる。', 'plan'],
    ['Chain bonus', '', 'チェーンボーナス', 1, 'Extra EXP for defeating monsters one after another without a long gap.', '間を空けずに続けて倒すと増える経験値。', 'fast'],
    ['Main job', '', 'メインジョブ', 0, 'The job you play and level.', '自分が使い、育てるジョブ。', 'job'],
    ['Support job', 'sub', 'サポートジョブ', 0, 'A second job that adds its abilities at up to half your level. Unlocked at level 18.', 'レベルの半分までのアビリティを使える2つ目のジョブ。レベル18で解放。', 'job'],
    ['Limit Break quests', '', '限界突破クエスト', 1, "Maat's five quests that raise the level cap from 50 to 75.", 'レベル上限を50から75へ上げるマートのクエスト。', 'caps'],
    ['Testimony', '', '証', 1, "The item you trade to Maat to fight him for the 70 → 75 cap, such as Thief's Testimony (偉大なシーフの証).", 'マートとの戦い（70→75）に渡すアイテム。例：偉大なシーフの証。', 'caps'],
    ['Key item', '', 'だいじなもの', 0, "A quest item kept in its own list. It can't be dropped or traded.", '専用リストに入るアイテム。捨てたり渡したりできない。', ''],
    ['Mog House', '', 'モグハウス', 0, 'Your room in town: change job and store items.', '自分の部屋。ジョブチェンジや荷物の保管ができる。', '']]],
  ['Fighting', [
    ['TP', '', 'TP', 0, 'Points gained by hitting and being hit. At 1,000 you can use a weapon skill.', '攻撃や被弾でたまる。1000でウェポンスキルが使える。', 'fast'],
    ['Weapon skill', 'WS', 'ウェポンスキル', 1, 'A strong attack that spends your TP.', 'TPを使う強力な技。', 'fast'],
    ['Skillchain', 'SC', '連携', 1, 'Two weapon skills in a row that combine for extra damage.', '続けて出した2つのウェポンスキルが合わさり、追加ダメージが出る。', 'fast'],
    ['Magic burst', 'MB', 'マジックバースト', 1, 'A spell of the right element cast right after a skillchain, for extra damage.', '連携の直後に合う属性の魔法を撃つと、ダメージが増える。', 'trust'],
    ['Enmity', 'hate', '敵対心', 0, 'How angry a monster is at each party member. It attacks the one with the most.', 'モンスターの怒りの度合い。一番高い人が狙われる。', ''],
    ['Provoke', '', '挑発', 0, "A Warrior ability that pulls the monster's attention onto you.", '敵の注意を自分に向ける戦士のアビリティ。', ''],
    ['Sneak / Invisible', '', 'スニーク / インビジ', 0, 'Hide from monsters that notice you by sound (Sneak) or by sight (Invisible).', '音で気づく敵（スニーク）、目で気づく敵（インビジ）から姿を隠す。', ''],
    ['Signet', '', 'シグネット', 0, "A buff from your nation's gate guard. With it on, monsters drop crystals and you earn Conquest Points.", '国の門番がかけてくれる効果。クリスタルが手に入り、個人戦績がたまる。', 'fast'],
    ['Dedication', '', '専心', 0, 'The EXP bonus an EXP ring gives. Only one can be on you at a time.', '経験値の指輪で付く効果。同時に1つだけ。', 'fast']]],
  ['Trust', [
    ['Trust', '', 'フェイス', 0, 'Magic that calls NPCs to fight beside you. Three at a time on the trial.', 'NPCを呼んで一緒に戦う魔法。トライアルでは3人まで。', 'trust'],
    ['Cipher', '', '盟', 1, 'An item (盟-…) you trade to Clarion Star in Port Bastok to learn a new Trust.', 'バストゥーク港のClarion Starに渡すと新しいフェイスを覚えるアイテム（盟-…）。', 'trust'],
    ['Trust permit', '', 'バストゥークのフェイス使用許可証', 0, 'The key item from the quest Trust: Bastok. You need it before any cipher.', 'クエスト「新魔法フェイス（バストゥーク）」でもらう。盟を使う前に必要。', 'trust']]],
  ['Tasks and points', [
    ['Records of Eminence', 'RoE', 'エミネンス・レコード', 0, 'A list of tasks that pay EXP and Sparks.', '経験値とエミネンスがもらえる目標のリスト。', 'roe'],
    ['Sparks', '', 'エミネンス', 0, 'The Records of Eminence currency. Spend it on gear at Isakoth in Bastok Markets.', 'エミネンス・レコードの通貨。バストゥーク商業区のIsakothで装備と交換。', 'roe'],
    ['Fields of Valor', 'FoV', 'フィールド・オブ・ヴァラー', 1, 'Training regimes outdoors, from the Field Manual books.', '屋外の訓練。Field Manualで受ける。', 'camps'],
    ['Grounds of Valor', 'GoV', 'グラウンド・オブ・ヴァラー', 1, 'Training regimes in dungeons, from the Grounds Tome books.', 'ダンジョンの訓練。Grounds Tomeで受ける。', 'camps'],
    ['Training regime', '', '訓練', 1, 'A "defeat these monsters" task. Repeat it for EXP and tabs.', '「この敵を倒せ」という課題。繰り返すと経験値とタブがもらえる。', 'camps'],
    ['Tabs', '', 'タブ', 0, 'The Fields and Grounds of Valor currency, for Sneak, Invisible and other buffs.', 'ヴァラーの通貨。スニークやインビジなどと交換できる。', 'camps'],
    ['Conquest', '', 'コンクェスト', 0, "The three nations' weekly contest for control of each region.", '3国が各地方の支配を競う、週ごとの戦い。', ''],
    ['Conquest Points', 'CP', '個人戦績', 0, 'Points earned with Signet on. Spend them on EXP bands at your nation\'s overseers.', 'シグネット中にたまるポイント。経験値の指輪と交換できる。', 'points'],
    ['Login points', '', 'ログインポイント', 0, 'Points for logging in each day during the monthly login campaign (継続ログインキャンペーン).', '毎月のログインキャンペーン中、ログインするとたまるポイント。', 'login'],
    ['Rank', '', 'ランク', 0, 'Your standing in your nation, raised by missions. Rank 3 and 6 unlock Trusts.', '国での地位。ミッションで上がる。ランク3と6でフェイスが増える。', 'caps'],
    ['Mission', '', 'ミッション', 0, "Your nation's story line. Finishing missions raises your rank.", '国のストーリー。クリアするとランクが上がる。', 'trust'],
    ['Quest', '', 'クエスト', 0, 'A task from a townsperson. Some unlock jobs, Trusts or the level cap.', '町の人からの依頼。ジョブ、フェイス、レベル上限が解放されるものも。', '']]],
  ['Getting around', [
    ['Chocobo', '', 'チョコボ', 0, 'The big bird people ride.', '乗り物になる大きな鳥。', 'mounts'],
    ['Chocobo license', '', 'チョコボ乗り免許証', 0, 'The key item that lets you ride. Earned at level 20 in Jeuno.', 'チョコボに乗るための「だいじなもの」。レベル20でジュノで取る。', 'mounts'],
    ['Mount', '', 'マウント', 0, 'A creature you call to ride, from your own list, with no stable.', '厩舎に行かずに呼び出して乗れる乗り物。', 'mounts'],
    ['Home Point', 'HP', 'ホームポイント', 1, 'A crystal where you return after being knocked out. Touch one to teleport between them.', '戦闘不能後に戻る場所。触れるとホームポイント間を移動できる。', 'fast'],
    ['Survival Guide', '', 'サバイバルガイド', 1, 'A book in many areas. Touch it to teleport between guides you have found.', '各地にある本。見つけたガイド同士を移動できる。', 'fast'],
    ['Outpost', 'OP', 'アウトポスト', 1, "Your nation's post in a region. Your nation can teleport you there for Conquest Points.", '各地方にある国の拠点。個人戦績でテレポしてもらえる。', ''],
    ['Warp', '', 'デジョン', 0, 'Magic that returns you to your Home Point, as on the Warp Ring and Instant Warp scrolls.', 'ホームポイントに戻る魔法。デジョンリングや呪符デジョンで使える。', 'fast']]],
  ['Not on the trial', [
    ['Auction House', 'AH', '競売所', 0, 'Buying and selling with other players.', 'プレイヤー同士の売買。', 'rules'],
    ['Bazaar', '', 'バザー', 0, 'Selling items from your character to other players.', '自分のキャラクターで他の人に品物を売る。', 'rules'],
    ['Delivery Box', '', 'ポスト', 0, 'Sending items and gil to other characters.', '他のキャラクターにアイテムやギルを送る。', 'rules'],
    ['Unity', '', 'ユニティ', 0, 'A player group system with its own rewards.', '報酬のあるプレイヤーの集まり。', 'rules']]],
  ['Crafting', [
    ['Synthesis', '', '合成', 0, 'Making items from a crystal and materials.', 'クリスタルと素材でアイテムを作ること。', 'craft'],
    ['Guild shop', '', 'ギルドショップ', 0, "A craft guild's shop that sells materials.", '素材を売っている各ギルドの店。', 'craft']]],
  ['Places and expansions', [
    ['Bastok', '', 'バストゥーク共和国', 0, 'Your nation in this guide.', 'このガイドの所属国。', ''],
    ["San d'Oria", '', 'サンドリア王国', 0, 'The western nation. Its starter quest gives Excenmille.', '西の国。最初のクエストでエグセニミルがもらえる。', 'trust'],
    ['Windurst', '', 'ウィンダス連邦', 0, 'The southern nation. Its starter quest gives Kupipi.', '南の国。最初のクエストでクピピがもらえる。', 'trust'],
    ['Rise of the Zilart', '', 'ジラートの幻影', 0, 'The first expansion (Norg, Kazham and more). Not on the trial.', '最初の拡張ディスク。トライアルでは不可。', 'rov'],
    ['Chains of Promathia', '', 'プロマシアの呪縛', 0, 'The second expansion. Not on the trial.', '2つ目の拡張ディスク。トライアルでは不可。', ''],
    ['Treasures of Aht Urhgan', '', 'アトルガンの秘宝', 0, 'The third expansion. Not on the trial.', '3つ目の拡張ディスク。トライアルでは不可。', ''],
    ['Wings of the Goddess', '', 'アルタナの神兵', 0, 'The fourth expansion. Not on the trial.', '4つ目の拡張ディスク。トライアルでは不可。', ''],
    ['Seekers of Adoulin', '', 'アドゥリンの魔境', 0, 'The fifth expansion. Not on the trial.', '5つ目の拡張ディスク。トライアルでは不可。', ''],
    ["Rhapsodies of Vana'diel", 'RoV', 'ヴァナ・ディールの星唄', 0, 'A free mission line. The trial can do its first four missions.', '無料のミッション。トライアルでも最初の4つはできる。', 'rov']]]];
let termQ = '';
function drawTerms() {
  const q = termQ.trim().toLowerCase();
  const hit = t => !q || [t[0], t[1], t[2], t[4], t[5], tw(t[4]), word(t[0])].some(x => x.toLowerCase().includes(q));
  // the Japanese page puts the Japanese word first and says the meaning once
  const row = ([en, ab, ja, wiki, m, mj, k]) => {
    const enCell = `<td data-l="${tx`English`}"><b>${esc(en)}</b>${ab ? ` <span class="ab">${esc(ab)}</span>` : ''}</td>`, jaCell = `<td data-l="日本語"><span class="jt">${esc(ja)}</span>${wiki ? '<small> *</small>' : ''}</td>`;
    const meaning = `<td data-l="${tx`Meaning`}">${tw(m)}${k ? tx` See the ${TL(k)} tab.` : ''}</td>`;
    return `<tr>${page === 'ja' ? jaCell + enCell + meaning : `${enCell}${jaCell}${meaning}<td data-l="意味" lang="ja">${esc(mj)}</td>`}</tr>`;
  };
  const groups = TERMS.map(([g, rows]) => [g, rows.filter(hit)]).filter(([, rows]) => rows.length);
  $('termsPane').innerHTML = `<h2>${tx`Glossary: the words of the game in English and Japanese`}</h2>
  <p class="sub">${tx`Each term as the English game shows it, the Japanese game's word for it, and what it means in both languages. Use it to read the Japanese client or Japanese guides.`}</p>
  <input class="find" id="termFind" type="search" placeholder="${tx`Search in English or Japanese`}" aria-label="${tx`Search the glossary`}" value="${esc(termQ)}">
  ${groups.map(([g, rows]) => `<h3 style="margin-top:16px">${tw(g)}</h3>
  <div class="tbl"><table class="stack gl"><thead><tr>${page === 'ja' ? '<th>日本語</th><th>英語</th><th>意味</th>' : `<th>${tx`English`}</th><th>日本語</th><th>${tx`Meaning`}</th><th>意味</th>`}</tr></thead><tbody>
    ${rows.map(row).join('')}</tbody></table></div>`).join('') || tx`<p class="sub" style="margin-top:12px">${tx`No term matches.`}</p>`}
  <p class="cnt">${tx`Japanese terms come from the game client's own menus and item texts. Those marked * come from the Japanese fan wiki <a href="https://wiki.ffo.jp/">FF11用語辞典</a>, because the client's menus don't use them. Names of people stay in English, as in the rest of this guide.`}</p>`;
}
$('termsPane').addEventListener('input', e => { if (e.target.id !== 'termFind') return; termQ = e.target.value; const at = e.target.selectionStart; drawTerms(); const f = $('termFind'); f.focus(); f.setSelectionRange(at, at) });

/* the Now tab: what to do next, from My character */
// Gain Experience Points: Sunday 03:00, Monday 19:00 and Wednesday 11:00 Pacific (UTC-8), 4 hours each (BG Wiki)
const GAINEXP = [[0, 11, 4], [2, 3, 4], [3, 19, 4]], SPARKS_RESET = [[0, 15, 0]];
const LOGIN_EARN_END = Date.UTC(2027, 0, 4, 14, 0), LOGIN_SWAP_END = Date.UTC(2027, 0, 11, 14, 59);
const when = ms => new Date(ms).toLocaleString({en: 'en-GB', zh: 'zh-TW', ja: 'ja-JP'}[page], {weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
// the best three you own for your job: the job's team if you have it, else the strongest you own per role
function teamNow() {
  const rec = TEAMS[gJob];
  for (const t of [rec[1], rec[0]]) if (hasAll(t)) return t;
  const owned = role => STRENGTH.find(x => x[0] === role)[1].map(x => x[0]).filter(hasT);
  const dmg = [...new Set(['Shantotto II', 'Tenzen', ...owned('Melee'), ...owned('Magic damage'), ...owned('Ranged')])].filter(hasT);
  const team = [];
  if (gJob !== 6 && owned('Tank')[0]) team.push(owned('Tank')[0]);          // Paladins tank themselves
  if (gJob !== 2 && gJob !== 4 && owned('Healer')[0]) team.push(owned('Healer')[0]);   // White and Red Mages heal
  for (const t of [...dmg, ...owned('Tank'), ...owned('Healer'), ...owned('Support')]) if (team.length < 3 && !team.includes(t)) team.push(t);
  return team;
}
function drawNow() {
  if (!NOWDATA.tut || !NOWDATA.order || !NOWDATA.rov) return;
  const now = Date.now(), acts = [], go = k => tx`<a href="#${k}" data-tab="${k}" class="go">Open ${TL(k).replace(/<[^>]+>/g, '')} →</a>`;
  const add = (pri, title, body, tabKey, step) => acts.push({pri, title, body, tabKey, step});
  const subOn = ME.sub >= 0 || isDone('set:sub');
  const cap = quests().find(([a, b, s]) => level >= s && level <= a);
  if (cap) add(1, tx`Level cap quest: ${Q(cap[3])}`, level >= cap[0] ? tx`You are at the cap of ${cap[0]}: you gain no more levels until it is done.` : tx`You can do it now, before you reach ${cap[0]}.`, 'caps');
  if (level < 5) add(2, tw('Reach level 5'), tw('Trusts and most tutorial quests start at level 5. Fight just outside Bastok.'), 'camps');
  const tk = NOWDATA.tut.findIndex((x, k) => !isDone(`tut:${k + 1}`));
  if (tk >= 0 && NOWDATA.tut[tk][2] !== false) add(3, tx`Tutorial quest ${tk + 1}: ${NOWDATA.tut[tk][0]}`, NOWDATA.tut[tk][1], 'plan', `tut:${tk + 1}`);
  if (level >= 18 && !subOn) add(4, tw('Unlock your support job'), tx`Do ${Q('Elder Memories')} with Isacio in ${Z('Selbina')} (G-10), or use Gilgamesh's letter from Rhapsodies mission 1-4. Then set it in My character.`, 'plan', 'set:sub');
  if (subOn && !hasRing('echad')) add(4.2, tx`Collect ${I(27556)}`, tx`Your support job finishes Gulldago's tenth tutorial quest: talk to him in Bastok Markets (D-11).`, 'fast', 'tut:10');
  const rk = NOWDATA.rov.findIndex(([m]) => !isDone('rov:' + m));
  if (rk >= 0 && level >= 3) { const [m, , title, what] = NOWDATA.rov[rk]; add(subOn ? 9 : 4.5, tx`Rhapsodies ${m}: ${W(title)}`, what, 'rov', 'rov:' + m) }
  const om = ORDERMETA();
  NOWDATA.order.forEach(([lv, how], k) => { const [id, ts, need] = om[k];
    if (!hasAll(ts) && need) add(5 + k / 100, `${TRUST()}: ${(how.match(/<b>(.*?)<\/b>/) || ['', lv])[1].replace(/[.。]$/, '')}`, how.replace(/<b>.*?<\/b>\s*/, ''), 'trust', id) });
  if (level >= 45 && ME.rank < 4) add(6, tw('Bastok missions: reach Rank 4'), tx`The level 56 cap quest needs Rank 4 and Mission 4-1 started. You are Rank ${ME.rank}.`, 'missions');
  else if (ME.rank < 3 && level >= 20) add(8.5, tw('Bastok missions'), tx`Rank 3 unlocks ${SP('Ayame')}, ${SP('Curilla')} and ${SP('Nanaa Mihgo')}. You are Rank ${ME.rank}.`, 'missions');
  if (now < LOGIN_SWAP_END && !hasT('Shantotto II')) add(7, tx`Login points: ${SP('Shantotto II')}`, tx`150 points at the Greeter Moogle in Port Bastok (J-13). ${Logic.daysLeft(now, LOGIN_SWAP_END)} days left to exchange.`, 'login');
  if (now < JUBILEE_END && !hasRing('jubilee')) add(7.5, tx`Log in for the ${I(27593)}`, tx`It arrives by itself: +50% EXP while you wear it, until 31 January. Then tick it in My character.`, 'fast');
  if (level >= 6 && !['empress', 'chariot', 'emperor'].some(hasRing)) add(9.5, tw('Get an EXP band'), tx`${I(15762)} for 1,000 Conquest Points from Rabid Wolf, I.M. (Bastok Markets E-11), or free with the fifth tutorial quest's voucher.`, 'fast');
  if (level >= 20 && !mountDone('licence')) add(4.6, tw('Get your chocobo licence'), tx`${Q("Chocobo's Wounds")}: Brutus in ${Z('Upper Jeuno')} (G-7), with 4 ${I(534)}.`, 'mounts', 'mt:licence');
  if (level >= 20 && !mountDone('raptor')) add(4.7, tw('Get the raptor mount'), tx`${Q('Full Speed Ahead!')}: Mapitoto in ${Z('Upper Jeuno')} (G-7), after the licence.`, 'mounts', 'mt:raptor');
  if (now < STARLIGHT_END && !mountDone('buffalo')) add(7.1, tw('Buffalo mount, until 31 December'), tx`Three cowbells from the Starlight event moogle, traded in Jeuno. ${Logic.daysLeft(now, STARLIGHT_END)} days left.`, 'mounts', 'mt:buffalo');
  if (now < LOGIN_SWAP_END && !mountDone('ixion')) add(7.2, tw('Ixion mount (a unicorn to ride) for 10 login points'), tx`The item ${I(10082)} at the Greeter Moogle in Port Bastok (J-13).`, 'mounts', 'mt:ixion');
  if (now < JUBILEE_END && !mountDone('pell')) add(7.6, tw('Log in on a second week for a Silver Mog Pell'), tx`It can be traded for a mount once your character is 14 days old.`, 'mounts', 'mt:pell');
  if (level >= 11 && level < 20 && !mountDone('grass') && !mountDone('licence')) add(8.2, tw('Collect 4 Gausebit Grass'), tx`For the chocobo licence at 20: Wadi Hares in ${Z('Dangruf Wadi')}.`, 'mounts', 'mt:grass');
  acts.sort((a, b) => a.pri - b.pri);
  const todo = acts.slice(0, 6).map(a => `<li>${a.step ? `<input type="checkbox" class="ck" data-step="${a.step}" aria-label="${tx`Done`}" data-tip="${tx`Tick when you have done it`}">` : '<span></span>'}<div><h3>${a.title}</h3><p>${a.body}</p>${go(a.tabKey)}</div></li>`).join('');
  const later = acts.slice(6).map(a => `<li>${a.title} ${go(a.tabKey)}</li>`).join('');
  // EXP earned: this job and every job
  const xp = Logic.jobExp(ME.jobs.map((lv, k) => k === gJob ? level : lv), cum);
  const meter = (label, have, of, text) => `<div><span>${label}</span><i><b style="width:${Math.round(Math.min(1, have / of) * 100)}%"></b></i><span>${text}</span></div>`;
  const pct = (a, b) => `${Math.round(a / b * 100)}%`;
  const team = teamNow(), rec = TEAMS[gJob][1];
  const camps = [...new Set([...REG.filter(r => level >= r.lo && level <= r.hi).map(r => r.z), ...EXTRA.filter(e => level >= e[1] && level <= e[2]).map(e => e[0])])];
  const gx = Logic.nextWindow(now, GAINEXP), reset = Logic.nextWindow(now, SPARKS_RESET);
  const tutDone = NOWDATA.tut.filter((x, k) => isDone(`tut:${k + 1}`)).length, rovDone = NOWDATA.rov.filter(([m]) => isDone('rov:' + m)).length;
  const capsDone = quests().filter(([a]) => level > a).length, totalT = TRUSTS.length + CIPHERS.length;
  $('nowPane').innerHTML = `<div class="nowhead">${pic('job', JOBS[gJob], '')}<div><h2>${tx`What to do now: ${JB(JOBS[gJob])} ${level}${ME.sub >= 0 ? ` / ${JB(JOBS[ME.sub])} ${ME.subLv}` : ''}, Rank ${ME.rank}`}</h2>
  <p class="sub">${tx`Worked out from My character (the button at the top). Tick a step when you finish it and the next one moves up.`}</p></div></div>
  <div class="dash"><div>
    <h3>${ic('now')}${tx`Do next`}</h3>
    ${todo ? `<ol class="todo">${todo}</ol>` : `<p class="sub">${tx`Nothing urgent. Keep levelling: see where below.`}</p>`}
    ${later ? `<h3 style="margin-top:12px">${ic('list')}${tx`After that`}</h3><ul class="meta" style="padding-left:18px;margin-top:4px">${later}</ul>` : ''}
    <h3 style="margin-top:14px">${ic('chart')}${tx`EXP you have earned`}</h3>
    <div class="panel" style="margin-top:6px"><div class="meters">
      ${meter(`<b>${JB(JOBS[gJob])}</b>`, cum[level - 1], total, `${tx`${n(cum[level - 1])} of ${n(total)}`} · ${pct(cum[level - 1], total)}`)}
      ${meter(`<b>${tw('All jobs')}</b>`, xp.total, xp.max, `${tx`${n(xp.total)} of ${n(xp.max)}`} · ${pct(xp.total, xp.max)}`)}
    </div>
    <div class="meters" style="margin-top:8px">${xp.rows.filter(r => r.level > 0).sort((a, b) => b.exp - a.exp).map(r => meter(`${JB(JOBS[r.job])} ${r.level}`, r.exp, xp.top, `${n(r.exp)} · ${pct(r.exp, xp.top)}`)).join('')}</div>
    <p class="meta" style="margin-top:6px">${tx`EXP to reach each job's level, out of ${n(xp.top)} for level 75. Set every job's level in My character.`}</p></div>
  </div><div>
    <div class="panel"><h3>${ic('trust')}${tx`Call these three`}</h3>${team.length ? `<div class="team">${team.map(nm => `<figure>${pic('trust', nm, 'av xl')}<figcaption>${SP(nm)}</figcaption></figure>`).join('')}</div>` : `<p>${tx`No ${TRUSTS_W()} yet`}</p>`}${team.length && team.length < 3 ? tx`<p class="meta">${tx`Get more from the Trust tab`}</p>` : ''}
      ${team.join() !== rec.join() ? `<p class="meta" style="margin-top:4px">${tx`Best for ${JB(JOBS[gJob])}: ${rec.map(SPH).join(SEP())}${ME.trusts.length ? '' : tw('. Tick the Trusts you have in My character')}`}</p>` : ''}</div>
    <div class="panel"><h3>${ic('camps')}${tx`Where to level now`}</h3><p>${level >= 75 ? tw('You are at the trial cap.') : camps.slice(0, 4).map(Z).join(SEP()) + (camps.length > 4 ? tx`, and ${camps.length - 4} more` : '')}</p>${go('camps')}</div>
    <div class="panel"><h3>${ic('clock')}${tx`Clocks, in your time`}</h3><ul>
      <li>${tx`"Gain Experience Points": ${gx.active ? tx`<b>on now</b> until ${when(gx.end)}` : tx`next on ${when(gx.start)}`}, 4 hours: 300 ${SPK()} and 1,500 EXP per 5,000 EXP`}</li>
      <li>${tx`Weekly ${SPK()} limit resets ${when(reset.start)}`}</li>
      <li>${now < LOGIN_EARN_END ? tx`Login points: ${Logic.daysLeft(now, LOGIN_EARN_END)} days left to earn, ${Logic.daysLeft(now, LOGIN_SWAP_END)} to exchange` : now < LOGIN_SWAP_END ? tx`Login points: ${Logic.daysLeft(now, LOGIN_SWAP_END)} days left to exchange` : tw('December\'s login campaign has ended')}</li></ul></div>
    <div class="panel"><h3>${ic('chart')}${tx`Progress`}</h3><div class="meters">
      ${meter(tw('Level'), cum[level - 1], total, tx`${level} of ${75}`)}
      ${meter(TRUSTS_W(), ME.trusts.length, totalT, tx`${ME.trusts.length} of ${totalT}`)}
      ${meter(tw('Tutorial'), tutDone, 10, tx`${tutDone} of ${10}`)}
      ${meter(tw('Cap quests'), capsDone, 5, tx`${capsDone} of ${5}`)}
      ${meter(tw('Rhapsodies'), rovDone, NOWDATA.rov.length, tx`${rovDone} of ${NOWDATA.rov.length}`)}
      ${meter(tw('EXP rings'), ME.rings.length, 4, tx`${ME.rings.length} of ${4}`)}
      ${meter(tw('Licence and raptor'), ['licence', 'raptor'].filter(mountDone).length, 2, tx`${['licence', 'raptor'].filter(mountDone).length} of ${2}`)}
    </div></div>
  </div></div>`;
}

/* the story tab: one chapter for each game, its texts and names in story.js */
let endings = store('ffxi-trial:endings:v1') === '1';
// story texts are [English, Chinese, Japanese]; a Japanese title written into one shows only with Japanese names on
const two = x => { const t = x[PAGES.indexOf(page)]; return jp ? t : t.replace(/ ?<span class="en" lang="ja">.*?<\/span>/g, '') };
// {Name} in a story text: with its Japanese the first time in a chapter or a mission, alone after that
const nameOf = en => STORY.names[en] || MISSIONS.names[en] || [D.zones[ZID[en]]?.ja, LANGS.zh.names[en]];
const names = () => {
    const seen = new Set();
    return x => two(x).replace(/ ?\{([^}]+)\} ?/g, (m, en) => {
      const [ja, zh] = nameOf(en), first = !seen.has(en);
      seen.add(en);
      if (page === 'ja') return esc(ja || en);
      const shown = page === 'zh' && zh || en, html = esc(shown) + (first && jp && ja && ja !== shown ? `<span class="en" lang="ja">${esc(ja)}</span>` : '');
      return shown === zh ? html : m.replace(`{${en}}`, () => html);   // a Chinese word needs no spaces around it
    });
};
const img = (k, cls, at) => { const p = SPICS[k]; return `<img class="${cls}" src="${p[0]}" width="${p[1]}" height="${p[2]}" alt="" loading="lazy"${at ? ` style="object-position:${at}"` : ''}>` };
function drawStory() {
  const S = STORY.chapters;
  const trial = {yes: () => `<span class="stag yes">${tw('Playable on the trial')}</span>`, part: () => `<span class="stag part">${tw('The first four missions are on the trial')}</span>`, no: () => `<span class="stag">${tw('Needs the full game')}</span>`, '': () => ''};
  const jaTitle = c => c.ja && page !== 'ja' && jp ? `<span lang="ja">${esc(c.ja)}</span>` : '';
  const person = ([who, role]) => {
    const [ja, zh] = STORY.names[who], p = SPICS[who], shown = page === 'zh' && zh || page === 'ja' && ja || who;
    return `<li><div class="s-face${p[3] ? ' cut' : ''}">${img(who, '')}</div><b>${esc(shown)}</b>${ja && ja !== shown && jp ? `<small lang="ja">${esc(ja)}</small>` : ''}<p>${names()(role)}</p></li>`;
  };
  const chapter = (c, k) => {
    const say = names();
    return `<article class="chap" id="st-${c.id}">
      <header>${img(c.scene, 's-scene', c.at)}<div class="s-figs">${c.figs.map(f => img(f, '')).join('')}</div>
        <div class="s-ct"><p class="s-yr">${k ? `<b>${k}</b>` : ''}${c.year ? `<span>${c.year}</span>` : ''}${trial[c.trial]()}</p>
        <h2>${esc(two(c.name))}</h2>${c.en ? `<p class="s-jt">${jaTitle(c)}<span>${esc(c.en)}</span></p>` : ''}<p class="s-ln">${say(c.line)}</p></div></header>
      <div class="s-cb"><ol class="s-beats">${c.beats.map(([p, h, t]) => `<li>${img(p, '')}<div><h3>${esc(two(h))}</h3><p>${say(t)}</p></div></li>`).join('')}</ol>
      <h3>${ic('people')}${tw('Who you meet')}</h3><ul class="s-cast">${c.cast.map(person).join('')}</ul>
      ${c.end ? `<details class="s-end"${endings ? ' open' : ''}><summary>${ic('eye')}<span>${tw('How it ends')}</span><small>${tw('Spoiler')}</small></summary><div>${img(c.end[0], '')}<div>${c.end.slice(1).map(t => `<p>${say(t)}</p>`).join('')}</div></div></details>` : ''}</div></article>`;
  };
  $('storyPane').innerHTML = `<div class="sintro"><p>${tw('Every chapter is told step by step. Only its ending stays folded until you open it.')}</p>
      <label class="tg"><input type="checkbox" id="stEnd"${endings ? ' checked' : ''}>${tw('Show every ending')}</label></div>
    <nav class="s-line" aria-label="${tw('Chapters')}">${S.map((c, k) => `<button type="button" data-jump="st-${c.id}">${img(c.scene, '', c.at)}<span><small>${c.year || tw('Before')}</small><b>${esc(two(c.name))}</b></span></button>`).join('')}</nav>
    ${S.map(chapter).join('')}
    <div class="note"><h3>${tw('Is there more to come?')}</h3><p>${tw('The Voracious Resurgence ended in 2023 and is the last big story so far. In his post of 31 December 2026 the producer said new, smaller stories are planned.')} <a href="https://www.playonline.com/pcd2/topics/ff11us/detail/40509/detail.html">${tw('Read the post')}</a></p></div>
    <p class="cnt">${tw('Retold in our own words from the Final Fantasy Wiki and BG Wiki, so small details are left out. Pictures: BG Wiki. © SQUARE ENIX CO., LTD.')}</p>`;
}
$('storyPane').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.jump) $(b.dataset.jump).scrollIntoView({behavior: 'smooth'}) });
$('storyPane').addEventListener('change', e => { if (e.target.id === 'stEnd') { endings = e.target.checked; store('ffxi-trial:endings:v1', endings ? '1' : '0'); drawStory(); drawMissions(); $('stEnd').focus() } });

/* the missions tab: the 60 missions of the three nations, their texts and names in missions.js */
let nation = MISSIONS.nations.some(x => x.id === store('ffxi-trial:nation:v1')) ? store('ffxi-trial:nation:v1') : 'bastok', msAll = false;
const MSOPEN = new Set();   // the missions opened by hand
const MSGIL = {2: 1000, 3: 3000, 4: 5000, 5: 10000, 6: 20000, 7: 40000, 8: 60000, 9: 80000, 10: 100000};
const MSPIC = {bastok: 'bastok', sandoria: 'ronfaure', windurst: 'windurst'};
function drawMissions() {
  const own = MISSIONS.nations.find(x => x.id === nation), home = nation === 'bastok';
  const lvl = m => m.lv[1] ? tx`Lv ${m.lv[0]}–${m.lv[1]}` : tx`Lv ${m.lv[0]}`;
  const reward = m => [tx`Rank ${m.rank}`, GIL(MSGIL[m.rank]), ...(m.rank === 5 ? [tw('an airship pass')] : m.rank === 10 ? [tw("your nation's flag")] : [])].join(' + ');
  const row = m => {
    const plainSay = names(), say = t => plainSay(t).replace(/[A-P]-\d{1,2}/g, '<span class="nw">$&</span>');   // a map position stays on one line
    const key = `${nation}:${m.n}`, ja = m.name[2], rank = +m.n[0], ok = level >= m.lv[0];
    return `<details class="ms-m" data-ms="${key}"${msAll || MSOPEN.has(key) ? ' open' : ''}><summary>${img(m.pic, '')}<b class="ms-n">${m.n}</b>
      <span class="ms-t"><strong>${esc(two(m.name))}</strong>${jp && page !== 'ja' && ja !== two(m.name) ? `<small lang="ja">${esc(ja)}</small>` : ''}${page === 'zh' && m.name[0] !== m.name[1] ? `<small>${esc(m.name[0])}</small>` : ''}</span>
      <span class="ms-g">${m.opt ? `<i>${tw('Can be skipped')}</i>` : ''}${m.rank ? `<i class="up">${tx`Gives Rank ${m.rank}`}</i>` : ''}${home && rank < ME.rank ? `<i class="ok">${tw('Done')}</i>` : ''}</span>
      <span class="ms-l${ok ? ' ok' : ''}">${lvl(m)}</span></summary>
      <div class="ms-b"><section><h3>${ic('list')}${tw('What to do')}</h3><ol>${m.steps.map(t => `<li>${say(t)}</li>`).join('')}</ol>
        <p class="ms-w"><b>${tx`Recommended: ${lvl(m)}`}</b> ${say(m.why)}</p>${m.rank ? `<p class="ms-w"><b>${tw('Reward')}</b> ${reward(m)}</p>` : ''}</section>
      <section><h3>${ic('story')}${tw('The story')}</h3>${img(m.pic, 'ms-p')}${m.story.map(t => `<p>${say(t)}</p>`).join('')}
        ${m.end ? `<details class="ms-e"${endings ? ' open' : ''}><summary>${ic('eye')}<span>${tw('How it ends')}</span><small>${tw('Spoiler')}</small></summary>${m.end.map(t => `<p>${say(t)}</p>`).join('')}</details>` : ''}</section></div></details>`;
  };
  const group = r => `<section class="ms-r${home && r === ME.rank ? ' here' : ''}"><h2>${tx`Rank ${r}`}${home && r === ME.rank ? `<i>${tw('You are here')}</i>` : ''}${r === 6 ? `<i class="no">${tw('From here on: not on the trial')}</i>` : ''}</h2>${own.list.filter(m => +m.n[0] === r).map(row).join('')}</section>`;
  $('missionsPane').innerHTML = `<div class="tips ms-how">
      <div><h3>${ic('list')}${tw('How missions work')}</h3><p>${tw('Talk to a Gate Guard of your nation to get a mission. For the next one, trade crystals to a Conquest Overseer until your rank bar is full enough. Early on that is 1 to 3 crystals, from Mission 4-1 about 8 or more.')}</p></div>
      <div><h3>${ic('chart')}${tw('Recommended level')}</h3><p>${tx`For playing alone with three ${TRUSTS_W()}. Green means ${JB(JOBS[gJob])} ${level} is high enough. In a boss battle call them again after you go in: you lose your buffs at the door.`}</p></div>
      <div><h3>${ic('rules')}${tw('On the trial')}</h3><p>${tw('You can play up to Mission 5-2, which gives Rank 6. From 6-1 on, every nation sends you to an area of Rise of the Zilart, which the trial does not have. The rest is here for the story.')}</p></div></div>
    <div class="ms-nat" role="group" aria-label="${tw('Nation')}">${MISSIONS.nations.map(x => `<button type="button" id="ms-${x.id}" data-nation="${x.id}" aria-pressed="${x.id === nation}">${img(MSPIC[x.id], '')}<span>${names()(Array(3).fill(`{${x.name}}`))}</span></button>`).join('')}</div>
    <div class="sintro"><p><b>${tw('Gate Guards')}${COLON()}</b>${names()(Array(3).fill(own.guards))}</p>
      <div class="ms-sw"><label class="tg"><input type="checkbox" id="msAll"${msAll ? ' checked' : ''}>${tw('Open every mission')}</label><label class="tg"><input type="checkbox" id="msEnd"${endings ? ' checked' : ''}>${tw('Show every ending')}</label></div></div>
    ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(group).join('')}
    <p class="cnt">${tw('Levels are our own estimate from the advice on BG Wiki and the level of the enemies; not tested on a trial account. Story retold in our own words from FFXIclopedia and the Final Fantasy Wiki. Pictures: BG Wiki. © SQUARE ENIX CO., LTD.')}</p>`;
}
$('missionsPane').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.nation) { nation = b.dataset.nation; store('ffxi-trial:nation:v1', nation); drawMissions(); $('ms-' + nation).focus() } });
$('missionsPane').addEventListener('change', e => {
  const {id, checked} = e.target;
  if (id === 'msAll') { msAll = checked; MSOPEN.clear(); drawMissions() }
  if (id === 'msEnd') { endings = checked; store('ffxi-trial:endings:v1', endings ? '1' : '0'); drawStory(); drawMissions() }
  if (id) $(id).focus();
});
$('missionsPane').addEventListener('toggle', e => { const k = e.target.dataset.ms; if (k && !msAll) MSOPEN[e.target.open ? 'add' : 'delete'](k) }, true);

/* tabs and language */
const TABS = [['now', 'Now', '今やること', '現在要做'], ['story', 'Story', '物語', '主線故事'], ['missions', 'Missions', '三国ミッション', '三國任務'], ['plan', 'Plan', '攻略', '攻略'], ['job', 'Job', 'ジョブ', '職業'], ['roe', 'Eminence', 'エミネンス', '功績'], ['points', 'Points', 'ポイント', '其他點數'], ['login', 'Login points', 'ログイン', '登入點數'], ['camps', 'Where to level', '狩場', '練級地點'], ['trust', 'Trust', 'フェイス', '親信'], ['fast', 'Faster fights', '効率アップ', '提升效率'], ['mounts', 'Mounts', 'マウント', '陸行鳥與坐騎'], ['gear', 'Gear', '装備', '裝備'], ['craft', 'Crafting', '合成', '合成'], ['caps', 'Level caps', '限界突破', '突破上限'], ['rov', 'Rhapsodies', '星唄', '星唄'], ['terms', 'Glossary', '用語集', '用語表'], ['rules', 'Trial rules', 'トライアル', '試玩限制']];
// the menu: its groups of tabs, and the line under each tab's name in its banner
const GROUPS = [['start', () => tw('Start here'), ['now', 'plan', 'rules', 'terms']], ['story', () => tw('The story'), ['story', 'missions', 'rov']],
  ['level', () => tw('Level up'), ['camps', 'roe', 'fast', 'caps']], ['mine', () => tw('My character'), ['job', 'trust', 'gear', 'mounts']],
  ['earn', () => tw('Earn and make'), ['points', 'login', 'craft']]];
const LINES = {
  now: () => tw('Your next steps, picked for your job and level.'), plan: () => tw('The whole road from level 1 to 75.'),
  rules: () => tw('What a free trial account can and can\'t do.'), terms: () => tw('The words of the game, explained in plain language.'),
  story: () => tw('The main story of Final Fantasy XI, from the first game to the last chapter.'), missions: () => tw('All 60 missions of the three nations: what to do, at what level, and what happens.'), rov: () => tw('The story missions the trial can play, and what they give you.'),
  camps: () => tw('Which area to fight in at every level.'), roe: () => tw('Tasks that pay EXP and Sparks while you play.'),
  fast: () => tw('Rings, skillchains and habits that save hours.'), caps: () => tw('The five quests that let you level past 50.'),
  job: () => tw('How each job plays alone, level by level.'), trust: () => tw('Computer allies: who to get, how, and who to call.'),
  gear: () => tw('What to wear now, and where to buy it.'), mounts: () => tw('Ride a chocobo or a raptor and walk less.'),
  points: () => tw('Conquest Points, Guild Points, seals and tabs.'), login: () => tw('Points for logging in, and the best things to take.'),
  craft: () => tw('Make your own gear when no shop sells it.')
};
const KEYS = TABS.map(t => t[0]);
const ASKED = location.hash.slice(1) === 'sparks' ? 'roe' : location.hash.slice(1);   // Isakoth had a tab of its own
let tab = KEYS.includes(ASKED) ? ASKED : 'now', menuOpen = false;
const groupOf = k => GROUPS.find(g => g[2].includes(k))[0];
function drawTabs() {
  $('tabs').innerHTML = GROUPS.map(([g, title, keys]) => `<div class="grp g-${g}" role="presentation"><p role="presentation">${title()}</p>${keys.map(k => `<button type="button" role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${k === tab}"><span class="ti">${ic(k)}</span><span>${tabName(k)}</span></button>`).join('')}</div>`).join('');
  for (const k of KEYS) $('p-' + k).hidden = k !== tab;
  // on a narrow screen the menu is a panel under the top bar; on a wide one it is always beside the page
  $('side').dataset.open = menuOpen ? '1' : '';
  $('navBtn').setAttribute('aria-expanded', menuOpen);
  $('navBtn').innerHTML = `${ic(menuOpen ? 'close' : 'menu')}<span>${menuOpen ? tw('Close') : tabName(tab)}</span>`;
  const own = TABS.find(t => t[0] === tab);
  $('banner').className = `banner g-${groupOf(tab)}${tab === 'story' ? ' tall' : ''}`;
  $('banner').innerHTML = `<img src="img/banner/${tab}.webp" alt=""><div class="in"><span class="bi">${ic(tab)}</span><div><h1>${tabName(tab)}${jp && page === 'zh' && own[2] !== own[3] ? `<small lang="ja">${esc(own[2])}</small>` : ''}</h1><p>${LINES[tab]()}</p></div></div>`;
  for (const b of $('page').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.page === page);
  for (const id of ['lang', 'lang2']) {   // in the top bar, or in the menu where the bar is too narrow
    $(id).hidden = page === 'ja';
    $(id).textContent = page === 'zh' ? '日文名' : 'JP names';
    $(id).setAttribute('aria-pressed', jp);
    $(id).title = page === 'zh' ? '在遊戲名稱旁加上日文' : 'Show the Japanese name beside each game name';
  }
  document.documentElement.lang = page === 'zh' ? 'zh-Hant' : page;
  document.documentElement.dataset.page = page;
}
// the text written in index.html: each element marked data-t, its links kept as they are
const STATIC = [...document.querySelectorAll('[data-t]')].map(el => [el, el.innerHTML]);
const TITLE = document.title;
function drawStatic() {
  for (const [el, html] of STATIC) {
    const links = [], key = html.replace(/\s+/g, ' ').trim().replace(/<a [^>]*>.*?<\/a>/g, a => `{${links.push(a) - 1}}`);
    el.innerHTML = page !== 'en' ? tw(key).replace(/\{(\d+)\}/g, (m, i) => links[i] ?? m) : html;
  }
  document.title = tw(TITLE);
}
function show(k) { tab = k; menuOpen = false; history.replaceState(null, '', '#' + k); drawTabs(); scrollTo(0, 0); if (k === 'plan') draw() }
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.id.slice(2)) });
$('navBtn').addEventListener('click', () => { menuOpen = !menuOpen; drawTabs() });
for (const id of ['main', 'brand']) $(id).addEventListener('click', e => { const a = e.target.closest('a[data-tab]'); if (a) { e.preventDefault(); show(a.dataset.tab) } });
for (const id of ['lang', 'lang2']) $(id).addEventListener('click', () => { jp = !jp; store('ffxi-trial:lang:v1', jp ? 'ja' : 'en'); all() });
$('page').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.dataset.page === page) return;
  page = b.dataset.page; store('ffxi-trial:page:v1', page); jp = wantJp();
  drawStatic(); all();
});
function all() { const f = document.activeElement && document.activeElement.id; hideTip(); MARKS.clear(); drawTabs(); drawMe(); drawStory(); drawMissions(); drawPlan(); drawMounts(); drawJob(); drawRoe(); drawSparks(); drawPoints(); drawLogin(); drawRoute(); drawTrust(); drawFast(); drawRov(); drawTerms(); drawGear(); drawCraft(); drawCamps(); drawLevel() ; drawNow(); if (f && $(f) && document.activeElement !== $(f)) $(f).focus() }
// an old save without job levels: start from the main and support job
if (!ME.jobs.some(Boolean)) { ME.jobs[gJob] = level; if (ME.sub >= 0) ME.jobs[ME.sub] = ME.subLv; saveMe() }
drawStatic(); all();
setInterval(() => { if (document.hidden) return; if (tab === 'now') drawNow(); if (tab === 'roe') drawClock() }, 60000);   // keep the clocks current
}
