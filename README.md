# Ariana’s Quests

Two game-like 15-minute daily subjects behind one home screen (she picks whichever she feels like):

- **📚 Love English** (coach: Hooty the owl): 60 lessons in 10 chapters (Word Detective, Sentence Builder, Story Maker, Word Wizard, Author, then Reading Detective, Tricky Twins, Word Ladders, Explain and Persuade, Poet and Performer), moving from everyday words to grammar, storytelling, reading for clues, letters, opinions and poems.
  Every lesson carries a short **Discovery** (13 History, 33 Geography, 9 Did-you-know and 5 **Maths magic** stories about numbers and measuring): a short reading, a fun fact and two questions. Finished discoveries collect in her Discovery Book. Everything is bundled: no internet and no current affairs.
- **💰 Money Maths** (coach: Penny the piggy bank): 60 real-world lessons in 10 chapters (Shop Basics, Buy & Sell, Deals & Bills, Running Costs, Her Business, then Kitchen Stall, Weigh and Measure, Shop Records, Trip Planner, Save, Grow and Invest) covering 179 skills, from bills and change to profit, GST and break-even, and on to fractions, measuring, charts, travel, compound interest and the first ideas of investing (made-up companies only). Every problem is generated fresh, so replays never repeat the same numbers.

**The six-month plan.** Each subject has 10 chapters of 6 lessons. Lessons 1-5 teach. Lesson 6 is that chapter’s **Boss Quest**, built on the spot from the chapter’s own words, grammar or skills (her weakest first). A Boss Quest earns bronze, silver or gold; a rough result suggests a short Practice Time quest. Lesson id = lesson number (`content/plan.js`).
Lessons are written in `content/` (`quests.js`, `english_*.js`, `discover*.js`, `maths*.js`, `places.js`) and the maths problem generators in `public/maths.js` and `public/maths2.js`. Run `npm test` to check every lesson and generator.

**Level 2 (lessons 31 to 60).** A little harder, and made for two short sessions a day, one in each subject. The first screen shows both, in any order; doing one, or none, costs nothing.
- **World Explorer:** English lessons teach 100 places (every state and union territory of India, its neighbours, landforms, continents and world capitals), four a lesson, as pins on bundled outline maps (`public/maps.js`).
- **New activities:** reading passages with clue questions, spelling tiles, writing a letter, an opinion or a poem line by line, tables and charts in maths, and shop stories with a money choice each day.
- **Boss Quests** from lesson 36 also bring back a weak word or skill from an earlier chapter, plus four places in English.

Each quest follows the same loop: warm-up, learn, games, make-it-yours, report. Words and skills come back for review
(bronze → silver → gold). The two subjects are completely separate: each has its own quests, review boxes, stars, badges, ranks and daily streak, and neither unlocks the other.

## How the app adapts to her
There is a suggested path (finishing a lesson moves "Up next" to the one after it), but nothing is locked: **All lessons** lists every lesson with the words, rules or skills it teaches, its discovery and its games, and she can start any of them. A lesson she has never finished always counts as done when she finishes it, in any order. Each step of a lesson is saved on the device, so if the app closes mid-lesson she can **Carry on** from that step instead of starting again.
Around the path the app adapts:
- **Review:** words and skills she gets wrong come back tomorrow; right ones come back after 3, 7, 14 and 30 days (bronze → silver → gold).
- **Using it again:** grammar lessons come back too, as fill-the-gap questions in the warm-up. From lesson 31, so do some of her words. Places get a match of their own.
- **Practice time:** when three or more words or skills are shaky, an optional 10-minute practice quest appears on that subject’s home screen, built only from those.
- **Maths difficulty:** each Money Maths skill has a level from 1 to 3. Two clean days in a row raise it (bigger numbers, more realistic amounts); a rough day lowers it. Skills from lesson 31 start at level 2. Replays on the same day can’t change levels.
- **Parent area:** shows lessons finished (with discovery counts and quiz accuracy), her tricky words and skills, and a **Use her tricky words** button that pre-fills the next English quest request.

