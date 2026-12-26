// The guide's page: tabs, step lists, the character panel and the item hover box. Data: data.js, desc.js, regimes.js.
{
const D = window.D, $ = id => document.getElementById(id), n = x => x.toLocaleString('en-GB');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch {} return null };

/* names: English, or the game's own Japanese */
let lang = store('ffxi-trial:lang:v1') === 'ja' ? 'ja' : 'en';
const ZID = {}; for (const [k, v] of Object.entries(D.zones)) ZID[v.en] ??= +k;
const T = (key, en) => lang === 'ja' && D.terms[key] ? D.terms[key] : en;
// in Japanese, the English name in small type beside it (shown = already escaped)
const EN = (shown, en) => lang === 'ja' && en && shown !== esc(en) ? `${shown}<span class="en">${esc(en)}</span>` : shown;
const TE = (key, en) => EN(esc(T(key, en)), en);
const Z = name => { const z = D.zones[ZID[name]]; return EN(esc(lang === 'ja' && z ? z.ja : name), name) };
const ZN = id => { const z = D.zones[id]; return z ? EN(esc(lang === 'ja' ? z.ja : z.en), z.en) : '' };
const IP = id => { const d = D.items[id]; return esc(d ? (lang === 'ja' && d.ja ? d.ja : d.en) : id) };   // plain, for commands
const I = id => EN(IP(id), D.items[id]?.en);
// Japanese names of Trusts that data.js lacks, from the game's own spell table
Object.assign(D.terms, {'spells:Curilla': 'クリルラ', 'spells:Trion': 'トリオン', 'spells:Nanaa Mihgo': 'ナナー・ミーゴ', 'spells:Ajido-Marujido': 'アジドマルジド',
  'spells:Shantotto': 'シャントット', 'spells:Iron Eater': 'アイアンイーター', 'spells:Halver': 'ハルヴァー', 'spells:Semih Lafihna': 'セミ・ラフィーナ', 'spells:Maat': 'マート',
  'spells:Luzaf': 'ルザフ', 'spells:Najelith': 'ナジュリス', 'spells:Karaha-Baruha': 'カラハバルハ', 'spells:Kuyin Hathdenna': 'クイン・ハスデンナ', 'spells:Abenzio': 'アベンツィオ',
  'spells:Rughadjeen': 'ルガジーン', 'spells:Lhe Lhangavo': 'レイ・ランガヴォ', 'spells:Brygid': 'ブリジッド', 'spells:Rongelouts': 'ロンジェルツ', 'spells:Robel-Akbel': 'ロベルアクベル',
  'spells:Teodor': 'テオドール', 'spells:Darrcuiln': 'ダラクァルン'});
const SPR = s => esc(T('spells:' + s, s));   // the name exactly as the game spells it (for macros)
const SP = s => EN(SPR(s), s);
const Q = q => TE('quest:' + q, q), KI = k => TE('key_items:' + k, k), AC = a => TE('actions:' + a, a);
const SPK = () => TE('term:Sparks', 'Sparks'), ROE = () => TE('term:Records of Eminence', 'Records of Eminence');
const JOBS = ['Warrior','Monk','White Mage','Black Mage','Red Mage','Thief','Paladin','Dark Knight','Beastmaster','Bard','Ranger'];
const JBP = j => esc(T('jobs:' + j, j));   // plain, for dropdowns
const JB = j => EN(JBP(j), j);
const TRUST = () => lang === 'ja' ? 'フェイス' : 'Trust';
// a link that opens another tab of this page
const TL = k => { const t = TABS.find(x => x[0] === k); return `<a href="#${k}" data-tab="${k}">${esc(lang === 'ja' ? t[2] : t[1])}</a>` };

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
const SPH = t => ME.trusts.length && !hasT(t) ? `<span class="miss" title="Not yet">${SP(t)}</span>` : SP(t);

/* step lists: done and later steps fold to one line, the current ones stay open.
   item: {id, label (html), body (html), done, need (can do it now), check (tick box), mark(on) (what ticking sets), skip (text)} */
const OPEN = new Map(), MARKS = new Map();   // steps opened or closed by hand; what each tick box sets
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
function stepList(items, sequential = false) {
  const states = Logic.stepStates(items, sequential);
  const rows = items.map((it, k) => {
    const st = states[k];
    if (it.mark) MARKS.set(it.id, it.mark);
    const def = ME.all || st === 'now' || st === 'info', open = OPEN.has(it.id) ? OPEN.get(it.id) : def;
    const tag = st === 'done' ? '<span class="tag g" data-tip="You have done this step">Done</span>' : st === 'now' ? '<span class="tag h" data-tip="You can do this step now">Now</span>' : st === 'skip' ? `<span class="tag" data-tip="This chance has passed">${esc(it.skip)}</span>` : '';
    const ck = it.check ? `<input type="checkbox" class="ck" data-step="${esc(it.id)}"${it.done ? ' checked' : ''} aria-label="Done: ${strip(it.label)}" data-tip="Tick when you have done this step: it folds away and the next one opens">` : '<span></span>';
    return `<li class="${st}">${ck}<details data-id="${esc(it.id)}" data-def="${def ? 1 : 0}"${open ? ' open' : ''}><summary><span class="lv">${it.label}</span><span class="pv">${strip(it.body)}</span>${it.side !== undefined ? `<span class="sd">${it.side}</span>` : ''}${tag}</summary><div class="b">${it.body}</div></details></li>`;
  });
  return `<ol class="sl${items.some(it => it.side !== undefined) ? ' side' : ''}">${rows.join('')}</ol>`;
}
// rows [from, to, html] of a job's path: done below your level, open at it
const levelSteps = (key, rows, at = level) => stepList(rows.map(([a, b, t]) => ({id: `${key}:${a}`, label: a ? `Lv ${a}–${b}` : 'Gil', body: `<p>${t}</p>`,
  ...Logic.levelRow(a, b, at)})));
function markStep(id, on) {
  const f = MARKS.get(id);
  if (f) f(on); else setList(ME.done, [id], on);
  OPEN.delete(id); saveMe(); all();
}

function drawMe() {
  const jobOpts = (sel, none) => (none ? `<option value="-1"${sel < 0 ? ' selected' : ''}>None yet</option>` : '') + JOBS.map((j, k) => `<option value="${k}"${k === sel ? ' selected' : ''}>${JBP(j)}</option>`).join('');
  const chip = nm => `<button type="button" class="tchip" data-trust="${esc(nm)}" aria-pressed="${hasT(nm)}" data-tip="${esc(RANK.get(nm)[0])} #${RANK.get(nm)[1]}. Click when you have learned it; click again to take it off">${pic('trust', nm, 'av s')}${SP(nm)}</button>`;
  const total = TRUSTS.length + CIPHERS.length, open = !$('me').hidden;
  $('meBtn').setAttribute('aria-expanded', open);
  $('meBtn').innerHTML = `<b>${lang === 'ja' ? 'マイキャラ' : 'My character'}</b><span>${JBP(JOBS[gJob])} ${level}${ME.sub >= 0 ? ` / ${JBP(JOBS[ME.sub])} ${ME.subLv}` : ''} · Rank ${ME.rank} · ${ME.trusts.length} ${lang === 'ja' ? 'フェイス' : ME.trusts.length === 1 ? 'Trust' : 'Trusts'}</span><i>${open ? 'Close' : 'Edit'}</i>`;
  if (!open) return;
  $('me').innerHTML = `<div class="in">
    <p class="sub" style="margin:0">Set where your character is. Every tab then marks what you have done and opens only the steps for now.</p>
    <div class="mef">
      <label data-tip="Your main job. The Job, Gear and Crafting tabs and the Trust teams follow it">Job<select id="meJob">${jobOpts(gJob)}</select></label>
      <label data-tip="Your main job's level. Job paths, level caps, camps and gear follow it">Level<input id="meLv" type="number" min="1" max="75" value="${level}"></label>
      <label data-tip="Unlocked at level 18 (Elder Memories, or Rhapsodies mission 1-4). Choosing one marks the support job steps done">Support job<select id="meSub">${jobOpts(ME.sub, true)}</select></label>
      <label data-tip="Your support job's own level. It works at up to half your main level">Support level<input id="meSubLv" type="number" min="0" max="75" value="${ME.subLv}"${ME.sub < 0 ? ' disabled' : ''}></label>
      <label data-tip="Your rank from Bastok missions. Rank 3 and Rank 6 unlock Trusts; the level 56 cap quest needs Rank 4">Bastok rank<select id="meRank">${Array.from({length: 10}, (_, k) => `<option value="${k + 1}"${k + 1 === ME.rank ? ' selected' : ''}>Rank ${k + 1}</option>`).join('')}</select></label>
    </div>
    <h3 style="margin-top:12px" data-tip="EXP for every job is counted on the Now tab">Levels of all your jobs</h3>
    <div class="mef jobs">${JOBS.map((j, k) => `<label>${JBP(j)}<input type="number" id="meJobLv${k}" data-job="${k}" min="0" max="75" value="${ME.jobs[k]}"></label>`).join('')}</div>
    <p class="meta" style="margin-top:4px">0 means not played yet. Your main and support jobs follow the Level and Support level fields above.</p>
    <h3 style="margin-top:12px">${lang === 'ja' ? 'フェイス' : 'Trusts'} you have: ${ME.trusts.length} of ${total}</h3>
    <p class="meta" style="margin-top:6px">The normal way, strongest first in each role</p><div class="tchips">${TRUSTS.map(t => t[0]).sort(byRank).map(chip).join('')}</div>
    <p class="meta" style="margin-top:8px">Login ciphers, strongest first in each role</p><div class="tchips">${CIPHERS.map(c => c[0]).sort(byRank).map(chip).join('')}</div>
    <h3 style="margin-top:12px" data-tip="Tick the rings you own. The Faster fights tab then says which ring to get next">EXP rings you have</h3>
    <div class="mef">${RINGS.map(([k, nm]) => ringBox(k, ringName(nm))).join('')}</div>
    <p class="meta" style="margin-top:6px">You can own only one of the three bands: ticking one clears the others.</p>
    <div class="mef" style="margin-top:12px">
      <label class="tg" data-tip="Step lists on every tab fold the steps you have done, and those for later, to one line, and keep open only the ones you can do now. Tick this to keep every step open instead"><input type="checkbox" id="meAll"${ME.all ? ' checked' : ''}>Keep every step open (normally only steps for now are open)</label>
      <button type="button" class="btn" id="meReset" data-tip="Forgets your support job, rank, Trusts, rings and ticked steps. Click twice">Clear my progress</button>
      <button type="button" class="btn pri" id="meClose">Done</button>
    </div>
    <p class="cnt">Saved in this browser only. Steps also have their own tick boxes.</p></div>`;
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
    if (!resetArmed) { resetArmed = true; e.target.textContent = 'Click again to clear'; return }
    resetArmed = false; Object.assign(ME, {sub: -1, subLv: 0, rank: 1, jobs: Array(11).fill(0), trusts: [], rings: [], done: [], all: false}); ME.jobs[gJob] = 1; OPEN.clear(); saveMe(); set(1);
  }
});
document.addEventListener('click', e => { const b = e.target.closest('[data-trust]'); if (!b) return; setList(ME.trusts, [b.dataset.trust], !hasT(b.dataset.trust)); saveMe(); all() });
document.addEventListener('change', e => { const c = e.target.closest && e.target.closest('input[data-step]'); if (c) markStep(c.dataset.step, c.checked) });
document.addEventListener('change', e => { const r = e.target.closest && e.target.closest('input[data-ring]'); if (!r) return; ME.rings = Logic.setRing(ME.rings, r.dataset.ring, r.checked); saveMe(); all() });
document.addEventListener('toggle', e => { const d = e.target; if (!d.matches || !d.matches('details[data-id]')) return;
  const def = d.dataset.def === '1'; if (d.open === def) OPEN.delete(d.dataset.id); else OPEN.set(d.dataset.id, d.open) }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('me').hidden) { $('me').hidden = true; drawMe(); $('meBtn').focus() } });
const FAMJA = {worm:'ワーム',rabbit:'ラビット',beetle:'ビートル',funguar:'ファンガー',orc:'オーク',sapling:'サプリング',pugil:'プギル',sheep:'シープ',bird:'バード',crab:'クラブ',bat:'バット',flock_bat:'バット',lizard:'リザード',fly:'フライ',leech:'リーチ',tiger:'タイガー',goblin:'ゴブリン',quadav:'クゥダフ',bee:'ビー',crawler:'クロウラー',morbol:'モルボル',mandragora:'マンドラゴラ',yagudo:'ヤグード',dhalmel:'ダルメル',raptor:'ラプトル',coeurl:'クァール',cockatrice:'コカトリス',evil_weapon:'イビルウェポン',gigas:'ギガース',doll:'ドール',ahriman:'アーリマン',skeleton:'スケルトン',ghost:'ゴースト',demon:'デーモン',slime:'スライム',hecteyes:'ヘクトアイズ',hound:'ハウンド',bomb:'ボム',cardian:'カーディアン',shadow:'シャドウ',scorpion:'スコーピオン',magic_pot:'マジックポット',golem:'ゴーレム'};
const FAMFIX = {yellow_bee:'bee',hill_lizard:'lizard',armored_goblin:'goblin',hecteye:'hecteyes',cups:'cardian',batons:'cardian',swords:'cardian',coins:'cardian',jotunn:'gigas'};
const famEn = f => ({flock_bat:'bat'}[f] || f.replace(/_/g, ' ')) + ' family';
const famName = f => lang === 'ja' ? EN(esc((FAMJA[f] || f) + '族'), famEn(f)) : famEn(f);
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
const icon = (id, cls = 'ico') => D.items[id]?.ic ? `<img class="${cls}" src="img/items/${id}.png" alt="" loading="lazy">` : '';
const iconBox = id => icon(id, '') || '<span class="pic" style="width:32px;height:32px;grid-row:span 3"></span>';
const itemChip = id => `<span class="inl" data-item="${id}" tabindex="0">${icon(id)}${I(id)}</span>`;
const SLOTS = [['wpn','Weapons','武器',15],['head','Head','頭',16],['body','Body','胴',32],['hands','Hands','両手',64],['legs','Legs','両脚',128],['feet','Feet','両足',256],['acc','Neck, waist, ears, rings, back','首・腰・耳・指・背',512|1024|2048|4096|8192|16384|32768]];
const SKILLS = {1:['Hand-to-hand','格闘'],2:['Dagger','短剣'],3:['Sword','片手剣'],4:['Great sword','両手剣'],5:['Axe','片手斧'],6:['Great axe','両手斧'],7:['Scythe','両手鎌'],8:['Polearm','両手槍'],9:['Katana','片手刀'],10:['Great katana','両手刀'],11:['Club','片手棍'],12:['Staff','両手棍'],25:['Archery','弓術'],26:['Marksmanship','射撃'],27:['Throwing','投てき']};
const CRAFTS = {Wood:['Woodworking','木工'],Smith:['Smithing','鍛冶'],Gold:['Goldsmithing','彫金'],Cloth:['Clothcraft','裁縫'],Leather:['Leathercraft','革細工'],Bone:['Bonecraft','骨細工'],Alchemy:['Alchemy','錬金術'],Cook:['Cooking','調理']};
const L2P = p => esc(p ? (lang === 'ja' ? p[1] : p[0]) : '');   // plain, for dropdowns
const L2 = p => p ? EN(L2P(p), p[0]) : '';
const REDDIT = '<a href="https://www.reddit.com/r/ffxi/comments/57u6u6/planning_speedrun_to_level_99/">a 2016 speed-levelling thread on r/ffxi</a>';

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
  const shown = /members? of the|undead|Arcana/.test(name) ? (f ? famName(f) : esc(name)) : esc(name) + (lang === 'ja' && f ? `（${famName(f)}）` : '');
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
  $('route').innerHTML = `<div class="note"><h3>A tested route: one dungeon from 37 to 60</h3><p>This is the route from ${REDDIT}. The player levelled 3 to 5 levels below each regime's listed range, because ${lang === 'ja' ? 'フェイス' : 'Trusts'} make low-level fights easy. Crawlers' Nest alone covered 37 to 60, so there is little travel. Page numbers are from 2016 and may differ a little today. Above 60 his route used expansion areas; for 60–75 use the choices below.</p></div>
  <ol class="route">${ROUTE.map(([a, b, z, t, f]) => `<li class="${level >= a && level <= b ? 'on' : ''}"><span class="pic">${famPic(f)}</span><b>Lv ${a}–${b} · ${Z(z)}</b><span class="meta">${esc(t)}</span></li>`).join('')}</ol>`;
}
function drawCamps() {
  $('bandChips').innerHTML = BANDS.map(([a, b], i) => `<button type="button" aria-pressed="${i === band}" data-b="${i}">Lv ${a}–${b}</button>`).join('');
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
      <p class="meta">${reg ? esc(lang === 'ja' ? D.regions[reg] || reg : reg) + ' · ' : ''}Lv ${lo}–${hi}${fits ? ' <span class="tag h">fits your level</span>' : ''}</p></div></div>
      <ul class="regs">${c.extra.map(e => `<li><span class="tag${e[5] ? '' : ' g'}">${e[5] ? 'Monster levels' : 'Camp'}</span><b>Lv ${e[1]}–${e[2]}</b> · ${esc(e[3])}</li>`).join('')}
      ${c.regs.sort((x, y) => x.lo - y.lo).map(r => `<li class="${level >= r.lo && level <= r.hi ? 'fit' : ''}"><span class="tag">${r.k === 'G' ? 'Grounds' : 'Field'} p.${r.p}</span><b>Lv ${r.lo}–${r.hi}</b> · ${r.mons.map(monLine).join(', ')}${r.rw ? ` · <b>${esc(r.rw.replace(/\d+/g, x => n(+x)))} EXP</b>` : ''}</li>`).join('')}</ul></article>`};
  }).sort((x, y) => (y.fits - x.fits) || (x.lo - y.lo));
  $('campGrid').innerHTML = cards.map(c => c.html).join('');
}
$('bandChips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { band = +b.dataset.b; drawCamps() } });

/* plan + cap quests */
const quests = () => [
  [50, 55, 50, 'In Defiant Challenge', `Bring ${itemChip(1090)} (Garlaige Citadel), ${itemChip(1089)} (Crawlers' Nest) and ${itemChip(1088)} (Eldieme Necropolis) to Maat. Each drops from the monster shown, or comes as three pieces from ??? spots in that area. Bring ${SP('Sneak')} and ${SP('Invisible')}, or ${itemChip(4165)} and ${itemChip(4164)}.`,
    [['bomb','Explosure'],['funguar','Exoray'],['skeleton','Lich']]],
  [55, 60, 51, 'Atop the Highest Mountains', `Click the ??? at the back of three caves in ${Z('Xarcabard')} for ${KI('round frigicite')}, ${KI('square frigicite')} and ${KI('triangular frigicite')}. Each cave has a guard monster: your Trusts can hold it while you click.`,
    [['tiger','Boreal Tiger'],['coeurl','Boreal Coeurl'],['hound','Boreal Hound']]],
  [60, 65, 56, 'Whence Blows the Wind', `Get three crests: ${KI('Orcish crest')} in ${Z('Monastic Cavern')}, ${KI('Quadav crest')} in ${Z('Qulun Dome')} and ${KI('Yagudo crest')} in ${Z('Castle Oztroja')}. Needs Rank 4 and Mission 4-1 started, which give the key items that open the doors. A 2016 route then got the Qulun Dome key items from Paya-Sabya and Muckvix with a Quadav Augury Shell and a Quadav Charm (drops in ${Z('Beadeaux')}), and the Yagudo Torch from the Tenshodo in ${Z('Lower Jeuno')}.`,
    [['orc','Orcs'],['quadav','Quadav'],['yagudo','Yagudo']]],
  [65, 70, 61, 'Riding on the Clouds', `Trade one ${itemChip(1127)} to each of four townspeople Maat hints at: one in San d'Oria, Bastok and Windurst, and one in Selbina or Mhaura. Seals drop from level 50–69 monsters that check as Easy Prey or higher. Short of Kindred's Seals? Shemo and Shami in ${Z('Port Jeuno')} trade other seal types for them. The townspeople change each time, so unlock every Home Point and Survival Guide early.`, []],
  [70, 75, 66, 'Shattering Stars', gJob === 5
    ? `Fight Maat one on one, with no Trusts and no support job. As ${JB('Thief')}, use ${AC('Steal')} on Platinum Quadav in ${Z('Beadeaux')} for ${itemChip(1431)}, go to ${Z('Waughroon Shrine')}, then steal his ${itemChip(4181)} to win. Don't carry one in. A testimony lasts three tries.`
    : `Fight Maat one on one, with no Trusts and no support job. As ${JB(JOBS[gJob])}, bring ${itemChip(TESTIMONY[gJob])} to ${Z(maatArena(gJob))}. Get it from: ${maatSrc(gJob)}. ${maatSpecial(gJob)} A testimony lasts three tries.`,
    gJob === 5 ? [['quadav','Platinum Quadav']] : gJob === 4 ? [['magic_pot','Magic Pot'], ['quadav','Ruby Quadav']] : []]];
