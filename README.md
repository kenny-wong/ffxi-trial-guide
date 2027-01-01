# Bastok trial to 75

An unofficial guide for playing a Bastok character on the Final Fantasy XI free trial, alone with Trusts, from level 1 to the trial's cap of 75.

Live: https://ffxi-trial.pages.dev

What it covers:

- **Plan**: the EXP curve to 75, set-up steps in Bastok, and Gulldago's ten tutorial quests
- **Story**: the main story of Final Fantasy XI from the first game to the last chapter, told step by step with a picture for every step and portraits; the endings stay folded until you open them
- **Missions**: all 60 missions of San d'Oria, Bastok and Windurst, each with its steps, a recommended level for playing alone with Trusts, and its story
- **Job**: every trial job rated for solo play with Trusts, with a level-by-level path, abilities, spells and the Maat fight
- **Trust**: the order to get every Trust the trial can reach, this month's login ciphers, and which three to call for your job
- **Eminence**: Records of Eminence, how to earn Sparks of Eminence (with a clock for the 4-hour timed challenges), and everything Isakoth trades for them with its shop price and gil per Spark, what to buy by job and which pieces to sell to fill the trial's 100,000 gil wallet
- **Points**: the other currencies and what each buys: Conquest Points (with Bastok's gear by rank), Guild Points, Beastmen's and Kindred's Seals, and training-book tabs
- **Eminence, Login points, Faster fights**: Records of Eminence, the monthly login campaign, and EXP rings (one ring bonus at a time, with the Jubilee Ring on top)
- **Where to level, Gear, Crafting**: training-regime camps, gear from shops, Sparks and crafting, by job and level
- **Mounts**: the chocobo licence and the raptor mount at level 20, a picture of every mount, which ones a trial character can get, and when
- **Level caps, Rhapsodies**: Maat's five quests, and how far the trial can follow Rhapsodies of Vana'diel
- **Glossary**: the game's words in English and Japanese, with their meaning in both languages

**My character** (the button at the top) keeps your job, support job, levels, nation rank and Trusts in your browser. Every tab then marks the steps you have done and opens only the ones for now.

**EN / 繁中 / 日本語** switches the whole site between English, Traditional Chinese and Japanese. On the Chinese page game names stay in English unless Chinese has a settled word (jobs, Trust, skills); the Japanese page uses the Japanese client's names. On the English and Chinese pages **JP names / 日文名** adds the Japanese name beside each game name (on a phone it is at the end of the menu). A link with `?lang=zh` or `?lang=ja` opens that page.

## Running it

The site is plain HTML, CSS and JavaScript in `public/`, with no build step.

```sh
npm install        # Wrangler, the only dev dependency
npm run dev        # http://localhost:8892
npm test           # Node's built-in test runner
npm run deploy     # Cloudflare Pages project "ffxi-trial"
```

`public/index.html` also works when opened straight from disk.

## Files

- `public/app.js`: the page (tabs, step lists, the character panel, the item hover box)
- `public/story.js`, `storypics.js`, `tools/fetch_story.py`: the story in the three languages, its list of pictures, and the script that fetches them and the page banners from BG Wiki
- `public/icons.js`: the line icons
- `public/zh.js`, `ja.js`: the Traditional Chinese and Japanese texts, keyed by the English
- `public/logic.js`: the progress logic with no DOM, shared with the tests
- `public/data.js`, `desc.js`, `regimes.js`: items, shops, recipes, zones, item descriptions and training regimes, from the game's data
- `public/sparks.js`, `tools/make_sparks.py`: Isakoth's menu with Spark costs, shop prices and item texts, and the script that makes it (from a XIFO server tree and the retail game client)
- `public/points.js`, `tools/make_points.py`: Bastok's Conquest Point rewards and the guild point gear, and the script that makes it
- `public/img/`: item icons, monster family pictures, Trust portraits, job artwork, mount pictures, story pictures and page banners
- `public/pics.js`, `tools/fetch_pics.py`: the list of Trust, job and mount pictures, and the script that fetched them from BG Wiki
- `public/icon.svg`, `icons/`, `manifest.webmanifest`: the site icon (tab, home screen) and the app manifest for installing it
- `tests/`: unit tests for the logic, checks that the page, its data and its version fit together, and walks through the Chinese and the Japanese page (`fake-page.js`, `walk.js`) that fails on any untranslated text

## Sources and notice

Facts come from [BG Wiki](https://www.bg-wiki.com/) and the Japanese [FF11用語辞典](https://wiki.ffo.jp/), checked in December 2026; each tab lists the pages it used. Item names, texts and icons come from the game client; monster family pictures, Trust portraits, job artwork, mount pictures, story pictures and page banners come from BG Wiki. The story is retold from the [Final Fantasy Wiki](https://finalfantasy.fandom.com/wiki/Final_Fantasy_XI) and BG Wiki.

This is a fan project, not made or endorsed by Square Enix. FINAL FANTASY XI © SQUARE ENIX CO., LTD.