## No live internet content
All lessons, facts and discoveries are bundled in the app. There is no news feed or current-affairs content. The only outside calls are the optional Hooty/Penny coach and the parent-area quest writer, and only if you set `ANTHROPIC_API_KEY`. Without it, the app runs fully offline from its own content (apart from loading the Google Fonts for looks).

## Run it on your computer
```
npm install
npm start          # http://localhost:3000
npm test           # server smoke test
```

## Deploy on Railway
1. Put this folder in a GitHub repo (the `.gitignore` is already set up).
2. Railway → **New Project → Deploy from GitHub repo**. It detects Node and runs `npm start`.
3. **Add a Volume** to the service and mount it at `/data`. Without this, progress is lost on every deploy.
4. Open **Variables** and add (see `.env.example`):
   - `DATA_DIR` = `/data`
   - `PARENT_PASSCODE` = (optional) a code needed only to add/remove quests or reset; the progress page never asks for a login
   - `ANTHROPIC_API_KEY` = your key (optional, for live Hooty and new quests)
   - `ACCESS_CODE` = optional family code that locks the whole app
5. **Settings → Networking → Generate Domain**, then open the link.

## Put it on the iPad or phone
Open the link in Safari (iPad/iPhone) or Chrome (Android) → Share → **Add to Home Screen**.
It opens full screen like an app. Use the 🔊 button for sound; the mic game needs microphone permission (there is an “I said it out loud” fallback).

## Parents page (`/parent`)
Opens with no login. A short page for a parent: how long she has learned, lessons finished in each subject, a few of this week's words and maths skills with a line to use in a chat, and everything she has met so far. The chat lines live in `content/chat.js`; every built-in word and maths skill needs one (`npm test` checks).
- **Time** is real time from finished lessons. The clock stops while the app is hidden, the iPad sleeps, or nothing is touched for three minutes. Lessons finished before this was added may read a little high.
- **"About 8 in 10 right first time"** is a rough count over the games. Replays, the warm-up match and speaking are not in it.
- **On target** compares her new lessons with 5 a week, both subjects together, from the day of her first lesson (120 lessons in 24 weeks). Within 2 lessons counts as on track; the first two weeks say "Just getting started". When she is behind, "Start the plan again from today" moves the start without touching her progress (it asks for `PARENT_PASSCODE` if one is set).
- **This week** means the last seven days, by the date on the device.

## Progress page (`/parent#detail`)
Opens with no login, for Ariana or a parent. Tabs: **Next up** (the next lessons in each subject), **All lessons** (every lesson by chapter with done dates, stars and Boss results), **Progress** (lessons finished, discoveries, stars and streaks), **Her work** (tricky words, sessions, sentences, what she asked Hooty and Penny) and **Manage** (add a Love English quest, remove one you added, Reset progress). If `PARENT_PASSCODE` is set, only changes in Manage ask for it.

## Adding quests
- **Love English:** use the parent area (you can ask for a History, Geography or Did-you-know discovery to be included), or append to `content/quests.js` and `content/discover.js`.
- **Money Maths:** append to `content/maths.js` using the existing skills, or add a new skill (teaching card in `content/maths3.js` plus a generator with the same id in `public/maths2.js`). `npm test` validates every quest.

## Notes
- Quests added in the parent area have ids from 1001 and show as "Extra 1", "Extra 2" and so on. Ones added before lessons 31 to 60 arrived are moved there automatically.
- The India outline is made from [@svg-maps/india](https://github.com/VictorCazanave/svg-maps) (CC BY 4.0). The world outline is made from Natural Earth (public domain) and shows land only, with no borders.
- One child profile; progress lives in `DATA_DIR/state.json` (with `state.prev.json`, the copy from before the last save). Back it up with **Manage → Download a backup** on the progress page. To restore, put the backup file on the volume as `state.json` and restart. If `state.json` is ever damaged, the app keeps it aside as `state.damaged-….json` and carries on from `state.prev.json`.
- Voice uses the browser’s built-in speech, so quality depends on the device.
- Hooty and Penny only help with their own subject, give hints instead of answers, and are capped per day. Their replies are visible in the parent area.