function drawPlan() {
  $('jobPick').innerHTML = gJob !== 5 ? `You play ${JB(JOBS[gJob])}. The ${TL('job')} tab gives its path level by level and compares every job.` : `${JB('Thief')} is the job I'd pick: simple to play, better drops from ${AC('Treasure Hunter')}, and a shortcut against Maat. The ${TL('job')} tab compares every job and gives the full path.`;
  const roeBody = `Talk to Isakoth in Bastok Markets (E-11). Objectives give EXP and ${SPK()}. He also sells gear for ${SPK()}. See the ${TL('roe')} tab.`;
  $('setup').innerHTML = stepList([
    {id: 'set:roe', label: ROE(), body: roeBody, done: isDone('set:roe') || isDone('tut:4'), check: true},
    {id: 'set:tut', label: 'Signet and tutorial', body: `Talk to Gulldago in Bastok Markets (D-11) and do his ten tutorial quests as you go (below). The fifth gives a free ${itemChip(15762)}, the seventh ${itemChip(28540)}, and the tenth, once you have a support job, ${itemChip(27556)}. See EXP rings in the ${TL('fast')} tab.`,
      done: isDone('tut:10'), check: true, mark: on => { setList(ME.done, ['tut:10'], on); if (on) ME.rings = Logic.setRing(ME.rings, 'echad', true) }},
    {id: 'set:trust', label: `${TRUST()} at level 5`, body: `Talk to Clarion Star in Port Bastok (K-7), then ${SP('Naji')} in Metalworks (J-8). Call ${SP('Naji')} once in Gustaberg and go back to him. See the ${TL('trust')} tab.`,
      done: hasT('Naji'), need: level >= 5, check: true, mark: on => setList(ME.trusts, ['Naji'], on)},
    {id: 'set:three', label: 'Build your three', body: `${ROE()} tutorials give ciphers for ${ROE5.map(SP).join(', ')}. Trade them to Clarion Star.`,
      done: hasAll(ROE5), need: hasT('Naji'), check: true, mark: on => setList(ME.trusts, ROE5, on)},
    {id: 'set:sub', label: 'Support job at 18', body: `Do ${Q('Elder Memories')}: talk to Isacio in ${Z('Selbina')} (G-10), next to ${Z('Valkurm Dunes')}. Or get Gilgamesh's letter from Rhapsodies mission 1-4 first (see the ${TL('rov')} tab). Then collect ${itemChip(27556)} from Gulldago. Touch every Home Point and Survival Guide on the way.`,
      done: ME.sub >= 0 || isDone('set:sub'), need: level >= 18, check: true, mark: on => { setList(ME.done, ['set:sub'], on); if (!on) { ME.sub = -1; ME.subLv = 0 } }}]);
  const subOn = ME.sub >= 0 || isDone('set:sub');
  const tut = [
    ['Signet', `Get Signet from Rabid Wolf, I.M. in Bastok Markets (E-11). Reward: six Meat Jerky.`],
    ['Food', `Eat a Meat Jerky.`],
    ['A weapon skill', `Raise your weapon skill to 5, learn a weapon skill and use it on a monster. Reward: 100 gil.`],
    [ROE(), `Take the objective "First Step Forward", then talk to Isakoth in Bastok Markets (E-11). Reward: a Fire Crystal, Honey and a Lizard Tail, to make Sweet Lizard.`],
    ['The auction house', `Click an auction house counter (no need to buy or sell); the trial may not allow it. Reward: a Conquest promotion voucher: take it to Rabid Wolf, I.M. and choose ${itemChip(15762)}, the tutorial's pick, or the Chariot or Emperor Band.`],
    ['Level 5', `Reach level 5, outside the gates or in Zeruhn Mines. Reward: Raising Earring.`, level >= 5],
    [Q('Trust: Bastok'), `Finish the quest (see the ${TL('trust')} tab). Reward: ${itemChip(28540)}.`, level >= 5],
    ['Survival Guides', `Examine the guides in Bastok Mines (I-9) and North Gustaberg (D-10), then take the free Outpost teleport home.`],
    ['Level 18', `Reach level 18. Reward: a Copper A.M.A.N. Voucher, which the trial can't use.`, level >= 18],
    ['A support job', `Unlock one with ${Q('Elder Memories')} or Rhapsodies mission 1-4. Reward: 12 Chocopasses and ${itemChip(27556)}.`, subOn]];
  NOWDATA.tut = tut;
  $('tutorial').innerHTML = stepList(tut.map(([h, t, need], k) => { const [what, reward] = t.split(' Reward: '); return {id: `tut:${k + 1}`, label: `${k + 1}<small>${h}</small>`, body: what,
    side: reward ? `<span class="tag g">Reward</span>${reward.replace(/\.$/, '')}` : '', done: isDone(`tut:${k + 1}`), need, check: true,
    mark: k === 9 ? on => { setList(ME.done, ['tut:10'], on); if (on) ME.rings = Logic.setRing(ME.rings, 'echad', true) } : undefined} }), true);
  $('missionNote').innerHTML = `The 60 → 65 quest needs Rank 4 and Bastok Mission 4-1 (${TE('mission0:Magicite', 'Magicite')}) started. This is the easiest place to get stuck, so do missions as you level. Rank 3 also unlocks the ${TRUST()} ${SP('Ayame')}.${level >= 45 && ME.rank < 4 ? ` <b>You are Rank ${ME.rank}: reach Rank 4 and start Mission 4-1 before level 56.</b>` : ''}`;
  $('quests').innerHTML = stepList(quests().map(([a, b, s, t, d, mons]) => ({id: `cap:${a}`, label: `${a} → ${b}<small>from level ${s}</small>`,
    body: `<h3>${Q(t)}</h3>${mons.length ? `<div class="mons">${mons.map(([f, nm]) => `<span class="mon"><span class="pic">${famPic(f, nm)}</span>${esc(nm)}</span>`).join('')}</div>` : ''}<p>${d}</p>`,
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
  const sp = nm => { const x = D.rdm.find(y => y[0] === nm), b = x && x[3]; return `${SP(nm)}${b ? ` (${n(b[0])} gil, ${esc(b[1])}, ${ZN(b[2])})` : ' (not sold in these towns)'}` };
  const total = D.rdm.reduce((t, x) => t + (x[3] ? x[3][0] : 0), 0);
  return [
    [1, 4, `Make a ${JB('Red Mage')} in Bastok, or change to it in your Mog House. Buy ${sp('Dia')}, ${sp('Cure')} and ${sp('Protect')}. Start ${ROE()} with Isakoth (Bastok Markets E-11), get Signet, and start Gulldago's tutorial quests in Bastok Markets (D-11).`],
    [5, 13, `Do ${Q('Trust: Bastok')} (Clarion Star, Port Bastok K-7, then ${SP('Naji')} in Metalworks) and trade the tutorial ciphers. Your cures are still weak, so call ${SP('Valaineral')}, ${SP('Mihli Aliapoh')} and ${SP('Tenzen')}. Trade ${I(10187)} from the login points to Clarion Star now, ready for later. At 13 buy ${sp('Slow')}.`],
    [14, 17, `Buy ${sp('Cure II')}. Now you can be the healer: send ${SP('Mihli Aliapoh')} home and call ${SP('Valaineral')}, ${SP('Shantotto II')} and ${SP('Tenzen')}, the burst team. Start Bastok missions (from 10) and keep doing them. At 17 buy ${sp('Shell')}.`],
    [18, 19, `Do ${Q('Elder Memories')} with Isacio in ${Z('Selbina')} (G-10) to unlock support jobs, then collect ${itemChip(27556)} from Gulldago. ${JB('White Mage')} or ${JB('Black Mage')} adds MP and spells but must be levelled on its own; with ${TRUST()} doing the damage you can also skip it.`],
    [20, 29, `${sp('Sneak')} at 20 and ${sp('Invisible')} at 25: now you get through quest dungeons without oils and powders. ${sp('Regen')} at 21, ${sp('Blink')} at 23, ${sp('Enfire')} at 24, ${sp('Cure III')} at 26. Get the chocobo licence at 20.`],
    [30, 40, `${sp('Dia II')} at 31, ${sp('Stoneskin')} at 34, ${sp('Raise')} at 38. ${SP('Phalanx')} at 33 is ${sp('Phalanx').split('(')[1].replace(')', '')}, so skip it unless you find one. From 37, Crawlers' Nest carries you to 60 (see ${TL('camps')}).`],
    [41, 49, `${SP('Refresh')} at 41 is not sold in these towns: without it, rest for MP between pulls. Save up: ${sp('Haste')} and ${sp('Cure IV')} both come at 48.`],
    [50, 65, `Level-cap quests at 50, 51 and 56. Cast your own ${SP('Sneak')} and ${SP('Invisible')} in Garlaige, Crawlers' Nest, Eldieme, Davoi, Beadeaux and Oztroja. Be Rank 4 with Mission 4-1 started before 56.`],
    [66, 70, `Get ${I(D.rdmTestimony)}: Magic Pots on the top floors of ${Z("Upper Delkfutt's Tower")}, or the Ruby Quadav in ${Z('Qulun Dome')}. Fight Maat in ${Z('Waughroon Shrine')}: no support job, no ${TRUST()}, 10 minutes, and he uses your own ${JB('Red Mage')} spells. Eat food first; a testimony lasts three tries.`],
    [71, 75, `The slowest stretch. Keep the burst team, ${SP('Haste')} on yourself, and the EXP rings going.`],
    [0, -1, `All the scrolls sold in these towns cost about ${n(total)} gil in total, close to the 100,000 cap, so buy them as you reach each level. If gil runs short, ${SP('Enfire')}, ${SP('Blink')} and ${SP('Raise')} can wait.`]];
}
function drawRdm(at) {
  const sold = D.rdm.filter(x => x[3]), notSold = D.rdm.filter(x => !x[3]);
  return `<h3 style="margin-top:20px">${JB('Red Mage')} with ${SP('Shantotto II')}</h3>
  <p class="sub">Your three ${lang === 'ja' ? 'フェイス' : 'Trusts'}: ${SP('Valaineral')}, ${SP('Shantotto II')} and ${SP('Tenzen')}. You are the healer. From a June 2026 speed run to 99 on a retail server. The party made skillchains, and ${SP('Shantotto II')} magic-burst each one, killing most monsters in one or two hits so the EXP chain never broke. On the trial ${SP('Shantotto II')} comes from this month's login points (see the ${TL('login')} tab).</p>
  <div class="pick">
    <div class="note" style="margin:0"><h3>Why ${JB('Red Mage')} works</h3><ul style="padding-left:18px;margin-top:4px">
      <li>You heal and buff, so no slot goes to a healer ${TRUST()}</li>
      <li>Cast your own ${SP('Sneak')} and ${SP('Invisible')} for quest dungeons instead of buying ${I(4165)} and ${I(4164)}</li>
      <li>Weaken monsters with ${SP('Dia')}, ${SP('Slow')} and ${SP('Paralyze')}, and buff the party with ${SP('Haste')} and ${SP('Refresh')} later</li>
      <li>Support job: ${JB('White Mage')} or ${JB('Black Mage')} for more MP and spells, or none, as with ${JB('Thief')}</li></ul></div>
    <div><h3>Watch out on the trial</h3><ul>
      <li>${notSold.map(x => SP(x[0])).join(', ')}: the scrolls aren't sold in any shop in Bastok, Jeuno, Selbina or Mhaura, and there is no auction house. ${SP('Refresh')} is the big loss</li>
      <li>Spells cost gil and you can hold 100,000: ${SP('Haste')} is 20,000 and ${SP('Cure IV')} 23,400</li>
      <li>No shortcut against Maat: you must beat him by damage, in ${Z('Waughroon Shrine')}. ${I(D.rdmTestimony)} drops from Magic Pots on the top floors of ${Z("Upper Delkfutt's Tower")} and from the Ruby Quadav in ${Z('Qulun Dome')}</li></ul></div>
  </div>
  <h3 style="margin-top:16px">${JB('Red Mage')} path, level by level</h3>
  ${levelSteps('rdm', rdmPath(), at)}
  <h3 style="margin-top:16px">${JB('Red Mage')} spells to buy as you level</h3>
  <div class="gear">${D.rdm.map(([nm, lv, id, b]) => `<div class="gi${at >= lv ? '' : ' up'}" data-item="${id}" tabindex="0">${iconBox(id)}<b>${SP(nm)}</b><span class="meta">Lv ${lv}</span><span class="src">${b ? `${esc(b[1])}, ${ZN(b[2])} · ${n(b[0])} gil` : 'Not sold in these towns'}</span></div>`).join('')}</div>
  <p class="cnt">Spell levels, shops and prices come from the game's own data. Dashed cards are above your level.</p>`;
}
const ADV = {
  7: ['Blade of Darkness', 'Gumbah, Bastok Mines (J-7), upper floor', () => `Meet Zeid on the boat at the top of ${Z('Palborough Mines')} (H-8) for the Chaosbringer sword. Kill 100 monsters with it equipped, without ${TRUST()} and without a weapon skill for the killing blow. Then enter ${Z('Beadeaux')}.`],
  6: ["A Knight's Test", "Balasiel, Southern San d'Oria (F-7)", () => `Needs ${Q("A Squire's Test II")} first. Get the Book of the East and the Book of the West from the gate towers, then examine the Disused Well at ${Z('Davoi')} E-10.`],
  10: ['The Fanged One', 'Perih Vashai, Windurst Woods (K-7)', () => `Examine the Tiger Bones in the ${Z('Sauromugue Champaign')} cave (L-10). Let the tiger die on its own (about 3 minutes), then examine the bones again.`],
  8: ['Path of the Beastmaster', 'Brutus, Upper Jeuno (G-7)', () => `First ${Q("Chocobo's Wounds")} (level 20, 4 Gausebit Grass) and ${Q('Save My Son')} (Nightflowers on ${Z('Qufim Island')} F-8 at night).`],
  9: ['Path of the Bard', 'Bki Tbujhja, Lower Jeuno (H-8)', () => `First ${Q('A Minstrel in Despair')} (trade a Poetic Parchment to Mertaire, Lower Jeuno I-8). Then examine the Song Runes on the secret beach of ${Z('Valkurm Dunes')} (B-7).`]};
// per job: role, support job, Trusts, Maat arena, testimony sources (base-game areas only), extra notes
const JOBINFO = [
  {role: 'Melee attacker', sub: ['Thief', 'Sneak Attack and Treasure Hunter'], alt: ['Monk', 'more HP'], tr: ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], arena: 'Horlais Peak', via: 'Yughott Grotto',
   src: () => `Ancient Quadav in ${Z('Beadeaux')} (underground K-6), Orcish Dreadnought in ${Z('Davoi')} and ${Z('Monastic Cavern')} (H-11), Jotunn Gatekeeper on the top floors of ${Z("Upper Delkfutt's Tower")}`,
   notes: () => [`Great axe and axe hit hard from early on; buy a new one every few levels`, `${AC('Berserk')} at 15 and ${AC('Warcry')} at 35 before a weapon skill`, `${AC('Provoke')} pulls a monster off a Trust that's in trouble`]},
  {role: 'Melee attacker', sub: ['Warrior', 'Provoke, Berserk and Double Attack'], alt: ['Thief', 'Sneak Attack'], tr: ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], arena: "Balga's Dais", via: 'Giddeus',
   src: () => `Yagudo Flagellant on the top floor of ${Z('Castle Oztroja')}, Orcish Champion in ${Z('Davoi')} and ${Z('Monastic Cavern')}, Jotunn Hallkeeper on the top two floors of ${Z("Upper Delkfutt's Tower")}`,
   notes: () => [`Hand-to-hand hits many times a turn and needs only cheap weapons`, `${AC('Chakra')} heals you between pulls`, `Lots of HP, so you survive mistakes`]},
  {role: 'Healer', sub: ['Black Mage', 'nukes and more spells'], alt: ['Red Mage', 'enhancing spells'], tr: ['Valaineral', 'Tenzen', 'Shantotto II'], arena: "Balga's Dais", via: 'Giddeus',
   src: () => `Yagudo High Priest in ${Z('Castle Oztroja')} (H-5, behind the password door, every 25 minutes), Diamond Quadav in ${Z('Qulun Dome')} (I-6, every 21–24 hours)`,
   special: () => `${JB('White Mage')} wins by pulling Maat and staying alive for 5 minutes. Sleep him with Repose and keep curing yourself.`,
   notes: () => [`You heal, so all three Trust slots can fight: kills are slow if you only heal`, `${SP('Shantotto II')} or ${SP('Tenzen')} do the damage while you keep everyone alive`, `The easiest Maat fight after ${JB('Thief')}`]},
  {role: 'Magic attacker', sub: ['White Mage', 'cures and status removal'], alt: ['Red Mage', 'Refresh later'], tr: ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], arena: 'Horlais Peak', via: 'Yughott Grotto',
   src: () => `Sapphire Quadav in ${Z('Beadeaux')} (K-6) and ${Z('Qulun Dome')}, Yagudo Prelate on the top floor of ${Z('Castle Oztroja')}, Orcish Hexspinner in ${Z('Monastic Cavern')} (J-7, every 20 minutes)`,
   notes: () => [`Let ${SP('Valaineral')} hold the monster before you cast, or it turns on you`, `Use the element the monster is weak to; magic-burst when ${SP('Tenzen')} closes a skillchain`, `Long rests for MP between pulls`]},
  null, // Red Mage: own section
  null, // Thief: own section
  {role: 'Tank', sub: ['Warrior', 'Provoke and Berserk'], alt: ['White Mage', 'more cures'], tr: ['Mihli Aliapoh', 'Tenzen', 'Shantotto II'], arena: "Qu'Bia Arena", via: "Fei'Yin",
   src: () => `Darksteel Quadav in ${Z('Beadeaux')} (underground K-6) and ${Z('Qulun Dome')}, Orcish Protector in ${Z('Monastic Cavern')} (J-7), Orcish Overlord there every 21–24 hours`,
   notes: () => [`You tank, so swap ${SP('Valaineral')} for an attacker`, `Very safe but slow: your own damage is low`, `Cures yourself between pulls`]},
  {role: 'Melee attacker', sub: ['Warrior', 'Provoke, Berserk and Double Attack'], alt: ['Thief', 'Sneak Attack'], tr: ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], arena: "Qu'Bia Arena", via: "Fei'Yin",
   src: () => `Doom Soldier in ${Z('Toraimarai Canal')} (second map, Windurst exit H-9/I-9), Adaman Quadav in ${Z('Qulun Dome')} (I-6, every 20 minutes), Orcish Warlord in ${Z('Monastic Cavern')} (I-8/J-7, every 20 minutes)`,
   notes: () => [`Scythe and great sword: the biggest melee damage on the trial`, `Low defence: let the tank take every hit`, `The unlock quest is in Bastok, and the level 30 job you used becomes your support job`]},
  {role: 'Pet fighter', sub: ['White Mage', 'cures for you and your pet'], alt: ['Warrior', 'Provoke'], tr: ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], arena: 'Waughroon Shrine', via: 'Palborough Mines',
   src: () => `Jotunn Wildkeeper on the top two floors of ${Z("Upper Delkfutt's Tower")}; the other sources are in expansion areas`,
   notes: () => [`${AC('Charm')} a monster to fight for you; jug pet food costs gil, and gil is capped at 100,000`, `Some ${JB('Beastmaster')} abilities came later and may need an expansion`, `Only one testimony source in base-game areas, at 5%`]},
  {role: 'Support', sub: ['White Mage', 'cures'], alt: ['Warrior', 'Provoke'], tr: ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], arena: "Qu'Bia Arena", via: "Fei'Yin",
   src: () => `Yagudo Conductor on the top floor of ${Z('Castle Oztroja')}: the only base-game source`,
   notes: () => [`Songs make your Trusts hit faster and harder; your own damage is low`, `Song scrolls are cheap and sold in Bastok, Jeuno and the other towns`, `Slow solo kills`]},
  {role: 'Ranged attacker', sub: ['Warrior', 'Berserk'], alt: ['Thief', 'Sneak Attack'], tr: ['Valaineral', 'Mihli Aliapoh', 'Tenzen'], arena: 'Horlais Peak', via: 'Yughott Grotto',
   src: () => `Orcish Farkiller in ${Z('Davoi')} (near the abandoned church) and ${Z('Monastic Cavern')} (H-11), Jotunn Wallkeeper on the top floors of ${Z("Upper Delkfutt's Tower")}`,
   notes: () => [`Strong damage from range, but every arrow or bullet costs gil`, `Stand back and let ${SP('Valaineral')} hold the monster`, `Gil cap of 100,000 makes ammo the main limit`]}];
