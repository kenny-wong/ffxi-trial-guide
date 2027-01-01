# FFXI trial guide

## What this is

"Bastok trial to 75": an unofficial, public guide for a Bastok character on the FFXI free trial (retail Square Enix
game, not XIFO), solo with Trusts to level 75. Moved here from `~/projects/xifo/ffxi-trial-guide` on 2026-12-13.

- Live: https://ffxi-trial.pages.dev (Cloudflare Pages project `ffxi-trial`, direct upload; pushing never deploys)
- Repo: `kenny-wong/ffxi-trial-guide`, public, HTTPS
- Dev port: **8892** (`npm run dev`)
- Version: semver in `package.json`, shown on the page as `v<version>` at the foot of the menu (`id="ver"` in
  `public/index.html`), checked by `tests/page.test.js`. Started at 0.1.0.

## Shipping (user, 2026-12-13)

Every change: test, bump the version, commit, deploy, without asking. Push to GitHub only for a minor or major
version (global rule); patches are committed and go up with the next minor/major push.

## Commands

```sh
npm run dev      # wrangler pages dev on 8892
npm test         # node --test "tests/*.test.js"
npm run deploy   # wrangler pages deploy --branch main
```

## Architecture

- Plain HTML/CSS/JS, no build, no runtime dependencies. Classic scripts (not modules) so `public/index.html` also
  works from `file://`, which the user used before it was a site.
- `public/index.html` loads `data.js`, `desc.js`, `regimes.js`, `pics.js`, `sparks.js`, `points.js`, `icons.js`, `storypics.js`, `story.js`, `missions.js`, `zh.js`, `ja.js`, `logic.js`, `app.js` in that order (`tests/fake-page.js` and `tests/page.test.js` list them too). No inline script
  (CSP `script-src 'self'` in `public/_headers`); inline `style=` attributes are allowed (`style-src 'unsafe-inline'`).
  Google Fonts (Barlow; Marcellus and Noto Serif TC / JP for titles) is the only outside resource.
- `logic.js`: DOM-free progress logic (`stepStates`, `levelRow`, `parseMe`), exported as `window.Logic` or by
  `module.exports` for the tests.
- `app.js`: everything else. Name helpers: `I`, `Z`, `ZN`, `Q`, `KI`, `AC`, `JB`, `SP`, `L2`, `TE` return a name as
  HTML through `NM(en, ja)` (Japanese beside, or the Chinese word); the plain ones (`IP`, `JBP`, `L2P`, `SPR`) are for
  game commands (`/item`, `/equip`, `/ma` macros) and `<option>` text. `TL(key)` links to another tab.
- Step lists: `stepList(items, sequential)` renders `<details>` rows marked Done / Now / later; only Now (and notes)
  open by default, or all when "Open every step" is on. `OPEN` remembers rows the user opened or closed by hand.
  Tick boxes call `markStep`, which runs the item's `mark()` (often adding Trusts) or toggles `ME.done`.
- Character state: `ffxi-trial:me:v1` (sub job, sub level, rank, trusts, done step ids, all), plus the older keys
  `ffxi-trial:level:v1`, `ffxi-trial:job:v1`, `ffxi-trial:lang:v1`. All localStorage access goes through `store()`.
- Any change redraws everything with `all()` (cheap enough, keeps focus by element id).

## Look and menu (0.18.0, 2027-01-01)

