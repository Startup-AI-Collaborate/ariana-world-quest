# Ariana’s Quests

Two game-like 15-minute daily subjects behind one home screen (she picks whichever she feels like):

- **📚 Love English** (coach: Hooty the owl): 30 lessons in 5 chapters (Word Detective, Sentence Builder, Story Maker, Word Wizard, Author), moving from everyday words to grammar, storytelling, word magic and writing her own story.
  Every lesson carries a short **Discovery** (8 History, 8 Geography, 9 Did-you-know, and a **Maths magic** story about numbers and measuring at each Boss Quest): a short reading, a fun fact and two questions. Finished discoveries collect in her Discovery Book. Everything is bundled: no internet and no current affairs.
- **💰 Money Maths** (coach: Penny the piggy bank): 30 real-world business lessons in 5 chapters (Shop Basics, Buy & Sell, Deals & Bills, Running Costs, Her Business) covering 80 skills, from bills and change to profit, discounts, GST, wages, break-even, forecasting and a business pitch. Every problem is generated fresh, so replays never repeat the same numbers.

**The 60-lesson plan.** Each subject has 5 chapters of 6 lessons. Lessons 1-5 teach. Lesson 6 is that chapter’s **Boss Quest**, built on the spot from the chapter’s own words, grammar or skills (her weakest first). A Boss Quest earns bronze, silver or gold; a rough result suggests a short Practice Time quest. Lesson id = lesson number (`content/plan.js`).
Lessons are written in `content/` (`quests.js`, `english_*.js`, `discover*.js`, `maths.js`, `maths2.js`) and the maths problem generators in `public/maths.js`. Run `npm test` to check every lesson and generator.

Each quest follows the same loop: warm-up, learn, games, make-it-yours, report. Words and skills come back for review
(bronze → silver → gold). The two subjects are completely separate: each has its own quests, review boxes, stars, badges, ranks and daily streak, and neither unlocks the other.

## How the app adapts to her
There is a suggested path (finishing a lesson moves "Up next" to the one after it), but nothing is locked: **All lessons** lists every lesson with the words, rules or skills it teaches, its discovery and its games, and she can start any of them. A lesson she has never finished always counts as done when she finishes it, in any order. Each step of a lesson is saved on the device, so if the app closes mid-lesson she can **Carry on** from that step instead of starting again.
Around the path the app adapts:
- **Review:** words and skills she gets wrong come back tomorrow; right ones come back after 3, 7, 14 and 30 days (bronze → silver → gold).
- **Practice time:** when three or more words or skills are shaky, an optional 10-minute practice quest appears on that subject’s home screen, built only from those.
- **Maths difficulty:** each Money Maths skill has a level from 1 to 3. Two clean days in a row raise it (bigger numbers, more realistic amounts); a rough day lowers it. Replays on the same day can’t change levels.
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

## Progress page (`/parent`)
Opens with no login, for Ariana or a parent. Tabs: **Next up** (the next lessons in each subject), **All lessons** (every lesson by chapter with done dates, stars and Boss results), **Progress** (lessons finished, discoveries, stars and streaks), **Her work** (tricky words, sessions, sentences, what she asked Hooty and Penny) and **Manage** (add a Love English quest, remove one you added, Reset progress). If `PARENT_PASSCODE` is set, only changes in Manage ask for it.

## Adding quests
- **Love English:** use the parent area (you can ask for a History, Geography or Did-you-know discovery to be included), or append to `content/quests.js` and `content/discover.js`.
- **Money Maths:** append to `content/maths.js` using the existing skills, or add a new skill (teaching card in `content/maths.js` plus a generator with the same id in `public/maths.js`). `npm test` validates every quest.

## Notes
- One child profile; progress lives in `DATA_DIR/state.json` (with `state.prev.json`, the copy from before the last save). Back it up with **Manage → Download a backup** on the progress page. To restore, put the backup file on the volume as `state.json` and restart. If `state.json` is ever damaged, the app keeps it aside as `state.damaged-….json` and carries on from `state.prev.json`.
- Voice uses the browser’s built-in speech, so quality depends on the device.
- Hooty and Penny only help with their own subject, give hints instead of answers, and are capped per day. Their replies are visible in the parent area.
