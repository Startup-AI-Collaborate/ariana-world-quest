"use strict";
// Smoke test: boots the server on a temp folder and walks through a whole session.
const os = require("os"), fs = require("fs"), path = require("path");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wq-"));
process.env.DATA_DIR = dir;
process.env.PARENT_PASSCODE = "pp";
process.env.ACCESS_CODE = "fam";
delete process.env.ANTHROPIC_API_KEY;
const { app, nextGenId } = require("../server");
const C = require("../lib/content");
const MM = require("../content/maths");

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL:", m); } else console.log("ok  :", m); };

const srv = app.listen(0, async () => {
  const base = "http://127.0.0.1:" + srv.address().port;
  const call = async (p, o = {}, h = {}) => {
    const r = await fetch(base + p, Object.assign({}, o, { headers: Object.assign({ "content-type": "application/json", "x-access": "fam" }, h) }));
    return { status: r.status, body: await r.json().catch(() => ({})) };
  };
  try {
    ok((await call("/api/state", {}, { "x-access": "bad" })).status === 401, "wrong family code is rejected");
    let r = await call("/api/state?today=2026-11-09");
    ok(r.status === 200 && r.body.next.id === 1, "fresh state starts at quest 1");
    ok(r.body.quests.length === 60, "60 English lessons listed");

    r = await call("/api/quest/1");
    ok(r.body.words.length === 4, "quest 1 has 4 words");

    const post = (day, extra) => call("/api/session", { method: "POST", body: JSON.stringify(Object.assign({
      sid: "s" + day, quest: 1, today: day, seconds: 700, stars: 15, hints: 1, wrong: 0,
      badges: ["warm", "drag", "story", "hacker"],
      wordRes: { bustling: { right: 2, wrong: 0 }, gleaming: { right: 2, wrong: 0 }, reluctant: { right: 1, wrong: 1 }, mischievous: { right: 2, wrong: 0 } },
      created: [{ word: "gleaming", text: "The gleaming grandma danced." }]
    }, extra)) });

    r = await post("2026-11-09");
    ok(r.status === 200 && r.body.newBadges.includes("quest:1") && r.body.newBadges.includes("warm"), "session awards quest + skill badges");
    ok(!r.body.newBadges.includes("hacker"), "unknown badge ids are ignored");
    ok(r.body.streak.count === 1, "streak starts at 1");
    const dup = await post("2026-11-09");
    ok(JSON.stringify(dup.body) === JSON.stringify(r.body), "same session id is idempotent");

    r = await call("/api/state?today=2026-11-09");
    ok(r.body.next.id === 2 && r.body.stars === 15, "next quest unlocked, stars saved");
    const rel = r.body.words.find(w => w.w === "reluctant"), bus = r.body.words.find(w => w.w === "bustling");
    ok(rel.box === 1 && bus.box === 2, "Leitner boxes: shaky word box 1, clean word box 2");
    ok(r.body.dueWords.length === 0, "nothing due on the day it was learned");

    r = await call("/api/state?today=2026-11-10");
    ok(r.body.dueWords.some(w => w.w === "reluctant"), "reluctant is due the next day");
    ok(r.body.streak.count === 1 && !r.body.streak.playedToday, "streak still alive next day");

    // replay on the same day must not promote boxes again
    await post("2026-11-09", { sid: "replay1", replay: true });
    r = await call("/api/state?today=2026-11-09");
    ok(r.body.words.find(w => w.w === "bustling").box === 2, "replay the same day does not farm boxes");
    ok(r.body.next.id === 2, "replay does not change the next quest");

    // next day review: clean answers promote
    await call("/api/session", { method: "POST", body: JSON.stringify({ sid: "s2", quest: 2, today: "2026-11-10", seconds: 600, stars: 10, wrong: 1, hints: 0,
      wordRes: { eager: { right: 1, wrong: 0 } }, reviewRes: { reluctant: { right: 1, wrong: 0 }, bustling: { right: 1, wrong: 0 } } }) });
    r = await call("/api/state?today=2026-11-10");
    ok(r.body.words.find(w => w.w === "bustling").box === 3, "review promotes bustling to box 3 (silver)");
    ok(r.body.words.find(w => w.w === "reluctant").box === 2, "review promotes reluctant to box 2");
    ok(r.body.streak.count === 2, "streak is 2 after consecutive days");

    // one missed day is forgiven, two are not
    await call("/api/session", { method: "POST", body: JSON.stringify({ sid: "s3", quest: 3, today: "2026-11-12", seconds: 600, stars: 5, wrong: 0, hints: 0 }) });
    r = await call("/api/state?today=2026-11-12");
    ok(r.body.streak.count === 3, "one missed day is forgiven by a streak freeze");
    await call("/api/session", { method: "POST", body: JSON.stringify({ sid: "s4", quest: 4, today: "2026-11-16", seconds: 600, stars: 5, wrong: 0, hints: 0 }) });
    r = await call("/api/state?today=2026-11-16");
    ok(r.body.streak.count === 1, "a longer gap restarts the streak");

    // ---- Money Maths: separate quests and skills, shared stars, badges and streak ----
    r = await call("/api/state?today=2026-11-16&subject=maths");
    ok(r.body.subject === "maths" && r.body.next.id === 1 && r.body.quests.length === 60, "maths starts at lesson 1 of 60");
    ok(r.body.overview.english.next.id === 5 && r.body.overview.maths.done === 0, "overview shows both subjects");
    const starsBefore = r.body.stars;
    const engBefore = (await call("/api/state?today=2026-11-16&subject=english")).body;
    ok(starsBefore === 0 && r.body.streak.count === 0 && r.body.badges.length === 0, "maths starts with its own empty stars, streak and badges");
    r = await call("/api/quest/1?subject=maths");
    ok(r.body.units.length === 4 && r.body.units[0].id === "add2" && r.body.create.type === "budget", "maths quest comes with skill cards");
    r = await call("/api/session", { method: "POST", body: JSON.stringify({ sid: "m1", subject: "maths", quest: 1, today: "2026-11-16", seconds: 800, stars: 12, wrong: 0, hints: 0,
      badges: ["warm", "calc", "shopkeeper"], wordRes: { add2: { right: 1, wrong: 0 }, add3: { right: 1, wrong: 0 }, mulq: { right: 1, wrong: 1 }, change: { right: 1, wrong: 0 } } }) });
    ok(r.status === 200 && r.body.newBadges.includes("mquest:1") && r.body.newBadges.includes("calc") && !r.body.newBadges.includes("quest:1"), "maths session awards maths quest badge");
    r = await call("/api/state?today=2026-11-16&subject=maths");
    ok(r.body.next.id === 2 && r.body.stars === 12 && r.body.streak.count === 1, "maths advances with its own stars and streak");
    ok(Object.keys(r.body.badgeCatalog).includes("mquest:1") && !Object.keys(r.body.badgeCatalog).includes("quest:1") && !r.body.badgeCatalog.story, "maths badge shelf is its own");
    ok(r.body.words.length === 4 && r.body.words.find(w => w.w === "add2").box === 2 && r.body.words.find(w => w.w === "mulq").box === 1, "maths skills use review boxes");
    ok(r.body.words[0].label && r.body.words[0].mean, "skills have names for the vault");
    r = await call("/api/state?today=2026-11-16&subject=english");
    ok(r.body.next.id === 5 && r.body.words.every(w => !MM.SKILLS[w.w]), "english progress and vault are untouched by maths");
    ok(r.body.stars === engBefore.stars && r.body.badges.length === engBefore.badges.length && r.body.streak.count === engBefore.streak.count && !r.body.badges.includes("mquest:1") && !r.body.badgeCatalog.calc, "english stars, badges and streak are untouched by maths");
    r = await call("/api/state?today=2026-11-17&subject=maths");
    ok(r.body.dueWords.some(w => w.w === "mulq"), "shaky maths skill is due next day");


    // ---- discoveries (History, Geography, Did you know) ----
    r = await call("/api/state?today=2026-11-16&subject=english");
    ok(r.body.discoveries.length >= 3 && r.body.discoveries.every(d => d.title && d.text.length >= 3 && d.fact), "english state lists the discoveries she has unlocked, with their text");
    ok(r.body.discoveryTotals.history === 13 && r.body.discoveryTotals.geography === 33 && r.body.discoveryTotals.didyouknow === 9, "discovery totals: 13 history, 33 geography, 9 did-you-know");
    ok(r.body.badges.includes("disc3") && r.body.badgeCatalog.explorer && r.body.badgeCatalog.disc7, "three discoveries earns the 3 Discoveries badge; explorer badge exists");
    const mst = await call("/api/state?today=2026-11-16&subject=maths");
    ok(mst.body.discoveries.length === 0 && !mst.body.badgeCatalog.disc3 && !mst.body.badgeCatalog.explorer, "maths has no discoveries and none of those badges");
    const bad = JSON.parse(JSON.stringify(C.base[0])); bad.discover.quiz[0].ans = 7;
    ok(C.validateQuest(bad).length > 0, "a malformed discovery is rejected by validation");
    r = await call("/api/parent", {}, { "x-parent": "pp" });
    ok(r.body.progress.english.questsDone >= 3 && r.body.progress.english.questsTotal === 60 && r.body.progress.maths.questsTotal === 60 && r.body.progress.discoveries.cats.history.total === 13, "parent progress shows lessons finished and discovery totals");
    ok(typeof r.body.progress.discoveries.asked === "number" && r.body.progress.english.minutes >= 0 && "lastPlayed" in r.body.progress.english, "parent progress includes minutes, last played and discovery accuracy");

    // ---- adaptive: maths levels ----
    const mday = (d, sid, quest, extra) => call("/api/session", { method: "POST", body: JSON.stringify(Object.assign({ sid, subject: "maths", quest, today: d, seconds: 600, stars: 5, wrong: 0, hints: 0 }, extra)) });
    r = await call("/api/state?today=2026-11-16&subject=maths");
    ok(r.body.words.every(w => w.lvl === 1), "new maths skills start at level 1");
    await mday("2026-11-17", "lv1", 1, { replay: true, wordRes: { add2: { right: 1, wrong: 0 } } });
    r = await call("/api/state?today=2026-11-17&subject=maths");
    ok(r.body.words.find(w => w.w === "add2").lvl === 2, "two clean days raise a skill to level 2");
    await mday("2026-11-17", "lv1b", 1, { replay: true, wordRes: { add2: { right: 1, wrong: 0 } } });
    r = await call("/api/state?today=2026-11-17&subject=maths");
    ok(r.body.words.find(w => w.w === "add2").lvl === 2, "same-day replays cannot farm levels");
    await mday("2026-11-18", "lv2", 1, { replay: true, wordRes: { add2: { right: 0, wrong: 2 } } });
    r = await call("/api/state?today=2026-11-18&subject=maths");
    ok(r.body.words.find(w => w.w === "add2").lvl === 1 && r.body.words.find(w => w.w === "add2").box === 1, "a rough day lowers the level and resets the box");

    // ---- adaptive: practice quests ----
    r = await call("/api/state?today=2026-11-20&subject=english");
    ok(r.body.practice.available === false, "no practice offered when only a couple of words are shaky");
    r = await call("/api/practice?subject=english");
    ok(r.status === 404, "practice endpoint says nothing to practise yet");
    const q5 = C.base.find(q => q.id === 5), wr5 = {};
    q5.words.forEach(x => { wr5[x.w] = { right: 1, wrong: 2 }; });
    r = await call("/api/session", { method: "POST", body: JSON.stringify({ sid: "e5", quest: 5, today: "2026-11-20", seconds: 700, stars: 5, wrong: 8, hints: 3, wordRes: wr5 }) });
    r = await call("/api/state?today=2026-11-20&subject=english");
    ok(r.body.practice.available && r.body.practice.labels.length === 4, "practice appears once three or more words are shaky");
    const doneBefore = r.body.overview.english.done, nextBefore = r.body.next.id, starsBefore2 = r.body.stars;
    r = await call("/api/practice?subject=english");
    ok(r.status === 200 && r.body.practice === true && r.body.words.length === 4 && r.body.words.every(w => w.quiz && w.silly && w.build && w.gap), "english practice quest has full word data");
    const pw = r.body.words.map(w => w.w);
    const wrP = {}; pw.forEach(w => { wrP[w] = { right: 1, wrong: 0 }; });
    r = await call("/api/session", { method: "POST", body: JSON.stringify({ sid: "p1", practice: true, quest: 0, today: "2026-11-21", seconds: 500, stars: 9, wrong: 0, hints: 0, wordRes: wrP }) });
    ok(r.status === 200 && r.body.newBadges.includes("practice") && !r.body.newBadges.some(b => b.startsWith("quest:")), "practice session awards the practice badge, not a quest badge");
    r = await call("/api/state?today=2026-11-21&subject=english");
    ok(r.body.next.id === nextBefore && r.body.overview.english.done === doneBefore && r.body.stars === starsBefore2 + 9, "practice keeps the path as is, adds stars, and is not counted as a quest");
    ok(pw.every(w => r.body.words.find(x => x.w === w).box >= 2), "practised words move up a review box");
    r = await call("/api/parent", {}, { "x-parent": "pp" });
    ok(r.body.sessions.some(x => x.title === "Practice Time") && Array.isArray(r.body.weak.english), "parent area lists practice sessions and weak words");

    r = await call("/api/practice?subject=maths");
    ok(r.status === 404, "maths practice not offered with only one shaky skill");
    const wrM = {}; MM.quests.find(q => q.id === 2).skills.forEach(id => { wrM[id] = { right: 0, wrong: 2 }; });
    await mday("2026-11-21", "m2", 2, { wordRes: wrM });
    r = await call("/api/practice?subject=maths");
    ok(r.status === 200 && r.body.kind === "maths" && r.body.skills.length === 4 && r.body.units.length === 4 && r.body.create && r.body.warm.length === 4, "maths practice quest is built from shaky skills");

    await call("/api/session/rate", { method: "POST", body: JSON.stringify({ sid: "s4", ratings: { play: "😍" } }) });

    // ----- the 60-lesson plan: chapters and Boss Quests -----
    {
      ok(C.base.length === 60 && C.base.every((q, i) => q.id === i + 1) && MM.quests.length === 60 && MM.quests.every((q, i) => q.id === i + 1), "both subjects have lessons 1-60 in order");
      ok(C.base.every(q => C.validateQuest(q).length === 0) && MM.quests.every(q => MM.validateMaths(q).length === 0), "every lesson validates");
      ok(C.base.filter(q => q.boss).map(q => q.id).join() === "6,12,18,24,30,36,42,48,54,60" && MM.quests.filter(q => q.boss).map(q => q.id).join() === "6,12,18,24,30,36,42,48,54,60", "every sixth lesson is a Boss Quest");
      const ws = C.base.filter(q => q.words).flatMap(q => q.words.map(w => w.w));
      ok(new Set(ws).size === ws.length, "no English word is taught twice");
      const MX = require("../public/maths");
      ok(Object.keys(MM.SKILLS).every(k => MX.has(k)), "every maths skill has a problem generator");
      let st2 = await call("/api/state?today=2026-12-01");
      ok(st2.body.chapters.length === 10 && st2.body.quests[5].boss && st2.body.quests[5].chapter === 1 && st2.body.quests[6].chapter === 2, "state lists chapters and marks Boss Quests");
      let b1 = await call("/api/quest/6");
      ok(b1.body.kind === "words" && b1.body.words.length === 4 && b1.body.boss, "English Boss Quest 6 is built from chapter words");
      const ch1 = new Set(C.base.filter(q => q.id < 6 && q.words).flatMap(q => q.words.map(w => w.w)));
      ok(b1.body.words.every(w => ch1.has(w.w)), "Boss Quest words all come from chapter 1");
      let b2 = await call("/api/quest/12");
      ok(b2.body.kind === "grammar" && b2.body.gaps.length === 4 && b2.body.spot.length === 2 && b2.body.build.length === 2, "grammar Boss Quest 12 has gaps, spot and sentences");
      let b3 = await call("/api/quest/6?subject=maths");
      ok(b3.body.kind === "maths" && b3.body.skills.length === 4 && b3.body.units.length === 4 && b3.body.create && b3.body.warm.length === 4, "maths Boss Quest 6 has four skills with cards");
      let b4 = await call("/api/quest/30?subject=maths");
      ok(b4.body.skills.length === 4, "maths final Boss Quest builds");
      const sess = (body) => call("/api/session", { method: "POST", body: JSON.stringify(body) });
      let g = await sess({ sid: "boss-gold", subject: "english", quest: 6, today: "2026-12-01", stars: 20, seconds: 600, hints: 0, wrong: 0, wordRes: {} });
      ok(g.body.boss && g.body.boss.tier === "gold" && !g.body.boss.bridge && g.body.newBadges.includes("quest:6"), "a clean Boss Quest earns gold and the chapter badge");
      let bz = await sess({ sid: "boss-low", subject: "english", quest: 12, today: "2026-12-02", stars: 5, seconds: 600, hints: 4, wrong: 8, wordRes: {} });
      ok(bz.body.boss.tier === "bronze" && bz.body.boss.bridge, "a rough Boss Quest gets bronze and suggests practice");
      let pj = await call("/api/parent");
      const jr = pj.body.journey.english.find(x => x.id === 6);
      ok(jr && jr.status === "done" && jr.tier === "gold" && jr.boss && jr.chapter === 1, "progress page journey shows Boss tier and chapter");
    }
    r = await call("/api/parent");
    ok(r.status === 200 && r.body.upcoming && r.body.upcoming.english.length && r.body.upcoming.maths.length, "progress page opens with no login and lists what is coming up");
    ok((await call("/api/parent/reset", { method: "POST", body: JSON.stringify({ confirm: "RESET" }) })).status === 401, "changes need the optional passcode when one is set");
    r = await call("/api/parent", {}, { "x-parent": "pp" });
    ok(r.status === 200 && r.body.sessions.length >= 4 && r.body.sentences.length >= 1, "parent dashboard returns sessions and sentences");
    ok(r.body.subjects.maths.sessions >= 1 && r.body.subjects.maths.stars >= 12 && r.body.quests.some(q => q.subject === "maths") && r.body.words.some(w => w.subject === "maths"), "parent dashboard covers maths too");
    ok(r.body.sessions.some(x => x.ratings && x.ratings.play === "😍"), "ratings are saved");

    r = await call("/api/coach", { method: "POST", body: JSON.stringify({ question: "what does eager mean?" }) });
    ok(r.status === 200 && r.body.reply === null, "coach falls back cleanly with no API key");
    r = await call("/api/parent/generate", { method: "POST", body: JSON.stringify({ kind: "words" }) }, { "x-parent": "pp" });
    ok(r.status === 503, "generator explains it needs an API key");

    // ---- lesson list: every lesson is open, shows what it teaches, and finishing one out of order still counts ----
    r = await call("/api/state?today=2026-11-30&subject=maths");
    ok(r.body.quests.every(q => q.intro && q.learn.length && q.games.length), "every maths lesson lists what she will learn and the games");
    const t1 = r.body.quests[0].times;
    ok(r.body.quests[0].done && t1 >= 1 && r.body.quests[0].best >= 12 && !r.body.quests[9].done, "lesson list shows done, times played and best stars");
    r = await call("/api/session", { method: "POST", body: JSON.stringify({ sid: "m10", subject: "maths", quest: 10, today: "2026-11-30", replay: true, seconds: 600, stars: 8, wrong: 0, hints: 0 }) });
    ok(r.status === 200 && r.body.newBadges.includes("mquest:10"), "a lesson picked from the list can be played even if it is not next");
    r = await call("/api/state?today=2026-11-30&subject=maths");
    ok(r.body.quests.find(q => q.id === 10).done && r.body.next.id === 11, "a first finish counts even if the device called it a replay, and the next lesson follows it");
    await call("/api/session", { method: "POST", body: JSON.stringify({ sid: "m1b", subject: "maths", quest: 1, today: "2026-11-30", seconds: 600, stars: 3, wrong: 0, hints: 0 }) });
    r = await call("/api/state?today=2026-11-30&subject=maths");
    ok(r.body.next.id === 11 && r.body.quests[0].times === t1 + 1, "replaying an old lesson does not move the next lesson back");
    r = await call("/api/state?today=2026-11-30&subject=english");
    const l1 = r.body.quests.find(q => q.id === 1), l6 = r.body.quests.find(q => q.id === 6), l7 = r.body.quests.find(q => q.id === 7);
    ok(l1.learn.some(x => x.t === "bustling" && x.d) && l1.discover.cat === "history" && l7.learn.length >= 2 && l7.games.includes("Spot the mistake"), "english lessons list their words or rules and their discovery");
    ok(l6.boss && l6.learn.length === 5 && l6.discover && l6.discover.cat === "maths", "Boss Quests list the chapter's lessons and carry a Maths magic discovery");
    ok(r.body.discoveryTotals.maths === 5, "five Maths magic discoveries");

    // wrong family codes on one device must not lock out another, and a right code clears the count
    for (let i = 0; i < 12; i++) await call("/api/state", {}, { "x-access": "bad", "x-forwarded-for": "10.0.0.1" });
    ok((await call("/api/state", {}, { "x-forwarded-for": "10.0.0.1" })).status === 429, "too many wrong codes pause that device");
    ok((await call("/api/state", {}, { "x-forwarded-for": "10.0.0.2" })).status === 200, "other devices are not locked out");
    for (let i = 0; i < 6; i++) await call("/api/state", {}, { "x-access": "bad", "x-forwarded-for": "10.0.0.3" });
    await call("/api/state", {}, { "x-forwarded-for": "10.0.0.3" });
    for (let i = 0; i < 6; i++) await call("/api/state", {}, { "x-access": "bad", "x-forwarded-for": "10.0.0.3" });
    ok((await call("/api/state", {}, { "x-forwarded-for": "10.0.0.3" })).status === 200, "a right code clears earlier wrong tries");

    // backup download
    const br = await fetch(base + "/api/parent/backup", { headers: { "x-access": "fam" } });
    const bj = await br.json().catch(() => null);
    ok(br.status === 200 && /attachment/.test(br.headers.get("content-disposition") || "") && bj && bj.completed.length >= 4 && bj.maths, "backup downloads the whole saved progress");
    ok((await fetch(base + "/api/parent/backup")).status === 401, "backup still needs the family code when one is set");

    // ids for quests added in Manage are never reused
    ok(nextGenId({ generated: [], completed: [], genSeq: 0 }) === 1001, "first added quest gets id 1001, clear of the built-in lessons");
    ok(nextGenId({ generated: [], completed: [{ subject: "english", quest: 1001 }], genSeq: 1001 }) === 1002, "a removed quest's id is not given out again");
    ok(nextGenId({ generated: [], completed: [{ quest: 1003 }], genSeq: 0 }) === 1004, "ids skip past quests that old sessions mention");

    // ---- lessons 31 to 60: places, grammar in review boxes, harder numbers, mixed Boss Quests ----
    {
      const P = require("../content/places");
      const taught = C.base.flatMap(q => (q.places || []).map(p => p.id));
      ok(taught.length === 100 && new Set(taught).size === 100 && Object.values(P.PLACES).every(p => P.validatePlace(p).length === 0), "100 different places are taught, and every one validates");
      const inIndia = taught.map(id => P.PLACES[id]).filter(p => p.map === "in" && p.cap);
      ok(inIndia.length >= 28, "Indian states come with their capitals");
      const broken = JSON.parse(JSON.stringify(C.base[30])); broken.passage.quiz.pop();
      ok(C.validateQuest(broken).length > 0, "a reading passage with a missing question is rejected");
      const poor = JSON.parse(JSON.stringify(MM.quests[35])); poor.create.start = 10;
      ok(MM.validateMaths(poor).length > 0, "a shop story that could run out of money is rejected");
      const S2 = body => call("/api/session", { method: "POST", body: JSON.stringify(Object.assign({ v: 2, seconds: 600, stars: 5, wrong: 0, hints: 0 }, body)) });
      const st = async (d, sb) => (await call("/api/state?today=" + d + "&subject=" + (sb || "english"))).body;
      const q31 = (await call("/api/quest/31")).body;
      ok(q31.places.length === 4 && q31.places[0].unit === "place:jk" && q31.passage.quiz.length === 4, "lesson 31 comes with its places and its reading");
      let x = await S2({ sid: "n31", quest: 31, today: "2027-01-10", wordRes: { soar: { right: 1, wrong: 0 }, "place:punjab": { right: 0, wrong: 2 }, "place:ladakh": { right: 1, wrong: 0 }, "place:nowhere": { right: 1, wrong: 0 } } });
      ok(x.body.newBadges.includes("level2") && x.body.newBadges.includes("quest:31"), "the first lesson after 30 earns the Level 2 badge");
      let s = await st("2027-01-11");
      const u = k => s.words.find(w => w.w === k);
      ok(u("place:punjab").type === "place" && u("place:punjab").box === 1 && u("place:ladakh").box === 2 && !u("place:nowhere"), "places go into her review boxes, unknown ones are ignored");
      ok(s.duePlaces.some(w => w.w === "place:punjab") && s.dueWords.every(w => w.type === "word"), "a shaky place is due the next day, apart from the words");
      ok(s.overview.english.level2 && !s.overview.english.playedToday && (await st("2027-01-10")).overview.english.playedToday, "the first screen knows about Level 2 and what was played today");
      await S2({ sid: "n33", quest: 33, today: "2027-01-12", wordRes: { "rule:33": { right: 2, wrong: 2 } } });
      s = await st("2027-01-13");
      ok(u("rule:33").type === "rule" && u("rule:33").box === 1 && s.dueUse.some(r => r.unit.startsWith("rule:") && r.s.includes("___") && r.opts[r.ans]), "a grammar lesson comes back as a fill-the-gap question");
      ok(s.dueUse.every(r => !s.dueWords.some(w => w.w === r.unit)), "nothing is asked twice in one warm-up");
      await S2({ sid: "n33b", quest: 34, today: "2027-01-13", reviewRes: { "rule:33": { right: 1, wrong: 0 } } });
      s = await st("2027-01-13");
      ok(u("rule:33").box === 2, "a right answer moves the grammar lesson up a box");
      const b36 = (await call("/api/quest/36")).body;
      ok(b36.words.length === 4 && b36.places.length === 4 && b36.gaps.length === 3 && b36.gaps.every(g => /^rule:3[345]$/.test(g.rule)), "Boss Quest 36 mixes words, places and grammar");
      const met = b36.words[0].w, before = (u(met) || { seen: 0 }).seen;
      x = await S2({ sid: "n36", quest: 36, today: "2027-01-14", wordRes: { [met]: { right: 2, wrong: 0 } } });
      ok(x.body.boss && x.body.changed.some(c => c.w === met) && x.body.changed.length === 1, "a Boss Quest only moves the boxes of what she really met");
      s = await st("2027-01-14"); ok(u(met).seen === before + 1, "and it counts once");
      for (const n of [42, 48, 54, 60]) { const b = (await call("/api/quest/" + n)).body; ok(b.places.length === 4 && b.kind === b.bossKind, "English Boss Quest " + n + " builds"); }
      const m36 = (await call("/api/quest/36?subject=maths")).body;
      ok(m36.skills.length === 4 && m36.create.type === "days", "maths Boss Quest 36 has its own five-day shop story");
      await S2({ sid: "nm31", subject: "maths", quest: 31, today: "2027-01-14", wordRes: { fracbill: { right: 1, wrong: 0 } } });
      s = await st("2027-01-14", "maths");
      ok(u("fracbill").lvl === 2 && s.duePlaces.length === 0 && s.dueUse.length === 0, "maths skills from lesson 31 start at level 2, and maths has no places");
    }

    // ---- the short parents page ----
    {
      const wipe = () => call("/api/parent/reset", { method: "POST", body: JSON.stringify({ confirm: "RESET" }) }, { "x-parent": "pp" });
      const home = async day => (await call("/api/parent?today=" + day)).body.home;
      const send = (o) => call("/api/session", { method: "POST", body: JSON.stringify(Object.assign({ v: 2, stars: 5, seconds: 600 }, o)) });
      await wipe();
      let h = await home("2026-11-02");
      ok(h.english.lessonsDone === 0 && h.english.items.length === 0 && h.maths.minutes === 0, "parents page is empty before the first lesson");
      await send({ sid: "ph1", quest: 1, today: "2026-11-02", seconds: 900, log: { meaning: { first: 3, total: 4, wrong: 1 }, drag: { first: 4, total: 4, wrong: 0 }, warm: { wrong: 2 }, say: { ok: 1, total: 2 } } });
      await send({ sid: "ph2", quest: 1, subject: "maths", today: "2026-11-02", seconds: 600, log: { calc: { first: 2, total: 4, wrong: 2 } } });
      await send({ sid: "ph3", quest: 1, today: "2026-11-03", seconds: 300, replay: true, log: { meaning: { first: 4, total: 4 } } });
      h = await home("2026-11-08");
      ok(h.english.minutes === 20 && h.maths.minutes === 10, "learning time is real time, kept apart for each subject");
      ok(h.english.right === 7 && h.english.asked === 8 && h.maths.right === 2 && h.maths.asked === 4, "right first time leaves out replays, the warm-up and speaking");
      ok(h.english.items.length === 4 && h.english.items.every(i => i.isNew && i.say && i.mean && i.title === "The Busy Market"), "this week's words come with a meaning and a chat line");
      ok(h.maths.items.length === 4 && h.maths.items.every(i => i.isNew && i.say), "this week's maths skills come with a question to try");
      h = await home("2026-11-09");
      ok(h.english.items.length === 4 && h.english.items.every(i => !i.isNew), "words stop being new after seven days, by the date the page sends");
      await send({ sid: "ph4", quest: 7, today: "2026-11-09" });
      h = await home("2026-11-09");
      ok(h.english.items.length === 4 && h.english.weekLessons.length === 1, "a grammar week has no new words but still names its lesson");
      for (let i = 0; i < 401; i++) await send({ sid: "bulk" + i, quest: 1, subject: "maths", today: "2026-11-10", seconds: 60 });
      h = await home("2026-11-10");
      ok(h.english.minutes === 30 && h.english.right === 7 && h.maths.minutes === 411, "time and first tries are kept when the session log is trimmed");
      // on target: 5 new lessons a week from the first lesson
      await wipe();
      const target = async day => (await call("/api/parent?today=" + day)).body.target;
      ok((await target("2026-11-02")).state === "none", "no target before the first lesson");
      const doLessons = async (from, to, day) => { for (let n = from; n <= to; n++) await send({ sid: "tg" + n + day, quest: Math.ceil(n / 2), subject: n % 2 ? "english" : "maths", today: day }); };
      await doLessons(1, 10, "2026-11-02");
      await send({ sid: "tgr", quest: 1, today: "2026-11-03" });
      ok((await target("2026-11-15")).state === "starting", "the first two weeks only say she is getting started");
      let t = await target("2026-11-16");
      ok(t.state === "on" && t.diff === 0 && t.done === 10, "10 lessons after two weeks is on track, and a replay does not count");
      t = await target("2026-11-23");
      ok(t.state === "behind" && t.diff === -5, "10 lessons after three weeks is 5 behind");
      ok((await target("2026-11-18")).state === "on", "within two lessons still counts as on track");
      await doLessons(11, 18, "2026-11-23");
      t = await target("2026-11-23");
      ok(t.state === "ahead" && t.diff === 3 && t.finish === "2027-03-22", "18 lessons after three weeks is 3 ahead, with a finish date at her own pace");
      ok((await call("/api/parent/plan", { method: "POST", body: "{}" })).status === 401, "starting the plan again needs the optional passcode when one is set");
      r = await call("/api/parent/plan", { method: "POST", body: JSON.stringify({ today: "2027-01-04" }) }, { "x-parent": "pp" });
      ok(r.body.state === "starting" && r.body.done === 18, "starting the plan again keeps her lessons");
      t = await target("2027-01-18");
      ok(t.diff === -10, "after a restart only lessons from that day on count");
      const bad = require("../content/chat").validateChat([].concat(...C.base.filter(q => q.kind === "words").map(q => q.words.map(w => w.w))), Object.keys(MM.SKILLS));
      ok(bad.length === 0, "every word and maths skill has a chat line " + bad.join("; "));
    }

    r = await call("/api/parent/reset", { method: "POST", body: JSON.stringify({ confirm: "RESET" }) }, { "x-parent": "pp" });
    r = await call("/api/state?today=2026-11-16");
    ok(r.body.stars === 0 && r.body.next.id === 1, "reset clears progress");
    r = await call("/api/state?today=2026-11-16&subject=maths");
    ok(r.body.next.id === 1 && r.body.words.length === 0, "reset also clears maths");

    MM.quests.forEach(q => { const e = MM.validateMaths(q); if (e.length) { fails++; console.log("FAIL: maths quest", q.id, e); } });
    C.base.forEach(q => { const e = C.validateQuest(q); if (e.length) { fails++; console.log("FAIL: quest", q.id, e); } });
    ok(true, "all starter quests validate");
  } catch (e) { fails++; console.log("ERROR", e); }
  srv.close();
  console.log(fails ? `\n${fails} FAILED` : "\nAll good");
  process.exit(fails ? 1 : 0);
});