const TESTIMONY = [1426, 1427, 1428, 1429, 1430, 1431, 1432, 1433, 1434, 1435, 1436];
function abilityTimeline(i, withSpells, at) {
  const J = D.jobdata[['war','mnk','whm','blm','rdm','thf','pld','drk','bst','brd','rng'][i]];
  const ab = J.ab.filter(a => !a[2]), later = J.ab.filter(a => a[2]);
  const tr = J.tr.filter(t => !t[3]);
  const traits = []; for (const t of tr) if (!traits.some(x => x[0] === t[0])) traits.push(t);   // first rank of each trait
  const sp = withSpells ? J.sp.filter(x => !x[4]) : [];
  const cost = sp.reduce((t, x) => t + (x[3] ? x[3][0] : 0), 0);
  return `<h3 style="margin-top:16px">Abilities by level</h3>
  <div class="gear">${ab.map(([nm, lv]) => `<div class="gi${at >= lv ? '' : ' up'}"><span class="pic" style="width:32px;height:32px;grid-row:span 2;font-weight:700;font-size:13px">${lv}</span><b>${AC(nm)}</b><span class="meta">Ability · Lv ${lv}</span></div>`).join('')}</div>
  <p class="cnt">Traits (always on): ${traits.map(t => `${esc(t[0])} ${t[2]}`).join(', ') || 'none'}.${later.length ? ` Added later with an expansion, so maybe not on the trial: ${later.map(a => `${AC(a[0])} ${a[1]}`).join(', ')}.` : ''}</p>
  ${sp.length ? `<h3 style="margin-top:14px">Spells to buy (${sp.length})</h3>
  <div class="gear">${sp.map(([nm, lv, id, b]) => `<div class="gi${at >= lv ? '' : ' up'}" data-item="${id}" tabindex="0">${iconBox(id)}<b>${SP(nm)}</b><span class="meta">Lv ${lv}</span><span class="src">${b ? `${esc(b[1])}, ${ZN(b[2])} · ${n(b[0])} gil` : 'Not sold in town shops'}</span></div>`).join('')}</div>
  <p class="cnt">Scrolls sold in Bastok, Jeuno, San d'Oria, Windurst, Selbina and Mhaura cost about ${n(cost)} gil in total, against the 100,000 gil cap: buy them as you reach each level. Levels, shops and prices come from the game's own data.</p>` : ''}`;
}
const maatArena = i => JOBINFO[i] ? JOBINFO[i].arena : 'Waughroon Shrine';
const maatSrc = i => JOBINFO[i] ? JOBINFO[i].src() : i === 4 ? `Magic Pots on the top floors of ${Z("Upper Delkfutt's Tower")}, the Ruby Quadav in ${Z('Qulun Dome')} (every 20 minutes)` : `use ${AC('Steal')} on Platinum Quadav in ${Z('Beadeaux')} (underground K-6) or ${Z('Qulun Dome')}`;
const maatSpecial = i => JOBINFO[i] && JOBINFO[i].special ? JOBINFO[i].special() : i === 5 ? `${JB('Thief')} wins by stealing Maat's ${I(4181)}: don't carry one in.` : 'Beat him by damage within 10 minutes: no support job, no Trusts, and he uses your own job\'s abilities.';
function maatCard(i) {
  const via = JOBINFO[i] ? JOBINFO[i].via : 'Palborough Mines';
  return `<div class="note"><h3>Maat at level 66–70: ${itemChip(TESTIMONY[i])}</h3><p>Get it from: ${maatSrc(i)}. Fight in ${Z(maatArena(i))} (through ${Z(via)}). ${maatSpecial(i)} A testimony lasts three tries.</p></div>`;
}
function genericPath(i) {
  const info = JOBINFO[i], j = JOBS[i], adv = ADV[i];
  const start = adv ? `Level a starting job (${JB('Warrior')} is simplest) to 30 with the route in Where to level, then do ${Q(adv[0])} to unlock ${JB(j)} and start it at 1. Your level 30 job becomes your support job.` : `Make a ${JB(j)} in Bastok, or change to it in your Mog House.`;
  return [
    [1, 4, `${start} Start ${ROE()} with Isakoth (Bastok Markets E-11), get Signet, and start Gulldago's tutorial quests (Bastok Markets D-11).`],
    [5, 17, `Do ${Q('Trust: Bastok')} and trade the tutorial ciphers. Call ${info.tr.map(SP).join(', ')}. Start Bastok missions at 10.`],
    [18, 29, `Do ${Q('Elder Memories')} in ${Z('Selbina')} (G-10) for support jobs, then collect ${itemChip(27556)} from Gulldago. Support job: ${JB(info.sub[0])} (${esc(info.sub[1])}) or ${JB(info.alt[0])} (${esc(info.alt[1])}). Level it on its own to half your level, or skip it.`],
    [30, 49, `Keep your weapon and spells current (see below and the ${TL('gear')} tab). From 37, Crawlers' Nest carries you to 60.`],
    [50, 65, `Level-cap quests at 50, 51 and 56. Be Rank 4 with Mission 4-1 started before 56.`],
    [66, 70, `Get your testimony and fight Maat (see the box below).`],
    [71, 75, `The slowest stretch: keep the EXP rings and regimes going.`]];
}
function jobDetail(i) {
  const j = JOBS[i], row = JOBROWS.find(r => r[0] === j), info = JOBINFO[i], adv = ADV[i];
  const head = `<div class="card" style="margin-top:12px;display:flow-root">${pic('job', j, 'jobart')}<div><h3 style="font-size:20px">${JB(j)} <span class="stars" aria-label="${row[1]} of 3">${'★'.repeat(row[1])}${'☆'.repeat(3 - row[1])}</span></h3>
    <p class="meta">${esc(info ? info.role : i === 4 ? 'Healer and support' : 'Melee attacker')} · ${adv ? `Unlocked by ${Q(adv[0])} at level 30` : 'Starting job'} · Main weapons: ${MAINSK[i].map(k => L2(SKILLS[k])).join(', ')}</p></div>
    <p style="font-size:14px"><b>Good:</b> ${esc(row[2])}. <b>Watch out:</b> ${esc(row[3])}.</p></div>`;
  const at = i === gJob ? level : Math.max(1, ME.jobs[i]);
  let body;
  if (i === 5) body = thiefBlock(at);
  else if (i === 4) body = drawRdm(at);
  else body = `<div class="pick">
      <div class="note" style="margin:0"><h3>Playing ${JB(j)} with ${TRUST()}</h3><ul style="padding-left:18px;margin-top:4px">${info.notes().map(x => `<li>${x}</li>`).join('')}</ul></div>
      <div><h3>Set-up</h3><ul>
        <li>Support job: ${JB(info.sub[0])} for ${esc(info.sub[1])}, or ${JB(info.alt[0])} for ${esc(info.alt[1])}. Like every support job, it must be levelled on its own; skipping it is fine</li>
        <li>Your three ${lang === 'ja' ? 'フェイス' : 'Trusts'}: ${info.tr.map(SP).join(', ')}</li>
        ${adv ? `<li>Unlock: ${Q(adv[0])}, start with ${esc(adv[1])}. ${adv[2]()}</li>` : ''}</ul></div></div>
    <h3 style="margin-top:16px">${JB(j)} path, level by level</h3>
    ${levelSteps('job' + i, genericPath(i), at)}`;
  return head + body + maatCard(i) + abilityTimeline(i, i !== 4, at);
}
function thiefBlock(at) {
  const pathRows = [
    [1, 4, `Make a ${JB('Thief')} in Bastok. Start ${ROE()} with Isakoth in Bastok Markets (E-11), get Signet, and start Gulldago's tutorial quests in Bastok Markets (D-11).`],
    [5, 9, `Do ${Q('Trust: Bastok')}: Clarion Star in Port Bastok (K-7), then ${SP('Naji')} in Metalworks (J-8). Trade the tutorial ciphers for ${SP('Valaineral')}, ${SP('Mihli Aliapoh')}, ${SP('Tenzen')} and ${SP('Joachim')}.`],
    [10, 17, `Start Bastok missions and keep doing them as you level: you need Rank 4 by level 56, and Rank 3 unlocks ${SP('Ayame')}.`],
    [18, 29, `Do ${Q('Elder Memories')} with Isacio in ${Z('Selbina')} (G-10) to unlock support jobs, and collect ${itemChip(27556)} from Gulldago. Change to ${JB('Warrior')} in your Mog House and level it to 9, then go back to ${JB('Thief')} with ${JB('Warrior')} as support.`],
    [30, 49, `Every 10 ${JB('Thief')} levels, bring ${JB('Warrior')} up to half your ${JB('Thief')} level. At ${JB('Warrior')} 25 your support job gives ${AC('Double Attack')}.`],
    [50, 65, `Level-cap quests from Maat at 50, 51 and 56 (see the ${TL('caps')} tab). Be Rank 4 with Mission 4-1 started before 56.`],
    [66, 70, `Use ${AC('Steal')} on Platinum Quadav in ${Z('Beadeaux')} for ${itemChip(1431)}, then fight Maat in ${Z('Waughroon Shrine')} (through ${Z('Palborough Mines')}) and steal his ${itemChip(4181)}.`],
    [71, 75, `Last five levels, the slowest stretch. ${JB('Warrior')} at 37 gives full support, if you chose to level it.`]];
  return `<div class="pick">
    <div class="note" style="margin:0"><h3>Why ${JB('Thief')}</h3><ul style="padding-left:18px;margin-top:4px">
      <li>${AC('Sneak Attack')} from behind, then a weapon skill: a sure critical hit</li>
      <li>${AC('Trick Attack')} behind ${SP('Valaineral')} moves the monster's anger onto him</li>
      <li>${AC('Treasure Hunter')} makes items drop more often, including the level 50 quest items</li>
      <li>Every other job except ${JB('White Mage')} must beat Maat by damage. ${JB('Thief')} wins by stealing one scroll</li></ul></div>
    <div><h3>Why ${JB('Warrior')} as support</h3><ul>
      <li>${AC('Provoke')} pulls a monster back off a Trust in trouble</li>
      <li>${AC('Berserk')} for more attack, and ${AC('Double Attack')} once ${JB('Warrior')} is 25</li>
      <li>A support job never gains EXP and works at most at half your main level, so you level ${JB('Warrior')} on its own: 37 for ${JB('Thief')} 75, about 19% more EXP</li>
      <li>${JB('Ninja')} and Dancer, the usual ${JB('Thief')} supports, are blocked on the trial</li>
      <li><b>Optional:</b> a speed-leveller in ${REDDIT} skipped the support job entirely: ${lang === 'ja' ? 'フェイス' : 'Trusts'} do most of the damage, and Maat removes it anyway. Skip it, or keep ${JB('Warrior')} low, to save that 19%</li></ul></div>
  </div>
  <h3 style="margin-top:16px">${JB('Thief')} path, level by level</h3>
  ${levelSteps('thf', pathRows, at)}`;
}
function drawJob() {
  const shown = jView ?? gJob;
  const rows = JOBROWS.map(([j, st, good, bad, how]) => `<tr><td data-l="Job"><b>${pic('job', j, 'av job')}${JB(j)}</b></td><td data-l="Solo"><span class="stars" aria-label="${st} of 3">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span></td><td data-l="Good">${esc(good)}</td><td data-l="Watch out">${esc(bad)}</td><td data-l="How to get">${esc(how)}</td></tr>`).join('');
  $('jobPane').innerHTML = `<h2>${JB('Thief')} is the easiest way to 75 alone; ${JB('Red Mage')} with ${SP('Shantotto II')} is next</h2>
  <p class="sub">${lang === 'ja' ? 'フェイス' : 'Trusts'} already give you a tank and a healer, so your job mostly has to kill fast. Pick a job to see its path, abilities, spells and Maat plan. The six starting jobs can be chosen at character creation or changed in your Mog House; the other five need a quest at level 30. Looking at a job here doesn't change yours.</p>
  <div class="chips" id="jobChips" role="tablist" aria-label="Job">${JOBS.map((j, k) => { const st = JOBROWS.find(r => r[0] === j)[1]; return `<button type="button" role="tab" aria-pressed="${k === shown}" aria-selected="${k === shown}" data-j="${k}">${JB(j)} ${'★'.repeat(st)}</button>` }).join('')}</div>
  ${jobDetail(shown)}
  <h3 style="margin-top:20px">How every trial job does solo with ${TRUST()}</h3>
  <p class="sub">My own rating, not from a guide. ${JB('Samurai')}, ${JB('Ninja')}, ${JB('Dragoon')} and ${JB('Summoner')} are blocked on the trial.</p>
  <div class="tbl"><table class="stack"><thead><tr><th>Job</th><th>Solo</th><th>Good</th><th>Watch out</th><th>How to get</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
$('jobPane').addEventListener('click', e => { const b = e.target.closest('#jobChips button'); if (!b) return;
  jView = +b.dataset.j; all() });

/* records of eminence */
const TOMESK = [1,2,3,4,5,6,7,8,9,10,11,12,25,26,27];   // the first 15 skill books, in the game's weapon skill order
function drawRoe() {
  const books = TOMESK.map((sk, k) => [D.tomes[k][0], sk]).filter(([, sk]) => sk !== 9 && sk !== 10);
  const steps = [
    ['Open it', `Main menu, Quests, ${ROE()}. The Objective List has the tasks; take one to start it. Most only count once taken, so take them before you go out.`],
    ['First objective', `Take Tutorial, Basics, "First Step Forward", then talk to Isakoth in Bastok Markets (E-11): 300 EXP and 100 ${SPK()}, and the rest of the list opens.`],
    ['Up to 30 at once', `You can hold 30 objectives. Keep the repeating ones active all the time and swap area objectives as you move camps.`]];
  const best = [
    ['Gain Experience Points', `Pays 1,500 EXP and 300 ${SPK()} every time you earn 5,000 EXP. Never let it lapse.`],
    ['Call Forth an Alter Ego (Tutorial)', `Ciphers for ${SP('Valaineral')}, ${SP('Mihli Aliapoh')}, ${SP('Tenzen')}, ${SP('Adelheid')} and ${SP('Joachim')}. Trade them to Clarion Star in Port Bastok (K-7).`],
    ['Undertake a FoV / GoV Training Regime (Tutorial)', 'Each pays 500 EXP the first time you take a Field Manual or Grounds of Valor regime.'],
    ['Combat (Region) and Conflict objectives', `Kill monsters in the area you are levelling in: for example "Conflict: South Gustaberg" or the Original Areas objectives. They also count your kills, which helps quests such as ${Q('Blade of Darkness')}.`],
    ['Take area objectives early', 'Take every "defeat 10…" objective for the area before you go out, so every kill counts from the start.'],
    ['Spoils objectives', 'Pay for drops you collect anyway while fighting: crystals, Bat Wing, Flint Stone, Rabbit Hide, Honey, Lizard Skin, Beetle Shell, Sleepshroom, Zinc Ore, Woozyshroom, Beehive Chip.'],
    ['Area objectives with gear', 'Some areas give gear when you finish their objectives. In 2016: Fei\'Yin gave a Tortoise Earring, The Eldieme Necropolis a Swordbelt, and Bostaunieux Oubliette an Accura Cape.'],
    ['Limited-time objectives', 'Gain EXP, Physical Kills and Vermin come up in a rotation for a few hours at a time. Play your long sessions while one is active.'],
    ['Assist Channel', 'Unlocks the help chat for new players (/aj Japanese, /ae English): talk to the A.M.A.N. Liaison in Bastok Mines (K-9), Bastok Markets (H-7) or Port Bastok (J-12).']];
  $('roePane').innerHTML = `<h2>${ROE()}: tasks that pay EXP and ${SPK()}</h2>
  <p class="sub">${ROE()} is the game's list of objectives: kill monsters here, gain this much EXP, finish this tutorial. Each pays EXP and ${SPK()}, a currency you spend at Isakoth in Bastok Markets (E-11). With no auction house on the trial, ${SPK()} are your main source of gear.</p>
  <ol class="steps">${steps.map(([h, t]) => `<li><h3>${h}</h3>${t}</li>`).join('')}</ol>
  <h3 style="margin-top:18px">Objectives worth keeping active</h3>
  <div class="tbl"><table class="stack"><thead><tr><th>Objective</th><th>What it gives</th></tr></thead><tbody>${best.map(([o, g]) => `<tr><td data-l="Objective"><b>${esc(o)}</b></td><td data-l="Gives">${g}</td></tr>`).join('')}</tbody></table></div>
  <p class="cnt">The spoils, gear and limited-time rows come from ${REDDIT}. EXP rings do not raise ${ROE()} rewards. Some objectives also pay Unity Accolades, which the trial can't use.</p>
  <h3 style="margin-top:18px">What to buy with ${SPK()} from Isakoth</h3>
  <div class="tips">
    <div><h3>Gear</h3><ul><li>${n(D.sparks.length)} pieces of gear from level 1 to 75, from 50 ${SPK()}</li><li>See the ${TL('gear')} tab: choose your job and level, and set Source to ${SPK()}</li><li>Gear bought with ${SPK()} can be sold to any shop for gil, a handy way to get gil on the trial</li></ul></div>
    <div><h3>${itemChip(4181)}</h3><ul><li>10 ${SPK()} each: returns you to your Home Point</li><li>Keep a few for long trips${gJob === 5 ? ", but don't carry one into the Maat fight" : ''}</li></ul></div>
    <div><h3>Weapon skill books</h3><ul><li>200 ${SPK()} each. A book raises that weapon skill when it has fallen behind your level</li><li>Your skill also rises as you hit, so buy one only if your weapon skill is behind</li></ul></div>
  </div>
  <div class="gear">${books.map(([id, sk]) => `<div class="gi${MAINSK[gJob].includes(sk) ? '' : ' up'}" data-item="${id}" tabindex="0">${icon(id, '')}<b>${I(id)}</b><span class="meta">${L2(SKILLS[sk])} · 200 ${SPK()}${MAINSK[gJob].includes(sk) ? ` <span class="tag h">${JB(JOBS[gJob])}</span>` : ''}</span><span class="src">Isakoth, ${ZN(235)}</span></div>`).join('')}</div>
  <p class="cnt">Books for your job's main weapons are marked. You can spend up to 100,000 ${SPK()} a week; the limit resets on Sunday at 3 pm UK time (midnight in Japan).</p>`;
}