The user found the old top bar (16 text tabs in two thin rows) too compact and not good looking, and asked for more icons
and pictures. Now: a roomy top bar (name, My character button with the job's picture, languages), the menu beside the page
with an icon per tab in five coloured groups (`GROUPS`), and a picture banner on top of every tab (`drawTabs()`).

- Under 1100px the menu is a panel of icon tiles behind the menu button (`#navBtn`, `menuOpen`, `#side[data-open]`).
- A new tab needs: a row in `TABS`, a place in `GROUPS`, a line in `LINES`, an icon in `icons.js`, a picture in `BANNERS`
  of `tools/fetch_story.py`, and its pane. `tests/story.test.js` checks all of it.
- `icons.js` is a script, not an SVG sprite, because `<use href="file.svg#x">` does not work from `file://`. Draw one with
  `ic('name')`; put one in front of a new main heading.
- Styles of the menu and the story use names of their own (`.sidenav`, `.s-...`): `.side` and `.jt` already belong to the
  step lists and the glossary, and a clash once emptied the Trust steps.

## Story tab (0.18.0, step by step since 0.20.0)

The main story from the first game to The Voracious Resurgence, asked for by the user with character photos and
scenes, and then "more detail" (2027-01-01): each chapter is told in 5 to 11 numbered steps.

- `story.js` (window.STORY): `names` and `chapters`; every text is `[English, Chinese, Japanese]` side by side, not in `zh.js` / `ja.js`.
  `{Name}` is replaced by the name, with its Japanese the first time in a chapter. Japanese names are from the game or
  well known; a name not sure of has `''` and shows in English only (Gumbah, Raebrimm, Gloom Phantom).
- A step is `[picture, title, text]` in `beats`; `end` is `[picture, paragraph, paragraph, ...]`.
- Endings are folded (`<details>`), with one switch for all (`ffxi-trial:endings:v1`). Keep spoilers out of the rest.
- Pictures: `python tools/fetch_story.py` takes them from BG Wiki (one polite queue, kept in `.cache/story/`), cuts out
  figures on a white backdrop, and writes `storypics.js`, `img/story/` and `img/banner/`. Every picture must be used.
- Facts: Final Fantasy Wiki and BG Wiki, read 2027-01-01. Sources for the last story are thin, so that chapter says
  little. The closing note quotes the producer's post of 31 December 2026 (smaller stories planned).

## Missions tab (0.21.0, 2027-01-01)

All 60 missions of San d'Oria, Bastok and Windurst, asked for by the user: a guide, the story and a recommended level
for each. `missions.js` (window.MISSIONS), drawn by `drawMissions()`.

- Every text is `[English, Chinese, Japanese]` with `{Name}` placeholders, as in the story. A name is looked up in
  `STORY.names`, then `MISSIONS.names`, then the areas of `data.js` (`nameOf()`). NPC and monster names stay in Latin
  letters in the steps, because the Japanese client shows them that way too.
- `tests/missions.test.js` checks that the three languages name the same things and the same map positions.
- Levels (`lv`) are for solo play with three Trusts: our own estimate from BG Wiki's advice and the enemies' levels, not
  tested on a trial account. 4-1 must stay below 56, because the 60 to 65 cap quest needs it started.
- The trial stops after 5-2 (Rank 6) in every nation: 6-1 needs Western Altepa Desert or Full Moon Fountain.
- The nation shown is kept in `ffxi-trial:nation:v1`. Rows opened by hand are remembered only while the page is open.
  Only Bastok's rows are marked Done / You are here, since My character holds the Bastok rank. Endings share the Story
  tab's switch.
- Steps shared by the nations (Delkfutt's Tower, the magicites, Fei'Yin, the Shadow Lord) are constants at the top.
- Facts: BG Wiki (steps), FFXIclopedia's scripts and the Final Fantasy Wiki (story), read 2027-01-01. Japanese names
  from the client's tables and the FF11 dictionary wiki.ffo.jp. Keep it in step with the Story tab: the ambassador of
  3-3 is there called kidnapped, the scripts say struck down from behind in the tower.

## How a step is drawn (0.17.0, 2027-01-01)

The user liked the cards made for the San d'Oria / Windurst Trust step and asked for every step to look like them. A step
that sends you somewhere is never a paragraph. Pieces in `app.js`, beside `stepList()`:

- `boxes([[who or what, where, what it gives], ...])`: numbered boxes with arrows; `spot(zone, pos)` writes the place, and
  `MAAT()`, `GULLDAGO()`, `STAR()` (Clarion Star), `ISACIO()`, `MAPITOTO()` are people used often.
- `gets([[picture, name, where], ...])`: things to collect, with the monster or item picture. `tipRow()`: short tips under it.
- `trustCard(name, road)`: the one card for a Trust, on the steps and in the full list. How to get each is `HOW` (boxes), the
  walks are `ROADS`. A step gives `pv`, its one-line text when folded (the Now tab shows the same sentence).
- Job paths ("Lv 1-4 ...") stay as short sentences: they are advice, not places to go.
- In a box use `itemName(id)`, not `itemChip(id)`: the icon breaks the line.

## Three languages (Chinese 0.11.0, Japanese 0.19.0, 2027-01-01)

- `page` = 'en' | 'zh' | 'ja' (`ffxi-trial:page:v1`, or `?lang=en|zh|ja`), three buttons in the top bar. The user asked
  (2027-01-01): three languages, and English fully English, menu too, but with Japanese names for terms on request.
- `jp` = the game's Japanese beside each game name on the English and Chinese pages (`ffxi-trial:lang:v1` 'ja' | 'en'; off
  at first on English, on at first on Chinese). Its button is `#lang` in the top bar and `#lang2` at the end of the menu
  on phones, hidden on the Japanese page. **Never let it change a label of the page itself**: tab names, banners and
  buttons stay in one language (`ui(en, ja)`, not `plain` or `NM`).