/* login campaign (December 2026, campaign 162) */
const PICKS = [
  [10187, 150, 'Must have', () => `The strongest magic damage ${TRUST()}: she magic-bursts skillchains and holds TP to 2,500 to close them. Fragile, so keep a tank. ${JB('Black Mage')} / ${JB('White Mage')}. Trade the cipher to Clarion Star.`, 1],
  [1127, 20, 'Must have', () => `Four seals (5 points each) for ${Q('Riding on the Clouds')}, the level 65 cap quest. Saves farming them later.`, 1, 4],
  [26164, 500, 'Good', () => `+150% EXP, up to 30,000 bonus per use, 3 uses that never recharge: up to 90,000 bonus EXP. Only one ring bonus works at a time (the Jubilee Ring stacks on top), so keep it for 60–75 while ${I(27556)} is on its 2-hour wait. See EXP rings in the ${TL('fast')} tab.`, 0],
  [10154, 10, 'Cheap', () => `A second tank: Rune Fencer / ${JB('Warrior')}. Builds hate fast and holds TP to close skillchains.`, 0],
  [10113, 10, 'Cheap', () => `${JB('Thief')} attacker who uses weapon skills as soon as she has TP.`, 0],
  [10118, 10, 'Cheap', () => `${JB('Monk')} / ${JB('Warrior')} attacker: weapon skills at 1,000 TP that lower the monster's defence.`, 0],
  [10134, 10, 'Optional', () => `Can't be hurt and raises magic attack, good beside ${SP('Shantotto II')} or ${SP('Adelheid')}. With only three slots she usually isn't worth one.`, 0],
  [10123, 10, 'Optional', () => `Can't be hurt and gives the party HP regen. Same problem: she takes a slot.`, 0]];
function drawLogin() {
  const spend = PICKS.slice(0, 3).reduce((t, p) => t + p[1], 0) + 18 * 10;   // + all 18 ten-point ciphers
  $('loginPane').innerHTML = `<h2>December login points: take ${SP('Shantotto II')}, Kindred's Seals and the Caliber Ring</h2>
  <p class="sub">The Repeat Login Campaign gives points for logging in each day. Spend them at the Greeter Moogle in Port Bastok (J-13). This list is for December 2026 (campaign 162); the rewards change every month.</p>
  <div class="tips">
    <div><h3>Earning points</h3><ul><li>Days 1–14: 50 points a day. Day 15: 500. Day 16 on: 100 a day</li><li>Points come at midnight Japan time (3 pm in the UK in winter) when you log in or change area</li><li>Logging in every day from 12 December gives about 2,100 points by 4 January</li></ul></div>
    <div><h3>Dates</h3><ul><li>Earning ends 4 January 2027, 6:00 am PST</li><li>Exchange ends 11 January 2027, 6:59 am PST</li><li>Up to 700 points carry over to the next month; the rest are lost</li></ul></div>
    <div><h3>Check first</h3><ul><li>See your points: Main menu, Status, Currencies</li><li>The wiki doesn't say whether trial accounts get points. Talk to the Greeter Moogle once to see</li></ul></div>
  </div>
  <h3 style="margin-top:16px">Worth exchanging</h3>
  <div class="picks">${PICKS.map(([id, cost, tier, why, top, qty]) => `<div class="pk${top ? ' best' : ''}" data-item="${id}" tabindex="0">${icon(id, '')}<div><b>${I(id)}${qty ? ' ×' + qty : ''}</b><div><span class="tag${top ? ' h' : tier === 'Good' ? ' g' : ''}">${tier}</span></div></div><span class="cost">${n(cost)}<small>points</small></span><p>${why()}</p></div>`).join('')}</div>
  <div class="note"><h3>A plan for about 2,100 points</h3><p>${I(10187)}, 4 × ${I(1127)}, the ${I(26164)} and all 18 ten-point ciphers cost ${n(spend)} points. The Trust tab says what each cipher's ${TRUST()} does. Keep up to 700 of the rest for January's list, since anything above 700 is lost.</p></div>
  <h3 style="margin-top:6px">Skip these on the trial</h3>
  <div class="tips">
    <div><ul><li>${I(26165)}: capacity points, which only matter at level 99</li><li>Level 1 costume weapons and clothes (Kyukoto, Yagyu Shortblade, Erudite's Staff, Arthro's Scepter, Denim Pants, Ilm Weskit, Troth, Glinting Shield): 1 damage or 1 defence</li></ul></div>
    <div><ul><li>Endgame items: Rem's Tale, Etched Memory, Codex of Etchings, Frayed Pouches, Alabaster Matter, Kupons, Kindred's Crests</li><li>Monster pop items (Honey Wine, Sweet Tea, Beastly and Savory Shank) for level 80+ fights</li></ul></div>
    <div><ul><li>Furniture, fishing bait, the Ixion mount and costumes</li><li>Beastmen's Seals: take Kindred's Seals directly instead of trading three for one</li></ul></div>
  </div>
  <p class="cnt">Source: BG Wiki, Repeat Login Campaign and the item and cipher pages, read 12 December 2026.</p>`;
}

/* trusts (checked against BG Wiki on 13 December 2026) */
// the normal way, no event: [name, job, role, what it does, stage, how to get]
const TRUSTS = [
  ['Naji', 'Warrior / Warrior', 'Attacker', 'Uses Provoke whenever he can. Uses weapon skills at 1,000 TP but does not try to skillchain.', 'Lv 5', () => `${Q('Trust: Bastok')}`],
  ['Valaineral', 'Paladin / Warrior', 'Tank', "Holds the monster's attention and cures himself. Your first tank.", 'Lv 5', () => `${ROE()} tutorial cipher`],
  ['Mihli Aliapoh', 'White Mage', 'Healer', 'Cures anyone under half HP, the tank first, and removes status ailments.', 'Lv 5', () => `${ROE()} tutorial cipher`],
  ['Tenzen', 'Samurai', 'Attacker', 'Holds TP until 1,500 to close a skillchain after your weapon skill.', 'Lv 5', () => `${ROE()} tutorial cipher`],
  ['Adelheid', 'Scholar / Black Mage', 'Magic damage', 'Casts the storm the monster is weak to, nukes, and magic-bursts your skillchains.', 'Lv 5', () => `${ROE()} tutorial cipher`],
  ['Joachim', 'Bard / White Mage', 'Support', 'Sings March (faster attacks) and Madrigal (accuracy), and cures.', 'Lv 5', () => `${ROE()} tutorial cipher`],
  ['Excenmille', 'Paladin', 'Tank', 'Uses Sentinel and Flash to hold attention, and cures if there is no White Mage.', 'Lv 5', () => `${Q("Trust: San d'Oria")} (Gondebaud, Southern San d'Oria L-6)`],
  ['Kupipi', 'White Mage', 'Healer', 'Cures, removes ailments first, and keeps Protect and Shell on you.', 'Lv 5', () => `${Q('Trust: Windurst')} (Wetata, Windurst Woods G-10)`],
  ['Halver', 'Paladin / Warrior', 'Tank', 'A Paladin tank.', 'Mission 2-3', () => 'A cipher in Chateau d\'Oraguille (I-9) during Mission 2-3'],
  ['Semih Lafihna', 'Ranger / Warrior', 'Ranged', 'Shoots from range.', 'Mission 2-3', () => 'Talk to Kupipi in Heavens Tower during Mission 2-3'],
  ['Ayame', 'Samurai', 'Attacker', 'Holds TP until 3,000 to open a skillchain for you to close.', 'Rank 3', () => 'Talk to Ayame in Metalworks (K-7)'],
  ['Curilla', 'Paladin', 'Tank', 'A Paladin tank.', 'Rank 3', () => `${Q("Trust: San d'Oria")} done, then talk to Curilla in Chateau d'Oraguille (I-9)`],
  ['Nanaa Mihgo', 'Thief', 'Attacker', 'A Thief attacker.', 'Rank 3', () => `${Q('Trust: Windurst')} and the quest Mihgo's Amigo done, then talk to her in Windurst Woods (J-3)`],
  ['Volker', 'Warrior', 'Attacker or tank', 'Tanks with Defender if no one else is tanking, otherwise attacks.', 'Rank 6', () => 'Talk to Lucius in Metalworks (I-9)'],
  ['Trion', 'Paladin / Warrior', 'Tank', 'A Paladin tank.', 'Rank 6', () => `${Q("Trust: San d'Oria")} done, then examine the Door: Prince Royal's Room in Chateau d'Oraguille (H-7)`],
  ['Ajido-Marujido', 'Black Mage / Red Mage', 'Magic damage', 'Nukes.', 'Rank 6', () => `${Q('Trust: Windurst')} done, then talk to Apururu in Windurst Woods (H-9)`],
  ['Iron Eater', 'Warrior', 'Attacker', 'A Warrior attacker.', 'Rank 6', () => `Once you have ${SP('Naji')}, ${SP('Ayame')} and ${SP('Volker')}, talk to Iron Eater in Metalworks (J-8)`],
  ['Shantotto', 'Black Mage', 'Magic damage', 'The original Shantotto, not Shantotto II.', 'Nine Trusts', () => 'The quest Curses, Foiled A-Golem!? in Windurst Walls (K-7), after nine nation Trusts']];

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

// strongest first within each role: [role, [[name, why, 1 = a source says so]]]. Sources: BG Wiki's New Player Leveling
// Guide and Trust pages, and the damage test below; the rest is this guide's own order from what each Trust does.
const STRENGTH = [
  ['Tank', [
    ['Valaineral', "The tank BG Wiki's new-player guide starts you with; strong at low levels", 1],
    ['Amchuchu', "BG Wiki's guide calls her a good tank; builds hate fast and stands up to magic", 1],
    ['Rughadjeen', 'A Paladin who also cures himself, up to Cure IV', 0],
    ['Trion', 'A Paladin / Warrior tank', 0],
    ['Halver', 'A Paladin / Warrior tank', 0],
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
    ['Semih Lafihna', '"A cut above everything else you have access to" at that stage (BG Wiki\'s guide)', 1],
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
const rankTag = nm => { const [role, k] = RANK.get(nm); return `<span class="tag${role === 'Tank' || role === 'Healer' ? ' g' : ''}" data-tip="Strength: number ${k} of the ${esc(role.toLowerCase())} Trusts on this page">${esc(role)} #${k}</span>` };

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

// per step of the order: [id, the Trusts it gives, can you do it now]
const ORDERMETA = () => [['tr:bastok', ['Naji'], level >= 5], ['tr:roe', ROE5, hasT('Naji')], ['tr:login', ['Shantotto II'], hasT('Naji')],
  ['tr:nations', ['Excenmille', 'Kupipi'], level >= 5], ['tr:m23', ['Halver', 'Semih Lafihna'], ME.rank === 2],
  ['tr:r3', ['Ayame', 'Curilla', 'Nanaa Mihgo'], ME.rank >= 3], ['tr:r6', ['Volker', 'Trion', 'Ajido-Marujido', 'Iron Eater'], ME.rank >= 6],
  ['tr:nine', ['Shantotto'], hasAll(NINE)]];
const haveBtn = nm => `<button type="button" class="tchip" data-trust="${esc(nm)}" aria-pressed="${hasT(nm)}">${hasT(nm) ? 'Have it' : 'I have it'}</button>`;
function drawTrust() {
  const order = [
    ['Lv 5', `<b>${Q('Trust: Bastok')}.</b> Talk to Clarion Star in Port Bastok (K-7), then ${SP('Naji')} in Metalworks (J-8). Call ${SP('Naji')} in North or South Gustaberg and go back to him. You get the Trust permit and ${SP('Naji')}. Do this first: every cipher is traded to Clarion Star, and she takes them only once the quest is done.`],
    ['Lv 5', `<b>The ${ROE()} chain.</b> In Tutorial, Basics, take "Call Forth an Alter Ego" and call ${SP('Naji')}: it pays the cipher for ${SP('Valaineral')}. Trade it to Clarion Star, take "Alter Ego: Valaineral", go out and call him: that pays the next cipher. Repeat down the line: ${SP('Mihli Aliapoh')}, ${SP('Tenzen')}, ${SP('Adelheid')}, ${SP('Joachim')}. Each step is one call outside town.`],
    ['Lv 5', `<b>December's login ciphers.</b> Exchange them at the Greeter Moogle in Port Bastok (J-13) and trade them to Clarion Star. Points come at any level, so you can collect ciphers before 5 and trade them once you have the permit. Take ${SP('Shantotto II')} first. The table below covers all 19.`],
    ['Lv 5', `<b>The other two nations.</b> A Bastok character can also do ${Q("Trust: San d'Oria")} and ${Q('Trust: Windurst')}; each needs only level 5. ${SP('Excenmille')}: Gondebaud in Southern San d'Oria (L-6), call him in Ronfaure, then back to ${SP('Excenmille')} in Northern San d'Oria (D-9). ${SP('Kupipi')}: Wetata in Windurst Woods (G-10), call her in Sarutabaruta, then back to ${SP('Kupipi')} in Heavens Tower. Best done on the Mission 2-3 trip.`],
    ['Mission 2-3', `<b>Two Trusts you can miss.</b> Bastok Mission 2-3 sends you to San d'Oria and Windurst. While it is active, get the cipher for ${SP('Halver')} in Chateau d'Oraguille (I-9), and talk to ${SP('Kupipi')} in Heavens Tower for the cipher for ${SP('Semih Lafihna')}. Trade both to Clarion Star. The trial can't get them any other way: later they come only from Rhapsodies mission 1-7, which needs Norg (see the ${TL('rov')} tab).`],
    ['Rank 3', `<b>After Mission 2-3.</b> ${SP('Ayame')}: talk to her in Metalworks (K-7). ${SP('Curilla')}: after ${Q("Trust: San d'Oria")}, talk to her in Chateau d'Oraguille (I-9). ${SP('Nanaa Mihgo')}: after ${Q('Trust: Windurst')} and the quest Mihgo's Amigo, talk to her in Windurst Woods (J-3). Rank in any nation counts.`],
    ['Rank 6', `<b>After Mission 5-2 (The Shadow Lord).</b> ${SP('Volker')}: talk to Lucius in Metalworks (I-9). ${SP('Trion')}: examine the Door: Prince Royal's Room in Chateau d'Oraguille (H-7). ${SP('Ajido-Marujido')}: talk to Apururu in Windurst Woods (H-9). Then ${SP('Iron Eater')} in Metalworks (J-8), who needs ${SP('Naji')}, ${SP('Ayame')} and ${SP('Volker')}.`],
    ['Nine Trusts', `<b>The original ${SP('Shantotto')}.</b> Once you have the nine nation Trusts (${['Naji', 'Ayame', 'Volker', 'Excenmille', 'Curilla', 'Trion', 'Kupipi', 'Nanaa Mihgo', 'Ajido-Marujido'].map(SP).join(', ')}), do the quest Curses, Foiled A-Golem!? in Windurst Walls (K-7). Check its wiki page before you go: I read only a summary of its requirements.`]];
  NOWDATA.order = order;
  const job = JOBS[gJob], mine = TEAMS[gJob];
  const row = (i, t) => `<tr><td data-l="Job"><b>${JB(JOBS[i])}</b>${i === gJob ? ' <span class="tag h">Your job</span>' : ''}</td><td data-l="No event">${t[0].map(SPH).join(', ')}</td><td data-l="With ciphers">${t[1].map(SPH).join(', ')}</td><td data-l="Why">${esc(t[2])}</td></tr>`;
  $('trustPane').innerHTML = `<h2>${TRUST()}: get them in this order, then call your best three</h2>
  <p class="sub">${TRUST()} magic calls NPC party members, and the trial lets you call three at once. Everything starts at level 5 with ${Q('Trust: Bastok')}. Five more come from ${ROE()} straight away. After that, Bastok missions unlock more at Rank 3 and Rank 6, and the monthly login campaign adds ciphers.</p>
  <h3 style="margin-top:16px">The order to get them</h3>
  ${stepList(order.map(([lv, t], k) => { const [id, ts, need] = ORDERMETA()[k], done = hasAll(ts);
    return {id, label: esc(lv), body: `<p>${t}</p>`, side: `<span class="tag g">Gives</span>${ts.map(SPH).join(', ')}`, done, need, check: true, mark: on => setList(ME.trusts, ts, on), skip: id === 'tr:m23' && ME.rank >= 3 && !done ? 'Missed' : ''} }))}
  <div class="note"><h3>Without the login event</h3><p>Every step above except the login ciphers is the normal way, and needs no event. The ciphers in the table below have no quest. Their Trusts come only from the monthly login campaign, or from Mog Pell items, which I haven't checked for the trial. The list changes every month. Ciphers such as ${SP('Shantotto II')} come back from time to time, but not on a fixed date.</p></div>
  <div class="tips">
    <div><h3>Not on the trial</h3><ul><li>Prishe, Ulmia, Cherukiki and Shikaree Z: Chains of Promathia missions</li><li>Zazarg, Gadalar and the other Aht Urhgan Trusts, and the Ark Angels</li><li>Klara, Rainemard, Romaa Mihgo and Excenmille (S): Wings of the Goddess quests</li><li>Unity, Domain Invasion and Mog Garden Trusts</li></ul></div>
    <div><h3>Possible, but not worth it</h3><ul><li>${SP('Maat')}: beat ${Q('Shattering Stars')} on six different jobs, so six jobs to 70</li></ul></div>
    <div><h3>Rank and level</h3><ul><li>Rank 3 comes when Bastok Mission 2-3 is done, Rank 6 when Mission 5-2 is done</li><li>Keep doing missions as you level: the ${TL('caps')} tab needs Rank 4 by level 56 anyway</li><li>A ${TRUST()} always has your level, so one you get late is as strong as an early one</li></ul></div>
  </div>
  <h3 style="margin-top:18px">What suits you: ${JB(job)}</h3>
  <p class="sub">Call ${mine[1].map(SPH).join(', ')}. Without ${SP('Shantotto II')}, call ${mine[0].map(SPH).join(', ')}. ${esc(mine[2])}. Change your job in My character, at the top.${ME.trusts.length ? ' Faded names are Trusts you don\'t have yet.' : ''}</p>
  <div class="tbl"><table class="stack"><thead><tr><th>Job</th><th>Without the event</th><th>With December's ciphers</th><th>Why</th></tr></thead><tbody>
    ${row(gJob, mine)}${TEAMS.map((t, i) => i === gJob ? '' : row(i, t)).join('')}</tbody></table></div>
  <div class="tips">
    <div><h3>Swaps later on</h3><ul><li>From Rank 6, ${SP('Volker')} can stand in for ${SP('Valaineral')}: he tanks with Defender</li><li>${SP('Amchuchu')} or ${SP('Rughadjeen')} from the login list are a second tank if ${SP('Valaineral')} keeps dying</li><li>${SP('Karaha-Baruha')} also casts Haste, but has less HP than ${SP('Mihli Aliapoh')}</li></ul></div>
    <div><h3>One rule for three slots</h3><ul><li>A tank, a healer and one more damage dealer</li><li>If you tank or heal yourself, give that slot to another damage dealer</li><li>The Geomancer ciphers can't be hurt, but their auras rarely beat a third fighter</li></ul></div>
  </div>
  <div class="note"><h3>The burst team: a skillchain, then ${SP('Shantotto II')}</h3><p>You or ${SP('Tenzen')} use a weapon skill, the other closes it into a skillchain, and ${SP('Shantotto II')} magic-bursts it. She can also close a skillchain herself. As ${JB(job)}, call ${mine[1].map(SP).join(', ')}: ${esc(mine[2].charAt(0).toLowerCase() + mine[2].slice(1))}. See the ${TL('job')} tab.</p></div>
  <div class="tips">
    <div><h3>Call them</h3><ul><li>Main menu, Magic, ${TRUST()}, then choose one. Or type <code>/ma "${SPR('Valaineral')}" &lt;me&gt;</code></li><li>Call them outside town, before you attack: you can't call one once a monster is attacking you</li><li>The spell costs no MP and takes 3 seconds. Each one can be recast every 4 minutes; the timer resets when you change areas</li></ul></div>
    <div><h3>Make them fight</h3><ul><li>They only attack a monster after you have hit it, even if you are a mage</li><li>Let the tank hit first, then attack: the monster stays on the tank</li><li>Only the party leader can call them, and you can't have two of the same one</li></ul></div>
    <div><h3>Keep them strong</h3><ul><li>A ${TRUST()} has your level from when it was called. After a level up, send them home and call them again</li><li>Send all home: <code>/refa all</code>. One: target it and type <code>/returntrust</code></li><li>If a player joins a full party, all of them are sent home</li></ul></div>
  </div>
  <h3 style="margin-top:16px">One key for all three: a macro</h3>
  <p class="sub">Open the macro menu from the main menu, pick an empty slot and type these lines. Then press it with Ctrl or Alt and the number.</p>
  <pre>${mine[1].map(t => `/ma "${SPR(t)}" &lt;me&gt;`).join('\n/wait 5\n')}</pre>
  <h3 style="margin-top:16px">Which ${TRUST()} deals the most damage</h3>
  <p class="sub">Damage per second at level 99 against Greater Colibri, with ${SP('Joachim')} in the party: one player's test in ${REDDIT}. The stronger ones in that test need Unity or Rhapsodies, which the trial can't use.</p>
  <ul class="dps">${[['Tenzen', 65], ['Naji', 35], ['Ayame', 33], ['Valaineral', 30], ['Excenmille', 26], ['Mihli Aliapoh', 21]].map(([t, v]) => `<li><span>${SP(t)}</span><span class="t"><i style="width:calc((100% - 40px)*${v / 65})"></i>${v}</span></li>`).join('')}</ul>
  <div class="tips">
    <div><h3>${SP('Tenzen')} is your best attacker</h3><ul><li>He uses weapon skills freely and closes skillchains</li><li>${SP('Ayame')} often holds her TP to 3,000 or never uses it, so she did less damage</li></ul></div>
    <div><h3>Keep them topped up</h3><ul><li>When the party is at full HP and the ${TRUST()} match your level, ${SP('Joachim')} sings for attack speed and accuracy instead of healing songs</li><li>Recall them after each level up</li></ul></div>
    <div><h3>Send one home</h3><ul><li><code>/refa</code> and the name with no spaces, for example <code>/refa valaineral</code>, then call a new one</li><li><code>/refa all</code> sends all of them home</li></ul></div>
  </div>
  <h3 style="margin-top:18px">Strongest first, by role</h3>
  <p class="sub">Compare ${lang === 'ja' ? 'フェイス' : 'Trusts'} within a role: a tank and a nuker do different jobs. Lines marked * follow a source: BG Wiki's <a href="https://www.bg-wiki.com/ffxi/New_Player_Leveling_Guide">New Player Leveling Guide</a>, its Trust pages, or the damage test above. The rest is this guide's own order from what each one does. Faded names are ones you don't have yet.</p>
  <div class="tips">${STRENGTH.map(([role, list]) => `<div><h3>${esc(role)}</h3><ol class="rank">${list.map(([nm, why, src]) => `<li><b>${pic('trust', nm)}${SPH(nm)}</b>${src ? '<small> *</small>' : ''}<span class="meta">${esc(why)}</span></li>`).join('')}</ol></div>`).join('')}</div>
  <h3 style="margin-top:18px">December's login ciphers: all 19</h3>
  <p class="sub">Campaign 162: exchange by 11 January 2027. All 18 ten-point ciphers cost 180 points together, so take them all with ${SP('Shantotto II')} and choose your three later. Most wiki notes describe them at level 99; at your level they use only what that level allows.</p>
  <div class="tbl"><table class="stack"><thead><tr><th>${TRUST()}</th><th>Job</th><th>Role</th><th>Worth it</th><th>What it does</th><th>Have</th></tr></thead><tbody>
    ${CIPHERS.slice().sort((a, b) => byRank(a[0], b[0])).map(([nm, j, role, t, does]) => `<tr><td data-l="${TRUST()}"><b>${pic('trust', nm)}${SP(nm)}</b></td><td data-l="Job">${esc(j)}</td><td data-l="Role">${rankTag(nm)}</td><td data-l="Worth it"><span class="tag${t === 0 ? ' h' : t === 1 ? ' g' : ''}">${TIER[t]}</span></td><td data-l="Does">${esc(does)}</td><td data-l="Have">${haveBtn(nm)}</td></tr>`).join('')}</tbody></table></div>
  <h3 style="margin-top:18px">Every ${TRUST()} you can get on the trial without the event, strongest first</h3>
  <div class="grid">${TRUSTS.slice().sort((a, b) => byRank(a[0], b[0])).map(([nm, j, role, does, when, get]) => `<article class="card${hasT(nm) ? ' got' : ''}"><div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div class="who">${pic('trust', nm, 'av l')}<h3>${SP(nm)}</h3></div>${haveBtn(nm)}</div><div><p class="meta">${rankTag(nm)}<span class="tag h" data-tip="When you can get it">${esc(when)}</span>${esc(j)}</p></div><p style="font-size:14px">${esc(does)}</p><p class="meta">How to get: ${get()}</p></article>`).join('')}</div>
  <p class="cnt">Sources, read 13 December 2026: BG Wiki <a href="https://www.bg-wiki.com/ffxi/BGWiki:Trusts">Trust list</a>, <a href="https://www.bg-wiki.com/ffxi/Trust:_Bastok">Trust: Bastok</a>, <a href="https://www.bg-wiki.com/ffxi/Trust:_San_d%27Oria">Trust: San d'Oria</a>, <a href="https://www.bg-wiki.com/ffxi/Trust:_Windurst">Trust: Windurst</a>, <a href="https://www.bg-wiki.com/ffxi/Records_of_Eminence">Records of Eminence</a>, <a href="https://www.bg-wiki.com/ffxi/Repeat_Login_Campaign">Repeat Login Campaign</a> and each cipher's page. The wiki doesn't say whether trial accounts earn login points; its <a href="https://www.bg-wiki.com/ffxi/Free_Trial">Free Trial</a> page says trial players can take part in events and quests.</p>`;
}

/* faster fights */
// EXP rings on BG Wiki (13 December 2026): [name, bonus, cap, uses, reuse, how to get]
// [key, item id or name, bonus, cap, uses, reuse, how to get]
// the Adventurer Gratitude Campaign gives the Jubilee Ring until 31 January 2027, 6:59 am PST
const JUBILEE_END = Date.UTC(2027, 0, 31, 14, 59);
const RINGS = [
  ['jubilee', 27593, '+50%, stacks', 'No limit', 'Never used up', 'None: always on while worn', () => `Log in once between 21 December 2026 and 31 January 2027 (Adventurer Gratitude Campaign): it arrives in your items by itself. The wiki doesn't say whether trial accounts get it. Also doubles combat and magic skill gains`],
  ['echad', 27556, '+150%', '30,000', 'No limit', '2 hours', () => `Tenth tutorial quest: unlock a support job (level 18), then talk to Gulldago in Bastok Markets (D-11)`],
  ['caliber', 26164, '+150%', '30,000', '3, never recharged', '15 minutes', () => `500 points in December's login campaign, at the Greeter Moogle in Port Bastok (J-13)`],
  ['empress', 15762, '+50%', '15,000', '7; recharge for 100 Conquest Points each', '15 minutes', () => `Free with the fifth tutorial quest's voucher, or 1,000 Conquest Points. That quest has you click an auction house counter, which the trial may not allow: if it fails, buy the band. From Rabid Wolf, I.M. in Bastok Markets (E-11), Flying Axe, I.M. in Port Bastok (L-7) or Crying Wind, I.M. in Bastok Mines (H-10)`],
  ['chariot', 'Chariot Band', '+75%', '10,000', '7; recharge for 100 Conquest Points each', '15 minutes', () => 'The voucher instead, or 500 Conquest Points, from the same three'],
  ['emperor', 'Emperor Band', '+50%', '30,000', '3; recharge for 200 Conquest Points each', '15 minutes', () => 'The voucher instead, or 2,000 Conquest Points']];
const ringName = (x, chip) => typeof x === 'number' ? (chip ? itemChip(x) : I(x)) : esc(x);
const hasRing = k => ME.rings.includes(k);
const ringBox = (k, label) => `<label class="tg"><input type="checkbox" data-ring="${k}"${hasRing(k) ? ' checked' : ''}>${label}</label>`;
// what the rings you own mean for you, in a sentence
function ringAdvice() {
  if (!ME.rings.length) return 'Tick the rings you have, here or in My character, and this line says what to get next.';
  const have = RINGS.filter(r => hasRing(r[0])).map(r => ringName(r[1])).join(', '), next = [];
  if (!hasRing('jubilee') && Date.now() < JUBILEE_END) next.push(`${I(27593)} by logging in before 31 January 2027`);
  if (!hasRing('echad')) next.push(`${I(27556)} from Gulldago's tenth tutorial quest, once you have a support job`);
  if (!['empress', 'chariot', 'emperor'].some(hasRing)) next.push(`a band from Rabid Wolf, I.M. (Bastok Markets E-11): ${I(15762)} is the tutorial's pick`);
  if (!hasRing('caliber')) next.push(`${I(26164)} for 500 login points, until 11 January 2027`);
  return `You have ${have}.${next.length ? ` Still to get: ${next.join('; ')}.` : ' That is every ring the trial can get.'}`;
}
// the tips box for your own job
function jobTricks() {
  if (gJob === 5) return `<div><h3>${JB('Thief')} tricks</h3><ul><li>${AC('Sneak Attack')} from behind the monster, then a weapon skill: a sure critical hit</li><li>${AC('Trick Attack')} while standing behind ${SP('Valaineral')} puts the monster's anger on him</li><li>Dagger weapon skills as you level: ${AC('Wasp Sting')}, ${AC('Viper Bite')}, ${AC('Cyclone')}, ${AC('Dancing Edge')}, ${AC('Evisceration')}</li><li>${AC('Flee')} runs you away if a pull goes wrong</li></ul></div>`;
  const tips = gJob === 4 ? [`Keep ${SP('Dia')} and ${SP('Slow')} on the monster: it dies faster and hits less often`, `From 24 ${SP('Enfire')} adds damage to each of your hits`, `${SP('Haste')} yourself from 48`, `Cure between your own attacks, and let ${SP('Valaineral')} hold the monster`] : JOBINFO[gJob].notes();
  return `<div><h3>${JB(JOBS[gJob])} tricks</h3><ul>${tips.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
}
function drawFast() {
  $('fastPane').innerHTML = `<h2>How to kill faster and level sooner</h2>
  <p class="sub">EXP per hour comes from three things: killing each monster quickly, not waiting between monsters, and bonuses on every kill.</p>
  <div class="tips">
    <div><h3>Pick the right monster</h3><ul><li>Check a monster before you pull: aim for Even Match or one step above</li><li>Kill them one after another for chain bonus EXP. Move on when your camp's monsters start checking as Easy Prey</li><li>Pull to the Trusts, not into other monsters: most dungeon monsters link</li><li>With ${lang === 'ja' ? 'フェイス' : 'Trusts'} you can fight 3 to 5 levels below a regime's listed range</li></ul></div>
    <div><h3>Skillchains with your ${TRUST()}</h3><ul><li>At 1,000 TP use a weapon skill. Two weapon skills close together make a skillchain: extra damage</li><li>${SP('Tenzen')} waits for your weapon skill and closes it; ${SP('Ayame')} opens one for you to close</li><li>${SP('Adelheid')} adds a magic burst on top of the skillchain</li></ul></div>
    ${jobTricks()}
    <div><h3>Keep your weapon current</h3><ul><li>A new weapon every 5–10 levels matters more than armour. See the ${TL('gear')} tab</li><li>Weapon skill goes up as you hit. If it falls behind, Isakoth sells skill books for 200 ${SPK()} each, such as ${itemChip(6148)}</li></ul></div>
    <div><h3>Less waiting</h3><ul><li>${SP('Joachim')}'s songs and ${SP('Mihli Aliapoh')}'s cures mean less resting</li><li>Rest with <code>/heal</code> while the Trusts recover</li><li>Travel by Home Point and Survival Guide, and use ${itemChip(28540)} to return to your Home Point</li><li>A chocobo licence from Jeuno at level 20 speeds up long walks. Its quest needs 4 Gausebit Grass, which Crane Flies in ${Z('Meriphataud Mountains')} drop while you level there at 16–20</li><li>The Field Manual and Grounds of Valor books sell Sneak and Invisible for tabs, which you earn from regimes</li>${gJob === 5 ? `<li>${JB('Thief')}'s ${AC('Flee')} speeds up long walks between quest steps</li>` : ''}</ul></div>
    <div><h3>Bonus on every kill</h3><ul><li>An EXP ring's bonus, one at a time, plus the ${I(27593)}: see below</li><li>Keep a training regime active everywhere you fight</li><li>Keep Signet on: it also gives crystals for crafting</li><li>Turn on ${ROE()} objectives for your area, and "Gain Experience Points" for 1,500 bonus EXP every 5,000</li></ul></div>
  </div>
  <h3 style="margin-top:20px">EXP rings: one ring bonus at a time, and the Jubilee Ring on top</h3>
  <p class="sub">Using an EXP ring puts a bonus on you that adds to every kill, until it has paid its maximum or 12 hours have passed. You can have only one ring bonus at a time. Using a second ring replaces the first, and whatever the first had left is lost. So take turns: start the next ring only when the last one's bonus has run out.</p>
  <p class="sub" style="margin-top:10px">The ${I(27593)} is different: you don't use it. It adds +50% for as long as you wear it, and it stacks with the bonus from another ring.</p>
  <p class="sub" style="margin-top:10px"><b>${ringAdvice()}</b></p>
  <div class="tbl"><table class="stack"><thead><tr><th>Have</th><th>Ring</th><th>Bonus</th><th>Most per use</th><th>Uses</th><th>Wait between uses</th><th>How to get it on the trial</th></tr></thead><tbody>
    ${RINGS.map(([k, nm, b, cap, uses, wait, get]) => `<tr><td data-l="Have">${ringBox(k, '<span class="sr">Have</span>')}</td><td data-l="Ring"><b>${ringName(nm, true)}</b></td><td data-l="Bonus">${b}</td><td data-l="Most">${/\d/.test(cap) ? `${cap} EXP` : cap}</td><td data-l="Uses">${uses}</td><td data-l="Wait">${wait}</td><td data-l="How">${get()}</td></tr>`).join('')}</tbody></table></div>
  <p class="cnt">You can own only one of the three bands. The tutorial recommends ${I(15762)}: it pays the most bonus EXP in total. Not on the trial: the Allied Ring (a Wings of the Goddess campaign), the Anniversary Ring (old events), Kupofried's Ring (a seasonal event) and the Resolution Ring (level 73 Alchemy).</p>
  <div class="tips">
    <div><h3>The order to use them</h3><ul><li>Wear the ${I(27593)} all the time: it stacks with every ring below</li><li>${I(27556)} first, every time it is ready: it is free and comes back every 2 hours</li><li>When its bonus has run out and it is still waiting, use the band</li><li>Save the ${I(26164)}'s three uses for 60–75, where 30,000 bonus EXP is a big part of a level</li><li>Before 18, when you have no ${I(27556)} yet, use the band</li></ul></div>
    <div><h3>Know when one has run out</h3><ul><li>The bonus shows as a status icon. When the icon is gone, the next ring is safe to use</li><li>At +150% you reach the 30,000 cap after 20,000 normal EXP; at +50%, after 30,000 normal EXP</li><li>The bonus stays if you take the ring off, change job or die</li></ul></div>
    <div><h3>How to use one</h3><ul><li>Put it on in a ring slot, wait a few seconds, then use it from Items, or type <code>/item "${IP(27556)}" &lt;me&gt;</code></li><li>Then take it off again: the bonus stays. With the ${I(27593)} in one ring slot, swap only the other one</li></ul></div>
    <div><h3>What it adds to</h3><ul><li>EXP from kills, after the chain bonus</li><li>Not ${ROE()} or training regime rewards</li><li>With Signet on, Conquest Points are a tenth of your EXP, bonus included, so a ring also earns the points that recharge your band</li></ul></div>
  </div>`;
}

/* Rhapsodies of Vana'diel (BG Wiki, 13 December 2026) */
function drawRov() {
  const TR = lang === 'ja' ? 'フェイス' : 'Trusts';
  // the missions the trial can do: [mission, level, title, what to do, reward (html) or '']
  const missions = [
    ['1-1', 'Lv 3', "Rhapsodies of Vana'diel", `Enter Bastok at level 3 or higher and a cutscene starts it. Missed it? Talk to a Tales' Beginning NPC: Bastok Mines (I-9), Bastok Markets (I-8) or Port Bastok (D-7).`, ''],
    ['1-2', '', 'Resonance', `Enter ${Z('Selbina')} (through ${Z('Valkurm Dunes')}) or Mhaura. From Bastok, take ${Z('Selbina')}: the next steps follow that choice.`, ''],
    ['1-3', '', 'Emissary from the Seas', `Talk to Naillina in the Mayor's Residence in ${Z('Selbina')} (F-9).`, ''],
    ['1-4', '', 'Set Free', `Get 3 Bee Pollen from Huge Wasps in ${Z('Konschtat Highlands')} or ${Z('La Theine Plateau')}, then trade them to Abelard in ${Z('Selbina')} (G-9). Choose Gilgamesh's introductory letter. At level 18, talk to Isacio in ${Z('Selbina')} (G-10) twice and support jobs are unlocked.`,
      `<b>Gilgamesh's introductory letter</b>Support jobs at level 18, with no ${Q('Elder Memories')}. If you already have a support job, you get a Copper A.M.A.N. Voucher instead, which the trial can't use.`]];
  NOWDATA.rov = missions;
  const items = missions.map(([m, lv]) => ({done: isDone('rov:' + m), need: lv ? level >= +lv.match(/\d+/)[0] : true}));
  const states = Logic.stepStates(items, true);
  // every reward in chapter 1: [mission, reward, what it does, 1 = the trial gets it]
  const rewards = [
    ['1-1', 'Access to Escha - Zi\'Tah and Escha - Ru\'Aun', 'Opens two areas added long after the original game', 0, 'No use on the trial'],
    ['1-4', "Gilgamesh's introductory letter", `Unlocks support jobs at level 18, with no ${Q('Elder Memories')}`, 1, 'Yes'],
    ['1-5', 'Reisenjima Sanctorium orb', 'A key item for a later chapter', 0, 'No: needs Norg'],
    ['1-6', 'Rhapsody in White', `+30% EXP, four ${TR} at once, skills rise twice as fast, Home Points cost 80% less gil`, 0, 'No: needs Norg'],
    ['1-7', `Ciphers for ${SP('Halver')} and ${SP('Semih Lafihna')}`, `Two ${TR}`, 0, 'No: get them in Bastok Mission 2-3'],
    ['1-11', `Rhapsody in Umber and the cipher for Lion II`, `Another +30% EXP, and ${TR} in Maat's fights`, 0, 'No: needs Norg and Escha']];
  $('rovPane').innerHTML = `<h2>Rhapsodies of Vana'diel on the trial: four missions and a free support job</h2>
  <p class="sub">Rhapsodies of Vana'diel is a free mission line that starts by itself at level 3. On the trial it stops at mission 1-4: mission 1-5 takes a boat to Norg, a Rise of the Zilart town that trial accounts can't enter. The reward that matters is 1-4's: support jobs without ${Q('Elder Memories')}.</p>
  <h3 style="margin-top:16px">Rewards in chapter 1</h3>
  <div class="tbl"><table class="stack"><thead><tr><th>Mission</th><th>Reward</th><th>What it does</th><th>On the trial</th></tr></thead><tbody>
    ${rewards.map(([m, r, what, ok, note]) => `<tr${ok ? ' class="ok"' : ''}><td data-l="Mission"><b>${m}</b></td><td data-l="Reward">${r}</td><td data-l="What it does">${what}</td><td data-l="Trial"><span class="tag${ok ? ' g' : ''}">${esc(note)}</span></td></tr>`).join('')}</tbody></table></div>
  <p class="cnt">Missions 1-2, 1-3, 1-8, 1-9 and 1-10 give no reward of their own.</p>
  <h3 style="margin-top:16px">The four missions the trial can do</h3>
  <ol class="rov">${missions.map(([m, lv, title, what, reward], k) => { const st = states[k];
    return `<li class="${st}"><input type="checkbox" class="ck" data-step="rov:${m}"${items[k].done ? ' checked' : ''} aria-label="Done: mission ${m}" data-tip="Tick when you have finished mission ${m}">
      <div class="num">${m}${lv ? `<small>${lv}</small>` : ''}</div>
      <div><h3>${esc(title)}${st === 'done' ? ' <span class="tag g" data-tip="You have done this mission">Done</span>' : st === 'now' ? ' <span class="tag h" data-tip="Your next mission">Now</span>' : ''}</h3><p>${what}</p></div>
      <div class="rw${reward ? '' : ' none'}">${reward ? `<span class="tag g">Reward</span>${reward}` : 'No reward'}</div></li>` }).join('')}
    <li class="stop"><span></span><div class="num">1-5</div><div><h3>The Beginning: the trial stops here</h3><p>Pacomart in ${Z('Selbina')} (H-10) would take you by boat to Norg. Trial accounts can't enter Norg, so this mission and everything after it is out of reach.</p></div><div class="rw none">Out of reach</div></li></ol>
  <div class="tips">
    <div><h3>When to do them</h3><ul><li>1-1 starts by itself the first time you enter Bastok at level 3</li><li>Do 1-2 to 1-4 on your first trip to ${Z('Selbina')}, before level 18, so the letter gives you the support job</li><li>Huge Wasps for the Bee Pollen are near the Crag of Dem in ${Z('Konschtat Highlands')}</li></ul></div>
    <div><h3>Because the trial stops at 1-4</h3><ul><li>No Rhapsody in White: you call three ${TR}, not four</li><li>${SP('Halver')} and ${SP('Semih Lafihna')} come only from Bastok Mission 2-3: don't miss them (see the ${TL('trust')} tab)</li><li>Chapter 2 needs Chains of Promathia missions too</li></ul></div>
  </div>
  <p class="cnt">Sources: BG Wiki <a href="https://www.bg-wiki.com/ffxi/Rhapsodies_of_Vana%27diel">Rhapsodies of Vana'diel</a> and its mission and key item pages, read 13 December 2026. That trial accounts can't enter Norg was checked in the game in December 2026.</p>`;
}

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
  const typeOf = d => d.sk ? L2(SKILLS[d.sk]) : esc((SLOTS.find(s => s[0] !== 'wpn' && d.slot & s[3]) || ['', 'Other', 'その他'])[lang === 'ja' ? 2 : 1]);
  const rows = D.sparks.filter(([id]) => { const d = D.items[id]; return d && d.lv >= lo && d.lv <= hi && d.jobs & bit })
    .sort((a, b) => D.items[b[0]].lv - D.items[a[0]].lv || a[1] - b[1]);
  const ratio = D.sparks.filter(([id, c]) => sellOf(id)).map(([id, c]) => sellOf(id) / c);
  const avg = ratio.reduce((t, r) => t + r, 0) / ratio.length;
  $('sparksGear').innerHTML = `<h3 style="margin-top:20px">Gear from ${ROE()}: earn ${SPK()}, buy at Isakoth, sell it on</h3>
  <p class="sub">${ROE()} objectives pay ${SPK()}. Isakoth in Bastok Markets (E-11) trades them for ${n(D.sparks.length)} pieces of gear, from 50 ${SPK()} for level 1 pieces. When you outgrow a piece, a shop pays about ${Math.round(avg)} gil for each ${lang === 'ja' ? SPK() : 'Spark'} it cost.</p>
  <ol class="steps">
    <li><h3>1. Start</h3>Talk to Isakoth, then take and finish the objective "First Step Forward" (Tutorial, Basics): 100 ${SPK()} and 300 EXP, and the rest of the list opens.</li>
    <li><h3>2. Earn</h3>Keep objectives active while you level (see the ${TL('roe')} tab). "Gain Experience Points" is the big one: 300 ${SPK()} and 1,500 EXP for every 5,000 EXP. It comes up on Sundays, Mondays and Wednesdays for 4 hours each time.</li>
    <li><h3>3. Buy</h3>Talk to Isakoth and choose the menu for your level: Lv.1–9, 10–19, 20–29, 30–39, 40–50, 51–70 or 71–98. You can spend up to 100,000 ${SPK()} a week; the limit resets on Sunday at 3 pm UK time.</li>
    <li><h3>4. Wear it</h3>From its level, if your job is listed on it. The table below lists only what your job can wear.</li>
    <li><h3>5. Sell it</h3>Sell what you outgrow to any shop. The trial lets you hold only 100,000 gil, so spend gil before you sell more.</li>
  </ol>
  <h3 style="margin-top:16px">${SPK()} gear for ${JB(JOBS[gearJob()])}, levels ${lo} to ${hi}</h3>
  <div class="tbl"><table class="stack"><thead><tr><th>Item</th><th>Lv</th><th>Type</th><th>${SPK()}</th><th>A shop pays</th></tr></thead><tbody>
    ${rows.slice(0, 60).map(([id, c]) => { const d = D.items[id]; return `<tr><td data-l="Item">${itemChip(id)}${d.lv > level ? ' <span class="tag h">soon</span>' : ''}</td><td data-l="Lv">${d.lv}</td><td data-l="Type">${typeOf(d)}${d.dmg ? ` · DMG ${d.dmg}` : ''}</td><td data-l="${SPK()}">${n(c)}</td><td data-l="Shop">${sellOf(id) ? `${n(sellOf(id))} gil` : "won't buy"}</td></tr>` }).join('') || `<tr><td colspan="5">Nothing for this job between these levels.</td></tr>`}</tbody></table></div>
  <p class="cnt">${rows.length} pieces${rows.length > 60 ? ', first 60 shown' : ''}, highest level first, from ten levels below yours to five above. Job comes from the box above, level from My character. Prices and shop values are from the game's data; hover over an item for its stats.</p>`;
}
function drawGear() {
  $('gJob').innerHTML = JOBS.map((j, i) => `<option value="${i}"${i === gearJob() ? ' selected' : ''}>${JBP(j)}</option>`).join('');
  $('gSlot').innerHTML = SLOTS.map(s => `<option value="${s[0]}"${s[0] === gSlot ? ' selected' : ''}>${esc(lang === 'ja' ? s[2] : s[1])}</option>`).join('');
  [...$('gSrc').options].forEach((o, i) => o.textContent = lang === 'ja' ? ['すべて', 'NPCショップ', 'エミネンス', '合成'][i] : ['Any', 'NPC shop', 'Sparks', 'Crafting'][i]);
  $('gWtL').hidden = gSlot !== 'wpn';
  $('gWt').innerHTML = `<option value="main">${lang === 'ja' ? '得意武器' : 'Main for this job'}</option><option value="all">${lang === 'ja' ? 'すべて' : 'All'}</option>` + Object.entries(SKILLS).map(([k, v]) => `<option value="${k}">${L2P(v)}</option>`).join('');
  $('gWt').value = gWt;
  $('gLv').value = level; $('gLo').textContent = level;
  const mask = SLOTS.find(s => s[0] === gSlot)[3], bit = 1 << gearJob(), rows = [];
  for (const [id, d] of Object.entries(D.items)) {
    if (!d.lv || !(d.jobs & bit) || !(d.slot & mask) || d.lv > level + 5 || d.lv < level - 12 || /^Pet F|broth/i.test(d.en)) continue;
    if (gSlot === 'wpn' && gWt !== 'all' && !(gWt === 'main' ? d.sk && MAINSK[gearJob()].includes(d.sk) : d.sk == gWt)) continue;
    const src = [];
    if (d.buy && SHOPPED.has(+id)) src.push(['shop', 'Shop', `${esc(d.buy[1])}, ${ZN(d.buy[2])} · ${n(d.buy[0])} gil`]);
    if (SPARKS.has(+id)) src.push(['sparks', SPK(), `Isakoth · ${n(SPARKS.get(+id))}${sellOf(id) ? ` · sells for ${n(sellOf(id))} gil` : ''}`]);
    if (CRAFT.has(+id)) { const r = CRAFT.get(+id); src.push(['craft', lang === 'ja' ? '合成' : 'Craft', `${L2(CRAFTS[r.c])} ${r.lv}`]) }
    const use = gSrc === 'all' ? src : src.filter(s => s[0] === gSrc);
    if (use.length) rows.push([d, id, use]);
  }
  rows.sort((a, b) => b[0].lv - a[0].lv || a[0].en.localeCompare(b[0].en));
  $('gearList').innerHTML = rows.slice(0, 90).map(([d, id, src]) => `<div class="gi${d.lv > level ? ' up' : ''}" data-item="${id}" tabindex="0">${icon(id, '')}<b>${I(id)}</b><span class="meta">Lv ${d.lv}${d.sk ? ` · ${L2(SKILLS[d.sk])} · DMG ${d.dmg} · Delay ${d.delay}` : ''}${d.lv > level ? ' <span class="tag h">soon</span>' : ''}</span><span class="src">${src.map(s => `<span class="tag">${s[1]}</span>${s[2]}`).join('<br>')}</span></div>`).join('') || '<p class="sub">Nothing for this job and type near this level. Try another type or source.</p>';
  $('gearCnt').textContent = `${rows.length} items from level ${Math.max(1, level - 12)} to ${Math.min(75, level + 5)}${rows.length > 90 ? ', highest 90 shown' : ''}. Dashed cards are for the next few levels.`;
  drawSparksGear();
  $('equipHow').innerHTML = `
    <div><h3>Change equipment</h3><ul><li>Main menu, ${TE('term:Equipment', 'Equipment')}: pick a slot, then the item</li><li>Or type <code>/equip main "${IP(16465)}"</code>. Slots: main, sub, range, ammo, head, body, hands, legs, feet, neck, waist, ear1, ear2, ring1, ring2, back</li><li>You can wear an item from its level, if your job is listed on it</li></ul></div>
    <div><h3>Swap sets with one key</h3><ul><li>Put several <code>/equip</code> lines in one macro, for example your weapon and armour for fighting</li><li>Keep a second macro for resting gear, so you swap back with one key</li></ul></div>
    <div><h3>Where to buy</h3><ul><li>Bastok's shops carry most gear up to about level 50; Jeuno's shops in ${ZN(244)} and ${ZN(245)} carry more</li><li>Sell old gear to any shop for gil. You can hold up to 100,000</li><li>${SPK()} gear is often the best choice: you earn ${SPK()} from objectives just by playing</li></ul></div>`;
}
$('gJob').addEventListener('change', e => { gView = +e.target.value; all() });
$('gSlot').addEventListener('change', e => { gSlot = e.target.value; drawGear() });
$('gSrc').addEventListener('change', e => { gSrc = e.target.value; drawGear() });
$('gWt').addEventListener('change', e => { gWt = e.target.value; drawGear() });
$('gLv').addEventListener('input', e => set(+e.target.value));

/* crafting */
let cCraft = 'Smith', cLv = 20;
function drawCraft() {
  $('craftIntro').innerHTML = `${TE('term:Synthesis', 'Synthesis')} turns a crystal and materials into an item. On the trial it is a way to make gear you can't buy, not a way to earn gil: you can't sell to other players and you can hold only 100,000 gil.`;
  $('craftHow').innerHTML = `
    <div><h3>How to make something</h3><ul><li>Get the crystal: monsters drop them while you have Signet</li><li>Buy the materials from a guild shop or general shop, or collect them from monsters</li><li>Main menu, ${TE('term:Synthesis', 'Synthesis')}: choose the crystal, add the materials, then start</li></ul></div>
    <div><h3>Raising your skill</h3><ul><li>You gain skill from recipes at or a little above your skill. Recipes far below your skill give nothing</li><li>Harder recipes can fail and lose some materials</li><li>Every 10 skill levels you stop until you pass the guild's rank test: ask that guild's master</li></ul></div>
    <div><h3>Which craft for which job</h3><ul><li>${L2(CRAFTS.Smith)}: swords, daggers, axes and metal armour</li><li>${L2(CRAFTS.Leather)}: light armour for ${JB('Thief')} and ${JB('Monk')}</li><li>${L2(CRAFTS.Cloth)}: robes for mages</li><li>${L2(CRAFTS.Wood)}: bows, staves and shields</li></ul></div>`;
  $('guildRows').innerHTML = D.guilds.map(g => `<tr><td>${L2(CRAFTS[g.craft])}</td><td>${esc(g.npc)}</td><td>${ZN(g.z)}</td></tr>`).join('');
  $('cCraft').innerHTML = Object.entries(CRAFTS).filter(([k]) => D.recipes.some(r => r.c === k)).map(([k, v]) => `<option value="${k}"${k === cCraft ? ' selected' : ''}>${L2P(v)}</option>`).join('');
  $('cJob').innerHTML = $('gJob').innerHTML; $('cJob').value = gearJob();
  $('cLv').value = cLv; $('cLo').textContent = cLv;
  const bit = 1 << gearJob(), list = D.recipes.filter(r => r.c === cCraft && r.lv <= cLv && D.items[r.r].jobs & bit).sort((a, b) => b.lv - a.lv);
  $('recList').innerHTML = list.slice(0, 60).map(r => { const d = D.items[r.r];
    return `<div class="rec"><div class="ch" data-item="${r.r}" tabindex="0">${icon(r.r, '')}<div><b>${I(r.r)}${r.q > 1 ? ' ×' + r.q : ''}</b><div class="meta">${L2(CRAFTS[r.c])} ${r.lv}${Object.entries(r.sub).map(([k, v]) => `, ${L2(CRAFTS[k])} ${v}`).join('')} · wear at Lv ${d.lv}</div></div></div>
    <div class="ing"><span data-item="${r.x}" tabindex="0">${icon(r.x)}${I(r.x)}</span>${r.in.map(([i, c]) => { const b = D.items[i]?.buy; return `<span data-item="${i}" tabindex="0">${icon(i)}${I(i)}${c > 1 ? ' ×' + c : ''} <small>${b ? `${esc(b[1])}, ${n(b[0])} gil` : 'not sold'}</small></span>` }).join('')}</div></div>` }).join('') || '<p class="sub">No recipes for this job at this skill. Raise the skill or pick another craft.</p>';
  $('recCnt').textContent = `${list.length} recipes${list.length > 60 ? ', highest 60 shown' : ''}. "Not sold" means it comes from monsters, gathering or another recipe.`;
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
  s += `<text x="${P.l + 48 * bw - 14}" y="14" text-anchor="end">Cap quests at</text>`;
  for (const l of [1, 10, 20, 30, 40, 50, 60, 70]) s += `<text x="${P.l + (l - .5) * bw}" y="${H - 5}" text-anchor="middle">${l}</text>`;
  svg.innerHTML = s;
};
const bandsExp = [[1,50],[50,55],[55,60],[60,65],[65,70],[70,75]].map(([a, b]) => [a, b, cum[b - 1] - cum[a - 1]]);
function drawLevel() {
  $('lv').value = level; $('lo').textContent = level;
  const camps = [...new Set([...REG.filter(r => level >= r.lo && level <= r.hi).map(r => r.z), ...EXTRA.filter(e => level >= e[1] && level <= e[2]).map(e => e[0])])];
  $('nCamp').innerHTML = level == 75 ? 'Done. You are at the trial cap' : `${camps.slice(0, 3).map(Z).join(', ')}${camps.length > 3 ? `, and ${camps.length - 3} more` : ''}<br><button type="button" id="seeCamps">See every choice</button>`;
  const i = level <= 50 ? 0 : level <= 55 ? 1 : level <= 60 ? 2 : level <= 65 ? 3 : level <= 70 ? 4 : -1, q = quests()[i];
  $('nQuest').innerHTML = !q ? 'None left' : level < q[2] ? `${Q(q[3])}, at level ${q[2]}${level >= 18 ? '. Keep doing Bastok missions' : ''}` : `${Q(q[3])}. You can do it now`;
  $('nExp').textContent = `${n(total - cum[level - 1])} (${Math.round(cum[level - 1] / total * 100)}% done)`;
  $('bars').innerHTML = bandsExp.map(([a, b, v]) => `<li class="${level >= a && level < b ? 'on' : ''}"><span>${a}–${b}</span><span class="t"><i style="width:calc((100% - 76px)*${v / 235550})"></i>${n(v)}</span></li>`).join('');
  draw();
}
function set(l) { level = l; store('ffxi-trial:level:v1', l); band = bandOf(level); all() }
$('lv').addEventListener('input', e => set(+e.target.value));
$('nCamp').addEventListener('click', e => { if (e.target.id === 'seeCamps') show('camps') });
const at = e => Math.min(74, Math.max(1, Math.floor((e.clientX - svg.getBoundingClientRect().left - P.l) / geo.bw) + 1));
const tip = $('tip');
svg.addEventListener('pointermove', e => { const L = at(e); tip.innerHTML = `<b>${n(need[L - 1])} EXP</b>Level ${L} to ${L + 1}`; tip.style.display = 'block';
  const w = tip.offsetWidth; tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, e.clientX - w / 2)) + 'px'; tip.style.top = e.clientY - 66 + 'px' });