- The Japanese page shows the Japanese names alone. NPCs to talk to and monsters stay in Roman letters, as the Japanese
  client shows them.
- **All new page text must be translatable**: ``tx`...` `` for a template, `tw('...')` for a plain string (also for
  strings from data tables, at the place they are shown), `data-t` on a fixed element in `index.html`. Then add the
  Chinese to `public/zh.js` and the Japanese to `public/ja.js` (`text`, keyed by the English with `{0}`, `{1}` for
  values). `npm test` fails on a missing one (`tests/lang.test.js`, `walk-zh.test.js`, `walk-ja.test.js`).
- `zh.js` `names`: only settled Chinese words (jobs, Trust, skills, slots, crafts, monster families). Items, spells,
  zones, quests, NPCs and Trusts stay English (+ Japanese). Never put ability names there.
- `ja.js` `names`: Japanese for names that have none in `data.js` / `app.js` (traits, orbs, guild ranks, timed
  challenges, Rhapsodies missions), shown with `W(en)`. Objective names come from FF11用語辞典. No Japanese was found for
  the mission "Resonance" or the story's Seed Crystal, Raebrimm and Gloom Phantom: they stay English.
- Prices and EXP amounts go through `GIL(v)` and `EXP(t)`.
- Name helpers return HTML: wrap them in `strip()` inside an attribute (`data-l`, `aria-label`, `data-tip`).
- Don't split a translated string on English punctuation or brackets.
- Tutorial texts end `... Reward: x` in English `...獎勵：x` in Chinese and `...報酬：x` in Japanese (the Plan tab splits on any).

## Eminence and Points tabs (0.16.0, 2027-01-01)

- The user wants each currency's earning and exchanging in one place: Isakoth's exchange is the lower half of the
  Eminence tab (`#sparks` still opens it), not a tab of its own.
- **Points** tab: every other currency, written like the Eminence tab (heading, how-it-works cards, what it buys).
  Login points keep their own tab; Points only links to it. Tabs buy effects, not items, and say so.
- `points.js` (window.POINTS: Bastok conquest rows `[rank, points, placement, id]`, guild gear by craft, extra items
  and texts) is made by `python tools/make_points.py` from `xifo-server`'s `scripts/globals/conquest.lua` and the retail
  client. BG Wiki confirmed the costs; guild gear and costs are typed from BG Wiki's craft pages.
- Not confirmed: guild points on a trial account, and Trusts inside seal battlefields. The page says so.

### Isakoth (the lower half of the Eminence tab)

- `sparks.js` (window.SHOP: menu rows `[menu, id, Sparks]`, plus the items and texts `data.js` / `desc.js` lack) is
  made by `python tools/make_sparks.py` from `xifo-server` (`scripts/globals/sparkshop.lua`, item tables) and the
  retail client. BG Wiki confirmed the Spark costs checked; it gives no NPC sell prices.
- Job picks (`BUYS`, `SETS` in app.js) are this guide's own choice; a test checks each job can wear its picks.
- Timed challenges: `timedChallenges()` in logic.js, a fixed weekly table in UTC from BG Wiki. It agrees with
  `GAINEXP` on the Now tab (tested).