svg.addEventListener('pointerleave', () => tip.style.display = 'none');
svg.addEventListener('click', e => set(at(e)));
const ro = new ResizeObserver(draw); ro.observe(svg);

/* item hover box: the game's own description of an item, in both languages */
const DESC = window.DESC || {};
const JOBAB = ['WAR', 'MNK', 'WHM', 'BLM', 'RDM', 'THF', 'PLD', 'DRK', 'BST', 'BRD', 'RNG', 'SAM', 'NIN', 'DRG', 'SMN', 'BLU', 'COR', 'PUP', 'DNC', 'SCH', 'GEO', 'RUN'];
function itemTip(id) {
  const d = D.items[id]; if (!d) return '';
  const [de, dj, fl] = DESC[id] || ['', '', 0];
  const main = lang === 'ja' && d.ja ? d.ja : d.en, other = lang === 'ja' ? d.en : d.ja;
  const [d1, d2] = lang === 'ja' ? [dj, de] : [de, dj];
  const jobs = d.jobs ? (d.jobs === 4194303 ? 'All jobs' : JOBAB.filter((_, k) => d.jobs & (1 << k)).join(' ')) : '';
  const src = [];
  if (d.buy && SHOPPED.has(+id)) src.push(`Shop: ${esc(d.buy[1])}, ${ZN(d.buy[2])} · ${n(d.buy[0])} gil`);
  if (SPARKS.has(+id)) src.push(`Isakoth, Bastok Markets (E-11) · ${n(SPARKS.get(+id))} ${SPK()}`);
  if (DESC[id]) src.push(DESC[id][3] ? `A shop pays ${n(DESC[id][3])} gil for it` : "Shops won't buy it");
  const meta = `${fl & 1 ? '<span class="tag">Rare</span>' : ''}${fl & 2 ? '<span class="tag">Ex</span>' : ''}${d.lv ? `Lv ${d.lv}${jobs ? ' · ' + jobs : ''}` : ''}`;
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
    ['Conquest Points', 'CP', '個人戦績', 0, 'Points earned with Signet on. Spend them on EXP bands at your nation\'s overseers.', 'シグネット中にたまるポイント。経験値の指輪と交換できる。', 'fast'],
    ['Login points', '', 'ログインポイント', 0, 'Points for logging in each day during the monthly login campaign (継続ログインキャンペーン).', '毎月のログインキャンペーン中、ログインするとたまるポイント。', 'login'],
    ['Rank', '', 'ランク', 0, 'Your standing in your nation, raised by missions. Rank 3 and 6 unlock Trusts.', '国での地位。ミッションで上がる。ランク3と6でフェイスが増える。', 'caps'],
    ['Mission', '', 'ミッション', 0, "Your nation's story line. Finishing missions raises your rank.", '国のストーリー。クリアするとランクが上がる。', 'trust'],
    ['Quest', '', 'クエスト', 0, 'A task from a townsperson. Some unlock jobs, Trusts or the level cap.', '町の人からの依頼。ジョブ、フェイス、レベル上限が解放されるものも。', '']]],
  ['Getting around', [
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
  const hit = t => !q || [t[0], t[1], t[2], t[4], t[5]].some(x => x.toLowerCase().includes(q));
  const groups = TERMS.map(([g, rows]) => [g, rows.filter(hit)]).filter(([, rows]) => rows.length);
  $('termsPane').innerHTML = `<h2>Glossary: the words of the game in English and Japanese</h2>
  <p class="sub">Each term as the English game shows it, the Japanese game's word for it, and what it means in both languages. Use it to read the Japanese client or Japanese guides.</p>
  <input class="find" id="termFind" type="search" placeholder="Search in English or Japanese" aria-label="Search the glossary" value="${esc(termQ)}">
  ${groups.map(([g, rows]) => `<h3 style="margin-top:16px">${esc(g)}</h3>
  <div class="tbl"><table class="stack gl"><thead><tr><th>English</th><th>日本語</th><th>Meaning</th><th>意味</th></tr></thead><tbody>
    ${rows.map(([en, ab, ja, wiki, m, mj, k]) => `<tr><td data-l="English"><b>${esc(en)}</b>${ab ? ` <span class="ab">${esc(ab)}</span>` : ''}</td><td data-l="日本語"><span class="jt">${esc(ja)}</span>${wiki ? '<small> *</small>' : ''}</td><td data-l="Meaning">${esc(m)}${k ? ` See the ${TL(k)} tab.` : ''}</td><td data-l="意味">${esc(mj)}</td></tr>`).join('')}</tbody></table></div>`).join('') || '<p class="sub" style="margin-top:12px">No term matches.</p>'}
  <p class="cnt">Japanese terms come from the game client's own menus and item texts. Those marked * come from the Japanese fan wiki <a href="https://wiki.ffo.jp/">FF11用語辞典</a>, because the client's menus don't use them. Names of people stay in English, as in the rest of this guide.</p>`;
}
$('termsPane').addEventListener('input', e => { if (e.target.id !== 'termFind') return; termQ = e.target.value; const at = e.target.selectionStart; drawTerms(); const f = $('termFind'); f.focus(); f.setSelectionRange(at, at) });

/* the Now tab: what to do next, from My character */
// Gain Experience Points: Sunday 03:00, Monday 19:00 and Wednesday 11:00 Pacific (UTC-8), 4 hours each (BG Wiki)
const GAINEXP = [[0, 11, 4], [2, 3, 4], [3, 19, 4]], SPARKS_RESET = [[0, 15, 0]];
const LOGIN_EARN_END = Date.UTC(2027, 0, 4, 14, 0), LOGIN_SWAP_END = Date.UTC(2027, 0, 11, 14, 59);
const when = ms => new Date(ms).toLocaleString(lang === 'ja' ? 'ja-JP' : 'en-GB', {weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
// the best three you own for your job: the job's team if you have it, else the strongest you own per role
function teamNow() {
  const rec = TEAMS[gJob];
  for (const t of [rec[1], rec[0]]) if (hasAll(t)) return t;
  const owned = role => STRENGTH.find(x => x[0] === role)[1].map(x => x[0]).filter(hasT);
  const dmg = [...new Set(['Shantotto II', 'Tenzen', 'Semih Lafihna', ...owned('Melee'), ...owned('Magic damage'), ...owned('Ranged')])].filter(hasT);
  const team = [];
  if (gJob !== 6 && owned('Tank')[0]) team.push(owned('Tank')[0]);          // Paladins tank themselves
  if (gJob !== 2 && gJob !== 4 && owned('Healer')[0]) team.push(owned('Healer')[0]);   // White and Red Mages heal
  for (const t of [...dmg, ...owned('Tank'), ...owned('Healer'), ...owned('Support')]) if (team.length < 3 && !team.includes(t)) team.push(t);
  return team;
}
function drawNow() {
  if (!NOWDATA.tut || !NOWDATA.order || !NOWDATA.rov) return;
  const now = Date.now(), acts = [], go = k => `<a href="#${k}" data-tab="${k}" class="go">Open ${TL(k).replace(/<[^>]+>/g, '')} →</a>`;
  const add = (pri, title, body, tabKey, step) => acts.push({pri, title, body, tabKey, step});
  const subOn = ME.sub >= 0 || isDone('set:sub');
  const cap = quests().find(([a, b, s]) => level >= s && level <= a);
  if (cap) add(1, `Level cap quest: ${Q(cap[3])}`, level >= cap[0] ? `You are at the cap of ${cap[0]}: you gain no more levels until it is done.` : `You can do it now, before you reach ${cap[0]}.`, 'caps');
  if (level < 5) add(2, 'Reach level 5', 'Trusts and most tutorial quests start at level 5. Fight just outside Bastok.', 'camps');
  const tk = NOWDATA.tut.findIndex((x, k) => !isDone(`tut:${k + 1}`));
  if (tk >= 0 && NOWDATA.tut[tk][2] !== false) add(3, `Tutorial quest ${tk + 1}: ${NOWDATA.tut[tk][0]}`, NOWDATA.tut[tk][1], 'plan', `tut:${tk + 1}`);
  if (level >= 18 && !subOn) add(4, 'Unlock your support job', `Do ${Q('Elder Memories')} with Isacio in ${Z('Selbina')} (G-10), or use Gilgamesh's letter from Rhapsodies mission 1-4. Then set it in My character.`, 'plan', 'set:sub');
  if (subOn && !hasRing('echad')) add(4.2, `Collect ${I(27556)}`, `Your support job finishes Gulldago's tenth tutorial quest: talk to him in Bastok Markets (D-11).`, 'fast', 'tut:10');
  const rk = NOWDATA.rov.findIndex(([m]) => !isDone('rov:' + m));
  if (rk >= 0 && level >= 3) { const [m, , title, what] = NOWDATA.rov[rk]; add(subOn ? 9 : 4.5, `Rhapsodies ${m}: ${esc(title)}`, what, 'rov', 'rov:' + m) }
  const om = ORDERMETA();
  NOWDATA.order.forEach(([lv, t], k) => { const [id, ts, need] = om[k];
    if (!hasAll(ts) && need) add(5 + k / 100, `${TRUST()}: ${(t.match(/<b>(.*?)<\/b>/) || ['', lv])[1].replace(/\.$/, '')}`, t.replace(/<b>.*?<\/b>\s*/, ''), 'trust', id) });
  if (level >= 45 && ME.rank < 4) add(6, 'Bastok missions: reach Rank 4', `The level 56 cap quest needs Rank 4 and Mission 4-1 started. You are Rank ${ME.rank}.`, 'caps');
  else if (ME.rank < 3 && level >= 20) add(8.5, 'Bastok missions', `Rank 3 unlocks ${SP('Ayame')}, ${SP('Curilla')} and ${SP('Nanaa Mihgo')}. You are Rank ${ME.rank}.`, 'trust');
  if (now < LOGIN_SWAP_END && !hasT('Shantotto II')) add(7, `Login points: ${SP('Shantotto II')}`, `150 points at the Greeter Moogle in Port Bastok (J-13). ${Logic.daysLeft(now, LOGIN_SWAP_END)} days left to exchange.`, 'login');
  if (now < JUBILEE_END && !hasRing('jubilee')) add(7.5, `Log in for the ${I(27593)}`, `It arrives by itself: +50% EXP while you wear it, until 31 January. Then tick it in My character.`, 'fast');
  if (level >= 6 && !['empress', 'chariot', 'emperor'].some(hasRing)) add(9.5, 'Get an EXP band', `${I(15762)} for 1,000 Conquest Points from Rabid Wolf, I.M. (Bastok Markets E-11), or free with the fifth tutorial quest's voucher.`, 'fast');
  acts.sort((a, b) => a.pri - b.pri);
  const todo = acts.slice(0, 6).map(a => `<li>${a.step ? `<input type="checkbox" class="ck" data-step="${a.step}" aria-label="Done" data-tip="Tick when you have done it">` : '<span></span>'}<div><h3>${a.title}</h3><p>${a.body}</p>${go(a.tabKey)}</div></li>`).join('');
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
  $('nowPane').innerHTML = `<div class="nowhead">${pic('job', JOBS[gJob], '')}<div><h2>What to do now: ${JB(JOBS[gJob])} ${level}${ME.sub >= 0 ? ` / ${JB(JOBS[ME.sub])} ${ME.subLv}` : ''}, Rank ${ME.rank}</h2>
  <p class="sub">Worked out from My character (the bar above). Tick a step when you finish it and the next one moves up.</p></div></div>
  <div class="dash"><div>
    <h3>Do next</h3>
    ${todo ? `<ol class="todo">${todo}</ol>` : `<p class="sub">Nothing urgent. Keep levelling: see where below.</p>`}
    ${later ? `<h3 style="margin-top:12px">After that</h3><ul class="meta" style="padding-left:18px;margin-top:4px">${later}</ul>` : ''}
    <h3 style="margin-top:14px">EXP you have earned</h3>
    <div class="panel" style="margin-top:6px"><div class="meters">
      ${meter(`<b>${JB(JOBS[gJob])}</b>`, cum[level - 1], total, `${n(cum[level - 1])} of ${n(total)} · ${pct(cum[level - 1], total)}`)}
      ${meter('<b>All jobs</b>', xp.total, xp.max, `${n(xp.total)} of ${n(xp.max)} · ${pct(xp.total, xp.max)}`)}
    </div>
    <div class="meters" style="margin-top:8px">${xp.rows.filter(r => r.level > 0).sort((a, b) => b.exp - a.exp).map(r => meter(`${JB(JOBS[r.job])} ${r.level}`, r.exp, xp.top, `${n(r.exp)} · ${pct(r.exp, xp.top)}`)).join('')}</div>
    <p class="meta" style="margin-top:6px">EXP to reach each job's level, out of ${n(xp.top)} for level 75. Set every job's level in My character.</p></div>
  </div><div>
    <div class="panel"><h3>Call these three</h3>${team.length ? `<div class="team">${team.map(t => `<figure>${pic('trust', t, 'av xl')}<figcaption>${SP(t)}</figcaption></figure>`).join('')}</div>` : `<p>No ${lang === 'ja' ? 'フェイス' : 'Trusts'} yet</p>`}${team.length && team.length < 3 ? '<p class="meta">Get more from the Trust tab</p>' : ''}
      ${team.join() !== rec.join() ? `<p class="meta" style="margin-top:4px">Best for ${JB(JOBS[gJob])}: ${rec.map(SPH).join(', ')}${ME.trusts.length ? '' : '. Tick the Trusts you have in My character'}</p>` : ''}</div>
    <div class="panel"><h3>Where to level now</h3><p>${level >= 75 ? 'You are at the trial cap.' : camps.slice(0, 4).map(Z).join(', ') + (camps.length > 4 ? `, and ${camps.length - 4} more` : '')}</p>${go('camps')}</div>
    <div class="panel"><h3>Clocks, in your time</h3><ul>
      <li>"Gain Experience Points": ${gx.active ? `<b>on now</b> until ${when(gx.end)}` : `next on ${when(gx.start)}`}, 4 hours: 300 ${SPK()} and 1,500 EXP per 5,000 EXP</li>
      <li>Weekly ${SPK()} limit resets ${when(reset.start)}</li>
      <li>${now < LOGIN_EARN_END ? `Login points: ${Logic.daysLeft(now, LOGIN_EARN_END)} days left to earn, ${Logic.daysLeft(now, LOGIN_SWAP_END)} to exchange` : now < LOGIN_SWAP_END ? `Login points: ${Logic.daysLeft(now, LOGIN_SWAP_END)} days left to exchange` : 'December\'s login campaign has ended'}</li></ul></div>
    <div class="panel"><h3>Progress</h3><div class="meters">
      ${meter('Level', cum[level - 1], total, `${level} of 75`)}
      ${meter(lang === 'ja' ? 'フェイス' : 'Trusts', ME.trusts.length, totalT, `${ME.trusts.length} of ${totalT}`)}
      ${meter('Tutorial', tutDone, 10, `${tutDone} of 10`)}
      ${meter('Cap quests', capsDone, 5, `${capsDone} of 5`)}
      ${meter('Rhapsodies', rovDone, NOWDATA.rov.length, `${rovDone} of ${NOWDATA.rov.length}`)}
      ${meter('EXP rings', ME.rings.length, 4, `${ME.rings.length} of 4`)}
    </div></div>
  </div></div>`;
}

/* tabs and language */
const TABS = [['now', 'Now', '今やること'], ['plan', 'Plan', '攻略'], ['job', 'Job', 'ジョブ'], ['roe', 'Eminence', 'エミネンス'], ['login', 'Login points', 'ログイン'], ['camps', 'Where to level', '狩場'], ['trust', 'Trust', 'フェイス'], ['fast', 'Faster fights', '効率アップ'], ['gear', 'Gear', '装備'], ['craft', 'Crafting', '合成'], ['caps', 'Level caps', '限界突破'], ['rov', 'Rhapsodies', '星唄'], ['terms', 'Glossary', '用語集'], ['rules', 'Trial rules', 'トライアル']];
const KEYS = TABS.map(t => t[0]);
let tab = KEYS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'now';
function drawTabs() {
  $('tabs').innerHTML = TABS.map(([k, en, ja]) => `<button type="button" role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${k === tab}">${esc(lang === 'ja' ? ja : en)}</button>`).join('');
  for (const k of KEYS) $('p-' + k).hidden = k !== tab;
  $('lang').textContent = lang === 'ja' ? 'English' : '日本語';
  $('lang').setAttribute('aria-label', lang === 'ja' ? 'Switch names to English' : 'Switch names to Japanese');
  document.documentElement.lang = lang;
}
function show(k) { tab = k; history.replaceState(null, '', '#' + k); drawTabs(); scrollTo(0, 0); if (k === 'plan') draw() }
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.id.slice(2)) });
$('main').addEventListener('click', e => { const a = e.target.closest('a[data-tab]'); if (a) { e.preventDefault(); show(a.dataset.tab) } });
$('lang').addEventListener('click', () => { lang = lang === 'ja' ? 'en' : 'ja'; store('ffxi-trial:lang:v1', lang); all() });
function all() { const f = document.activeElement && document.activeElement.id; hideTip(); MARKS.clear(); drawTabs(); drawMe(); drawPlan(); drawJob(); drawRoe(); drawLogin(); drawRoute(); drawTrust(); drawFast(); drawRov(); drawTerms(); drawGear(); drawCraft(); drawCamps(); drawLevel() ; drawNow(); if (f && $(f) && document.activeElement !== $(f)) $(f).focus() }
// an old save without job levels: start from the main and support job
if (!ME.jobs.some(Boolean)) { ME.jobs[gJob] = level; if (ME.sub >= 0) ME.jobs[ME.sub] = ME.subLv; saveMe() }
all();
setInterval(() => { if (tab === 'now' && !document.hidden) drawNow() }, 60000);   // keep the clocks current
}