- Not confirmed on a trial account: Copper Voucher exchange, buying gear far above your level, which RoE objectives
  the trial gets. Say so on the page rather than state them as fact.
- Shop prices: about 10 gil per Spark only for dearer gear; the 50 / 60 Spark pieces give less, Items and Lv 99 menus
  sell for nothing, Plain Sword and Plain Pick for 1 gil.

## Mounts tab

Facts from BG Wiki, read 2026-12-26; nothing tested on a trial account. Dated items: Starlight Celebration ends
2026-12-31 (`STARLIGHT_END`), login campaign exchange ends 2027-01-11, Silver Mog Pell ends 2027-01-31.

Each mount is a picture card (`MOUNTS()` / `NOMOUNTS()`, `mountCard()`). The mount's own name never carries the ♪
(user: confusing); ♪ stays only on the item's name, and the tab explains it. Say in plain words what a mount or a
game name is (user didn't know what Ixion was). Pictures: `MOUNTS` in `tools/fetch_pics.py`, one BG Wiki file each.

## Data

- `data.js` (window.D) and `regimes.js` were built from the game client and the XIFO server tree in an earlier session;
  that build script was not kept.
- `desc.js` (window.DESC: id -> [English text, Japanese text, Rare 1 | Ex 2, shop sell price in gil, 0 = shops refuse]) was made 2026-12-13 by a scratch script
  using `xifo-world-monitor`'s `world_monitor_items.Items` and `atlas/tools/item_details.py` (`JaItems`,
  `read_item_basic`) on the retail client in `C:\Program Files (x86)\PlayOnline\SquareEnix\FINAL FANTASY XI`.
- `pics.js` + `public/img/trust/`, `job/`, `mount/`: Trust portraits, job artwork and mount pictures from BG Wiki, fetched by
  `python tools/fetch_pics.py` (MediaWiki API, 50 titles a request, one picture at a time with a pause; keeps
  pictures already saved). Shown with `pic(kind, name, cls)` in app.js.
- Japanese words in the Glossary come from the client's d_msg menus (read with `xif-char-editor/xifedit/clientnames.py`
  plus the status table, file ids 55725 / 55605). Words the client menus lack come from wiki.ffo.jp and are marked `*`.

## Decisions

- Publish the game-client item icons, item texts and BG Wiki monster pictures (user chose "publish everything",
  2026-12-13), with an unofficial-fan-site notice in the Trial rules footer and README.
- Trial facts are from BG Wiki; anything the wiki doesn't state for trial accounts is written as unconfirmed
  (login points on trial, the tutorial's auction-house click).
- The trial can't enter Norg (user, checked in game, 2026-12-13), so Rhapsodies stops at mission 1-4: no Rhapsody in
  White (stay at 3 Trusts), and no Halver or Semih Lafihna: Bastok Mission 2-3 gives their ciphers only from Rhapsodies 1-6
  (BG Wiki; the user talked to Halver on the mission and got nothing, 2026-12-31). Don't list them as obtainable.
- Rhapsodies missions are never collapsed (user, 2026-12-13); rewards sit in their own table and beside each mission.
- Don't use underlined links (user preference everywhere).
- Text that speaks to "you" follows the chosen job (`gJob`), never a fixed Thief. Picking a job on Job, Gear or
  Crafting only looks at it (`jView` / `gView`); only My character changes your job (2026-12-26).
- Jubilee Ring: Adventurer Gratitude Campaign, ends 31 January 2027 (`JUBILEE_END`); it stacks with the other rings.
- The San d'Oria and Windurst Trust quests are talk-only once Trust: Bastok is done; only a character's first Trust quest
  needs the Trust called outside town (BG Wiki, 2026-12-31). Drawn by `nationCards()`; a step's cards go in the third
  part of its `order` entry, so the Now tab keeps the short sentence.
- What each quest Trust needs is `TRUST_NEEDS` in `logic.js` (a test keeps it covering every Trust). The cards mark it
  against My character. Add a condition there, from the wiki's own words, rather than in a card's sentence. The page
  has twice missed a condition (Halver, ranks): check all of a Trust's conditions before writing how to get it.
