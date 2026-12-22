"use strict";
const express = require("express");
const path = require("path");
const crypto = require("crypto");
const { Store } = require("./lib/store");
const C = require("./lib/content");
const M = require("./content/maths");
const AI = require("./lib/ai");

const PORT = +process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const ACCESS = process.env.ACCESS_CODE || "";          // optional family code for the whole app
const PARENT = process.env.PARENT_PASSCODE || "";      // optional: if set, adding/removing quests and Reset need it. The progress page itself is always open.
const COACH_LIMIT = +process.env.COACH_DAILY_LIMIT || 60;

const store = new Store(DATA_DIR);
const app = express();
app.disable("x-powered-by");
// Railway puts one proxy in front of the app. Trusting that one hop makes req.ip the real device address,
// so a few wrong passcode tries on one device do not lock out every other device.
app.set("trust proxy", 1);
app.use(express.json({ limit: "200kb" }));

/* ---------- helpers ---------- */
const INTERVALS = [0, 1, 3, 7, 14, 30];             // days until review, by Leitner box 1-5
const medal = box => (box >= 5 ? "gold" : box >= 3 ? "silver" : "bronze");
const num = (v, max) => Math.max(0, Math.min(max, Math.round(+v || 0)));
const clip = (s, n) => String(s == null ? "" : s).slice(0, n);
const httpErr = (status, message) => Object.assign(new Error(message), { status });

// two subjects share stars, badges and the streak; quests and review boxes are kept apart
const SUBJECTS = ["english", "maths"];
const subj = v => (v === "maths" ? "maths" : "english");
// each subject keeps its own stars, badges, streak and review boxes (English lives at the top level of the state)
function bag(st, sb) {
  if (sb === "maths") {
    const m = st.maths;
    if (typeof m.stars !== "number") m.stars = 0;
    if (!Array.isArray(m.badges)) m.badges = [];
    if (!m.streak) m.streak = { count: 0, last: null, freezes: 1, best: 0 };
    return m;
  }
  return st;
}
const questsOf = (st, s) => (s === "maths" ? M.quests : C.all(st));
const unitsOf = (st, s) => (s === "maths" ? st.maths.units : st.words);
const PLAN = require("./content/plan");
const CHAT = require("./content/chat");
const curOf = (st, s) => bag(st, s).currentQuest;
const recSubj = c => c.subject || "english";
// Lessons she has finished at least once. "finished" is kept apart from the session log (which is trimmed to 400)
// so a lesson never goes back to "not done".
function doneSet(st, sb) {
  const o = bag(st, sb);
  return new Set((Array.isArray(o.finished) ? o.finished : []).concat(st.completed.filter(c => recSubj(c) === sb && !c.practice).map(c => c.quest)));
}
// The lesson to suggest next: the first unfinished one from where she got to last, otherwise the first unfinished one anywhere.
// Any lesson can be picked from the lesson list, so this is only a suggestion.
function nextOf(st, sb) {
  const qs = questsOf(st, sb), done = doneSet(st, sb), cur = curOf(st, sb) || 1;
  return qs.find(q => q.id >= cur && !done.has(q.id)) || qs.find(q => !done.has(q.id)) || null;
}
const qBadgeId = (s, id) => (s === "maths" ? "mquest:" : "quest:") + id;
function unitMeta(st, s) {
  if (s === "maths") {
    const o = {};
    Object.keys(M.SKILLS).forEach(id => { const k = M.SKILLS[id]; o[id] = { label: k.name, mean: k.mean, emoji: k.emoji, say: "" }; });
    return o;
  }
  const idx = C.wordIndex(C.all(st)), o = {};
  Object.keys(idx).forEach(w => { o[w] = { label: w, mean: idx[w].mean, emoji: idx[w].emoji, say: idx[w].say }; });
  Object.keys(C.placeIndex).forEach(k => { const p = C.placeIndex[k]; o[k] = { label: p.name, mean: p.mean, emoji: p.emoji, say: "", note: p.note, capital: !!p.cap }; });
  C.all(st).forEach(q => { if (q.kind === "grammar") o["rule:" + q.id] = { label: q.title, mean: (q.rules || []).map(r => r.t).join(" · "), emoji: q.emoji, say: "" }; });
  return o;
}
// English review boxes hold three kinds of things: words, places ("place:kerala") and grammar lessons ("rule:9"). Maths holds skills.
const typeOf = (k, sb) => (sb === "maths" ? "skill" : k.startsWith("place:") ? "place" : k.startsWith("rule:") ? "rule" : "word");

function validDate(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  return isNaN(Date.parse(s + "T00:00:00Z")) ? null : s;
}
const isoToday = () => new Date().toISOString().slice(0, 10);
const dayNum = s => Math.floor(Date.parse(s + "T00:00:00Z") / 86400000);
const dayDiff = (a, b) => dayNum(b) - dayNum(a);
const addDays = (s, n) => new Date((dayNum(s) + n) * 86400000).toISOString().slice(0, 10);

function safeEq(a, b) {
  const A = Buffer.from(String(a)), B = Buffer.from(String(b));
  return A.length === B.length && crypto.timingSafeEqual(A, B);
}

// tiny brute-force guard for the two passcodes
const fails = new Map();
function tooMany(ip) { const f = fails.get(ip); return f && f.n >= 10 && Date.now() - f.t < 15 * 60 * 1000; }
function clearFails(ip) { fails.delete(ip); }
function noteFail(ip) { const f = fails.get(ip) || { n: 0, t: 0 }; f.n = Date.now() - f.t > 15 * 60 * 1000 ? 1 : f.n + 1; f.t = Date.now(); fails.set(ip, f); }

app.use("/api", (req, res, next) => {
  if (req.path === "/health") return next();
  if (ACCESS) {
    if (tooMany(req.ip)) return res.status(429).json({ error: "Too many tries. Please wait a bit." });
    if (!safeEq(req.get("x-access") || "", ACCESS)) { noteFail(req.ip); return res.status(401).json({ error: "access" }); }
    clearFails(req.ip);
  }
  next();
});
function parentOnly(req, res, next) {
  if (!PARENT) return next();
  if (tooMany(req.ip)) return res.status(429).json({ error: "Too many tries. Please wait a bit." });
  if (!safeEq(req.get("x-parent") || "", PARENT)) { noteFail(req.ip); return res.status(401).json({ error: "parent" }); }
  clearFails(req.ip);
  next();
}
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/* ---------- badges + ranks (separate for each subject) ---------- */
const SKILL = {
  warm:    { icon: "🔥", name: "Brain Warm-up",    desc: "Finish a warm-up" },
  drag:    { icon: "🎯", name: "Drag Master",      desc: "Drop every answer in place with at most 1 mistake" },
  eyes:    { icon: "👀", name: "Sharp Eyes",       desc: "Get every spot-the-mistake right first try" },
  sound:   { icon: "🎤", name: "Sound Check",      desc: "Say a word or sentence so well the mic hears it" },
  story:   { icon: "✍️", name: "Story Maker",      desc: "Build your own silly sentence" },
  builder: { icon: "🧩", name: "Sentence Builder", desc: "Unscramble sentences" },
  calc:    { icon: "🧮", name: "Number Cruncher",  desc: "Type in every answer right first try in a quest" },
  shopkeeper: { icon: "🛍️", name: "Shopkeeper",     desc: "Finish a shop challenge" },
  ace:     { icon: "💎", name: "Perfect Quest",    desc: "Finish a quest with no wrong answers" },
  practice:{ icon: "💪", name: "Practice Pro",     desc: "Finish a practice quest on your tricky ones" },
  speller: { icon: "🐝", name: "Super Speller",    desc: "Spell every word right first try in a spelling round" },
  writer:  { icon: "🖋️", name: "Young Writer",     desc: "Write a letter, an opinion or a poem of your own" },
  mapper:  { icon: "🗺️", name: "Map Reader",       desc: "Get every World Explorer question right first try" },
  level2:  { icon: "🚀", name: "Level 2",          desc: "Finish your first lesson after lesson 30" },
  explorer:{ icon: "🔭", name: "Curious Explorer", desc: "Answer both discovery questions right first try" }
};
const SKILL_FOR = { english: ["warm", "drag", "eyes", "sound", "story", "builder", "ace", "practice", "explorer", "speller", "writer", "mapper", "level2"], maths: ["warm", "drag", "eyes", "calc", "shopkeeper", "ace", "practice", "level2"] };
const STREAKS = {
  streak3:  { icon: "🔥", name: "3-Day Streak",  desc: "Play 3 days in a row" },
  streak7:  { icon: "⚡", name: "7-Day Streak",  desc: "Play 7 days in a row" },
  streak14: { icon: "🌟", name: "14-Day Streak", desc: "Play 14 days in a row" },
  streak30: { icon: "👑", name: "30-Day Streak", desc: "Play 30 days in a row" }
};
const VAULT = {
  english: {
    words10:  { icon: "📚", name: "10 Words",      desc: "Collect 10 words in your vault" },
    words25:  { icon: "📖", name: "25 Words",      desc: "Collect 25 words in your vault" },
    words50:  { icon: "🏛️", name: "50 Words",      desc: "Collect 50 words in your vault" },
    words75:  { icon: "🗼", name: "75 Words",      desc: "Collect 75 words in your vault" },
    places12: { icon: "📍", name: "12 Places",     desc: "Explore 12 places on the map" },
    places36: { icon: "🇮🇳", name: "36 Places",     desc: "Explore 36 places on the map" },
    places100:{ icon: "🌐", name: "100 Places",    desc: "Explore 100 places on the map" },
    disc3:    { icon: "📖", name: "3 Discoveries", desc: "Find 3 discoveries in your Discovery Book" },
    disc7:    { icon: "🌍", name: "7 Discoveries", desc: "Find 7 discoveries in your Discovery Book" },
    gold1:    { icon: "🥇", name: "First Gold Word", desc: "Master a word so well it turns gold" }
  },
  maths: {
    skills8:  { icon: "🧮", name: "8 Money Skills",  desc: "Learn 8 Money Maths skills" },
    skills25: { icon: "💼", name: "25 Money Skills", desc: "Learn 25 Money Maths skills" },
    skills50: { icon: "🏦", name: "50 Money Skills", desc: "Learn 50 Money Maths skills" },
    skills100:{ icon: "🚀", name: "100 Money Skills", desc: "Learn 100 Money Maths skills" },
    skillsAll:{ icon: "🏆", name: "Every Money Skill", desc: "Learn every Money Maths skill" },
    gold1:    { icon: "🥇", name: "First Gold Skill", desc: "Master a skill so well it turns gold" }
  }
};
function catalog(st, sb) {
  const c = {};
  SKILL_FOR[sb].forEach(id => { c[id] = SKILL[id]; });
  if (sb === "maths") M.quests.forEach(q => { c["mquest:" + q.id] = { icon: q.badge.icon, name: q.badge.name, desc: "Quest " + q.id + ": " + q.title }; });
  else C.all(st).forEach(q => { c["quest:" + q.id] = { icon: q.badge.icon, name: q.badge.name, desc: "Quest " + q.id + ": " + q.title }; });
  return Object.assign(c, STREAKS, VAULT[sb]);
}
const RANKS = {
  english: [
    { at: 0,  icon: "🌱", title: "Word Sprout" },
    { at: 5,  icon: "🧭", title: "Word Ranger" },
    { at: 12, icon: "🧙", title: "Word Wizard" },
    { at: 20, icon: "🏆", title: "Word Champion" },
    { at: 30, icon: "👑", title: "Word Legend" },
    { at: 45, icon: "🌍", title: "World Explorer" },
    { at: 60, icon: "🎭", title: "Star Storyteller" }
  ],
  maths: [
    { at: 0,  icon: "🐷", title: "Coin Collector" },
    { at: 4,  icon: "🛍️", title: "Shopkeeper" },
    { at: 9,  icon: "📦", title: "Trader" },
    { at: 15, icon: "💼", title: "Manager" },
    { at: 22, icon: "🏢", title: "Business Boss" },
    { at: 38, icon: "🌳", title: "Money Grower" },
    { at: 55, icon: "🏆", title: "Money Master" }
  ]
};
function rankFor(n, sb) {
  const R = RANKS[sb];
  let i = 0;
  R.forEach((r, k) => { if (n >= r.at) i = k; });
  const nx = R[i + 1];
  return { icon: R[i].icon, title: R[i].title, count: n, next: nx ? { title: nx.title, need: nx.at - n } : null };
}

/* ---------- streak ---------- */
function bumpStreak(o, today) {
  const s = o.streak;
  if (!s.last) s.count = 1;
  else {
    const d = dayDiff(s.last, today);
    if (d <= 0) return;
    if (d === 1) s.count++;
    else if (d === 2 && s.freezes > 0) { s.freezes--; s.count++; }   // one missed day is forgiven
    else s.count = 1;
  }
  s.last = today;
  s.best = Math.max(s.best || 0, s.count);
  if (s.count > 0 && s.count % 7 === 0) s.freezes = Math.min(2, s.freezes + 1);
}
function streakView(o, today) {
  const s = o.streak;
  if (!s.last) return { count: 0, playedToday: false, freezes: s.freezes, best: s.best || 0 };
  const d = dayDiff(s.last, today);
  const active = d <= 1 || (d === 2 && s.freezes > 0);
  return { count: active ? s.count : 0, playedToday: d === 0, freezes: s.freezes, best: s.best || 0 };
}

/* ---------- state for the client ---------- */
function overview(st, today) {
  const out = {};
  SUBJECTS.forEach(sb => {
    const qs = questsOf(st, sb), units = unitsOf(st, sb), o = bag(st, sb);
    const next = nextOf(st, sb);
    const done = doneSet(st, sb);
    out[sb] = {
      next: next && { id: next.id, title: next.title, kind: next.kind, emoji: next.emoji },
      // Level 2 (from lesson 31) is made for two short sessions a day, one in each subject. Only a suggestion: skipping one costs nothing.
      level2: !!(next && PLAN.isLevel2(next.id)) || qs.some(q => PLAN.isLevel2(q.id) && done.has(q.id)),
      playedToday: st.completed.some(c => c.date === today && recSubj(c) === sb),
      total: qs.length, done: done.size,
      due: Object.values(units).filter(v => v.due <= today).length,
      units: Object.keys(units).length,
      stars: o.stars, streak: streakView(o, today), rank: rankFor(o.badges.length, sb)
    };
  });
  return out;
}

// What the lesson list shows for one lesson: what she will learn, the games, its discovery, and how she has done.
const GAMES = {
  words: ["Match the twins", "Drag the word", "Meaning quiz", "Silly sentence check", "Say the word", "Make your own sentence"],
  grammar: ["Fill the gap", "Spot the mistake", "Read it aloud", "Unscramble sentences"],
  extra: { passage: "Read and find the clues", places: "World Explorer map", spell: "Spelling tiles", compose: "Write your own piece" },
  maths: ["Quick-sums match", "Drag the answer", "Quiz", "Spot the slip", "Type the answer", "Shop challenge"]
};
function lessonInfo(st, sb, q, done, plays) {
  const p = plays[q.id] || { times: 0, best: 0 };
  let learn = [], kind = q.boss ? "boss" : sb === "maths" ? "maths" : q.kind;
  if (q.boss) {
    learn = questsOf(st, sb).filter(x => !x.boss && x.id < q.id && PLAN.chapterOf(x.id) === q.chapter).map(x => x.title);
  } else if (sb === "maths") {
    learn = (q.skills || []).map(id => (M.SKILLS[id] ? { t: M.SKILLS[id].name, d: M.SKILLS[id].mean } : { t: id, d: "" }));
  } else if (q.kind === "words") {
    learn = (q.words || []).map(w => ({ t: w.w, d: w.mean }));
  } else {
    learn = (q.rules || []).map(r => ({ t: r.t, d: r.ex || "" }));
  }
  const gk = q.boss ? (sb === "maths" ? "maths" : q.bossKind === "grammar" ? "grammar" : "words") : sb === "maths" ? "maths" : q.kind;
  return {
    id: q.id, title: q.title, kind, emoji: q.emoji, chapter: PLAN.chapterOf(q.id), boss: !!q.boss,
    done: done.has(q.id), times: p.times, best: p.best,
    label: q.label || "", level2: PLAN.isLevel2(q.id),
    intro: q.intro || "", learn, games: (GAMES[gk] || []).concat(sb === "english" ? Object.keys(GAMES.extra).filter(k => q[k] || (k === "places" && q.boss && PLAN.isLevel2(q.id))).map(k => GAMES.extra[k]) : []),
    places: (q.places || []).map(p => p.name),
    discover: q.discover ? { cat: q.discover.cat, title: q.discover.title, emoji: q.discover.emoji, place: q.discover.place || "" } : null
  };
}

function publicState(st, today, sb) {
  const quests = questsOf(st, sb);
  const meta = unitMeta(st, sb);
  const o = bag(st, sb);
  const done = doneSet(st, sb);
  const words = Object.entries(unitsOf(st, sb)).map(([w, v]) => ({
    w, type: typeOf(w, sb), label: (meta[w] && meta[w].label) || w, box: v.box, lvl: v.lvl || 1, medal: medal(v.box), due: v.due, isDue: v.due <= today,
    note: meta[w] && meta[w].note, capital: meta[w] && meta[w].capital, seen: v.seen, right: v.right, wrong: v.wrong,
    mean: meta[w] && meta[w].mean, say: meta[w] && meta[w].say, emoji: meta[w] && meta[w].emoji
  }));
  const next = nextOf(st, sb);
  const dueNow = words.filter(w => w.isDue && w.mean).sort((a, b) => (a.due < b.due ? -1 : 1));
  const dueUse = sb === "english" ? useReview(st, dueNow, next) : [];
  const inUse = new Set(dueUse.map(x => x.unit));
  const dueWords = dueNow.filter(w => (w.type === "word" || w.type === "skill") && !inUse.has(w.w)).slice(0, 8);
  const seenMean = new Set();                                // two places can share a capital, so never show both in one match
  const duePlaces = dueNow.filter(w => w.type === "place" && !seenMean.has(w.mean) && seenMean.add(w.mean)).slice(0, 5);
  const plays = {};
  st.completed.forEach(c => { if (recSubj(c) !== sb || c.practice) return; const p = plays[c.quest] = plays[c.quest] || { times: 0, best: 0 }; p.times++; p.best = Math.max(p.best, c.stars || 0); });
  const used = (st.coach.counts && st.coach.counts[today]) || 0;
  const discoveries = [], discoveryTotals = { history: 0, geography: 0, didyouknow: 0, maths: 0 };
  if (sb === "english") quests.forEach(q => {
    if (!q.discover) return;
    discoveryTotals[q.discover.cat]++;
    if (done.has(q.id)) discoveries.push({ quest: q.id, cat: q.discover.cat, title: q.discover.title, emoji: q.discover.emoji, place: q.discover.place || "", text: q.discover.text, fact: q.discover.fact });
  });
  return {
    discoveries, discoveryTotals,
    subject: sb,
    name: st.profile.name,
    stars: o.stars,
    badges: o.badges,
    badgeCatalog: catalog(st, sb),
    rank: rankFor(o.badges.length, sb),
    streak: streakView(o, today),
    chapters: PLAN[sb],
    quests: quests.map(q => lessonInfo(st, sb, q, done, plays)),
    next: next && { id: next.id, title: next.title, kind: next.kind, emoji: next.emoji },
    currentQuest: o.currentQuest,
    words, dueWords, duePlaces, dueUse,
    practice: (() => { const p = buildPractice(st, sb); return p ? { available: true, count: shakyOf(unitsOf(st, sb), sb).length, labels: sb === "maths" ? p.skills.map(id => M.SKILLS[id].name) : p.words.map(w => w.w).concat((p.places || []).map(x => x.name)) } : { available: false, count: 0, labels: [] }; })(),
    overview: overview(st, today),
    sessionsToday: st.completed.filter(c => c.date === today && recSubj(c) === sb).length,
    coach: { enabled: AI.enabled(), left: Math.max(0, COACH_LIMIT - used) }
  };
}

// "Use it" review: instead of matching a meaning, she fills a gap. Up to 2 due grammar lessons (any lesson she has done),
// and from lesson 31 up to 2 due words as well.
function useReview(st, due, next) {
  const quests = C.all(st), out = [];
  due.filter(w => w.type === "rule").slice(0, 2).forEach(w => {
    const q = quests.find(x => "rule:" + x.id === w.w);
    if (!q || !(q.gaps || []).length) return;
    const g = shuf(q.gaps)[0];
    out.push({ unit: w.w, s: g.s, opts: g.opts, ans: g.ans, why: g.why, hint: q.tip });
  });
  if (next ? PLAN.isLevel2(next.id) : true) {
    const own = new Set(((next && next.words) || []).map(w => w.w));
    due.filter(w => w.type === "word" && !own.has(w.w)).slice(0, 2).forEach(w => {
      const q = quests.find(x => x.kind === "words" && x.words.some(y => y.w === w.w));
      if (!q) return;
      const me = q.words.find(y => y.w === w.w);
      const opts = shuf([w.w].concat(shuf(q.words.filter(y => y.w !== w.w)).slice(0, 2).map(y => y.w)));
      out.push({ unit: w.w, s: me.gap, opts, ans: opts.indexOf(w.w), why: "Yes! “" + w.w + "” means " + me.mean + ".", hint: "Read it with each word. Which one makes sense?" });
    });
  }
  return out;
}

/* ---------- routes ---------- */
app.get("/api/health", (req, res) => res.json({ ok: true }));

app.get("/api/state", wrap(async (req, res) => {
  const today = validDate(req.query.today) || isoToday();
  res.json(publicState(await store.read(), today, subj(req.query.subject)));
}));

app.get("/api/quest/:id", wrap(async (req, res) => {
  const st = await store.read();
  const sb = subj(req.query.subject);
  const q = questsOf(st, sb).find(x => x.id === +req.params.id);
  if (!q) throw httpErr(404, "No such quest");
  res.json(q.boss ? resolveBoss(st, sb, q) : (sb === "maths" ? M.withUnits(q) : q));
}));

// Review boxes decide WHEN a word or skill comes back. For maths skills, "lvl" (1-3) decides how hard the numbers are:
// two clean days in a row move it up, a really shaky day moves it down. Both only move once per day, so replays can't farm them.
// Skills from lesson 31 on start at level 2.
function applyWord(map, w, r, today, changed) {
  const right = num(r && r.right, 50), wrong = num(r && r.wrong, 50);
  let rec = map[w];
  const isNew = !rec;
  if (isNew) rec = map[w] = { box: wrong === 0 ? 2 : 1, lvl: (M.SKILLS[w] && M.SKILLS[w].lvl0) || 1, ok: wrong === 0 && right > 0 ? 1 : 0, due: "", seen: 0, right: 0, wrong: 0, first: today, last: "" };
  else if (rec.last !== today) {
    if (wrong === 0 && right > 0) rec.box = Math.min(5, rec.box + 1);
    else if (wrong >= 2) rec.box = 1;
    rec.lvl = rec.lvl || 1;
    if (wrong === 0 && right > 0) { rec.ok = (rec.ok || 0) + 1; if (rec.ok >= 2 && rec.lvl < 3) { rec.lvl++; rec.ok = 0; } }
    else if (wrong >= 2) { rec.lvl = Math.max(1, rec.lvl - 1); rec.ok = 0; }
    else if (wrong > 0) rec.ok = 0;
  }
  rec.seen++; rec.right += right; rec.wrong += wrong;
  rec.last = today;
  rec.due = addDays(today, INTERVALS[rec.box]);
  changed.push({ w, box: rec.box, medal: medal(rec.box), lvl: rec.lvl || 1, isNew });
}

/* ---------- Boss Quest: built on the spot from the chapter's own words, skills or grammar (her weakest first) ---------- */
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function resolveBoss(st, sb, q) {
  if (!q || !q.boss) return q;
  const units = unitsOf(st, sb);
  const weak = id => { const u = units[id]; return u ? u.box * 10 - (u.wrong || 0) : -5; };   // unseen or shaky first
  const part = questsOf(st, sb).filter(x => !x.boss && x.id < q.id && PLAN.chapterOf(x.id) === q.chapter);
  if (!part.length) return q;
  const last = part[part.length - 1];
  // From lesson 36 a Boss Quest also brings back one weak word or skill from an earlier chapter.
  const mixIn = (own, earlier) => {
    const old = PLAN.isLevel2(q.id) ? shuf(earlier).filter(id => units[id].box <= 3).sort((a, b) => weak(a) - weak(b)).slice(0, 1) : [];
    return own.slice(0, 4 - old.length).concat(old);
  };
  // ... and four places: the weakest of its chapter, or of the whole world in the last one.
  const extra = {};
  if (sb === "english" && PLAN.isLevel2(q.id)) {
    const from = q.id === PLAN.LESSONS ? questsOf(st, sb) : part;
    extra.places = shuf([].concat(...from.map(x => x.places || []))).sort((a, b) => weak(a.unit) - weak(b.unit)).slice(0, 4);
  }
  // each gap and each "spot" question remembers the grammar lesson it came from, so that lesson's review box moves
  const tag = (x, k) => (x[k] || []).map(g => Object.assign({ rule: "rule:" + x.id, tip: x.tip }, g));
  if (sb === "maths") {
    const ids = [...new Set([].concat(...part.map(x => x.skills || [])))];
    const skills = mixIn(shuf(ids).sort((a, b) => weak(a) - weak(b)), Object.keys(units).filter(id => M.SKILLS[id] && !ids.includes(id)));
    return M.withUnits(Object.assign({}, q, { kind: "maths", skills, warm: last.warm, create: q.create || last.create, theme: "Money Maths" }));
  }
  if (q.bossKind === "grammar") {
    const g = part.filter(x => x.kind === "grammar");
    const gaps = shuf([].concat(...g.map(x => tag(x, "gaps")))).slice(0, 4), spot = shuf([].concat(...g.map(x => tag(x, "spot")))).slice(0, 2);
    return Object.assign({}, q, extra, { kind: "grammar", theme: "Grammar Quest", tip: "Take your time. Think about the little rule behind each answer.",
      rules: g.map(x => x.rules[0]).slice(0, 4), gaps, spot, build: shuf([].concat(...g.map(x => x.build))).slice(0, 2), say: shuf([].concat(...g.map(x => x.say))).slice(0, 2), warm: last.warm });
  }
  const wordsIn = list => [].concat(...list.filter(x => x.kind === "words").map(x => x.words));
  const own = wordsIn(part), before = wordsIn(questsOf(st, sb).filter(x => !x.boss && x.id < part[0].id));
  const pickW = mixIn(shuf(own.map(w => w.w)).sort((a, b) => weak(a) - weak(b)), before.map(w => w.w).filter(w => units[w]));
  const words = pickW.map(k => own.concat(before).find(w => w.w === k));
  if (PLAN.isLevel2(q.id)) { const gg = shuf([].concat(...part.filter(x => x.kind === "grammar").map(x => tag(x, "gaps")))).slice(0, 3); if (gg.length) extra.gaps = gg; }
  return Object.assign({}, q, extra, { kind: "words", theme: "Word Quest", words, say: [0, 1], warm: last.warm });
}
const bossTier = (wrong, hints) => (wrong <= 1 && hints <= 1 ? "gold" : wrong <= 4 ? "silver" : "bronze");

/* ---------- practice quest: a short quest built only from her tricky words or skills ---------- */
// Grammar lessons are left out: they come back as "use it" questions in the warm-up instead.
const shakyOf = (units, sb) => Object.entries(units).filter(([k, v]) => v.box === 1 && typeOf(k, sb) !== "rule").sort((a, b) => b[1].wrong - a[1].wrong || (a[1].due < b[1].due ? -1 : 1));
function buildPractice(st, sb) {
  const units = unitsOf(st, sb), isPlace = ([k]) => typeOf(k, sb) === "place";
  const all = Object.entries(units).filter(([k]) => ["word", "skill"].includes(typeOf(k, sb))), both = shakyOf(units, sb);
  const shaky = both.filter(e => !isPlace(e));
  if (both.length < 3 || all.length < 4) return null;
  const chosen = shaky.slice(0, 4).map(e => e[0]);
  if (chosen.length < 4) {                         // top up with the next-weakest ones
    all.filter(([w]) => !chosen.includes(w)).sort((a, b) => a[1].box - b[1].box || b[1].wrong - a[1].wrong).slice(0, 4 - chosen.length).forEach(e => chosen.push(e[0]));
  }
  const quests = questsOf(st, sb);
  if (sb === "maths") {
    const src = quests.find(q => q.skills.includes(chosen[0])) || quests[0];
    return M.withUnits({ id: 0, kind: "maths", practice: true, title: "Practice Time", emoji: "🎯", theme: "Money Maths",
      intro: "Let’s give some tricky skills another go. You’ve got this!", badge: { icon: "💪", name: "Practice Pro" },
      skills: chosen, warm: src.warm, create: src.create });
  }
  const words = [];
  let src = null;
  quests.forEach(q => { if (q.kind === "words") q.words.forEach(w => { if (chosen.includes(w.w)) { words.push(w); if (!src || w.w === chosen[0]) src = q; } }); });
  words.sort((a, b) => chosen.indexOf(a.w) - chosen.indexOf(b.w));
  if (words.length < 4) return null;
  const places = both.filter(isPlace).slice(0, 4).map(([k]) => C.placeIndex[k]).filter(Boolean);
  return { id: 0, places: places.length ? places : undefined, kind: "words", practice: true, title: "Practice Time", emoji: "🎯", theme: "Word Quest",
    intro: "Let’s give some tricky words another go. You’ve got this!", badge: { icon: "💪", name: "Practice Pro" },
    warm: (src || quests[0]).warm, say: [0, 1], words };
}

app.get("/api/practice", wrap(async (req, res) => {
  const st = await store.read();
  const q = buildPractice(st, subj(req.query.subject));
  if (!q) throw httpErr(404, "Nothing to practise right now");
  res.json(q);
}));

app.post("/api/session", wrap(async (req, res) => {
  const b = req.body || {};
  const today = validDate(b.today) || isoToday();
  const sid = clip(b.sid, 40);
  const out = await store.update(st => {
    const sb = subj(b.subject);
    const quests = questsOf(st, sb);
    const practice = !!b.practice;
    // A lesson added in Manage that was saved offline before the 60-lesson update still carries its old number.
    const qid = sb === "english" && !(b.v >= 2) && quests.some(q => q.id === +b.quest + 1000) ? +b.quest + 1000 : +b.quest;
    let quest = practice ? { id: 0, kind: "practice" } : quests.find(q => q.id === qid);
    if (!quest) throw httpErr(400, "Unknown quest");
    const stub = quest;
    if (quest.boss) quest = resolveBoss(st, sb, quest);
    if (sid) { const prev = st.completed.find(c => c.sid === sid); if (prev) return prev.result; }
    const units = unitsOf(st, sb);
    const o = bag(st, sb);
    // The server decides whether this is a replay: a lesson she has never finished always counts as a first finish,
    // whatever the device thought (it may have opened the lesson from the list or from a saved "carry on" point).
    const firstFinish = !practice && !doneSet(st, sb).has(quest.id);
    const replay = !practice && !firstFinish;

    const changed = [];
    const wordRes = b.wordRes && typeof b.wordRes === "object" ? b.wordRes : {};
    const reviewRes = b.reviewRes && typeof b.reviewRes === "object" ? b.reviewRes : {};
    if (practice) {
      new Set(Object.keys(wordRes).concat(Object.keys(reviewRes))).forEach(k => {
        if (!units[k]) return;
        const x = wordRes[k] || {}, y = reviewRes[k] || {};
        applyWord(units, k, { right: num(x.right, 50) + num(y.right, 50), wrong: num(x.wrong, 50) + num(y.wrong, 50) }, today, changed);
      });
    }
    // A Boss Quest is dealt out fresh each time it is opened, so the results say which words, skills, places and rules she really met.
    const known = unitMeta(st, sb), met = Object.keys(wordRes).filter(k => known[k]);
    if (stub.boss && !practice && met.length) met.forEach(k => applyWord(units, k, wordRes[k], today, changed));
    else if (quest.kind === "words") quest.words.forEach(w => applyWord(units, w.w, wordRes[w.w] || { right: 0, wrong: 0 }, today, changed));
    else if (quest.kind === "maths") quest.skills.forEach(id => applyWord(units, id, wordRes[id] || { right: 0, wrong: 0 }, today, changed));
    if (!practice) {
      if (!stub.boss && quest.kind === "grammar") applyWord(units, "rule:" + quest.id, wordRes["rule:" + quest.id] || { right: 0, wrong: 0 }, today, changed);
      if (!stub.boss) (quest.places || []).forEach(p => applyWord(units, p.unit, wordRes[p.unit] || { right: 0, wrong: 0 }, today, changed));
      met.forEach(k => { if (units[k] && !changed.some(c => c.w === k)) applyWord(units, k, wordRes[k], today, changed); });   // older words in a spelling round
    }
    Object.keys(reviewRes).forEach(w => {
      if (units[w] && !changed.some(c => c.w === w)) applyWord(units, w, reviewRes[w], today, changed);
    });

    const stars = num(b.stars, 200), seconds = num(b.seconds, 7200), hints = num(b.hints, 200), wrong = num(b.wrong, 200);
    o.stars += stars;
    bumpStreak(o, today);

    const newBadges = [];
    const give = id => { if (!o.badges.includes(id)) { o.badges.push(id); newBadges.push(id); } };
    (Array.isArray(b.badges) ? b.badges : []).forEach(id => { if (SKILL_FOR[sb].includes(id) && id !== "ace" && id !== "level2") give(id); });
    if (!practice && PLAN.isLevel2(quest.id)) give("level2");
    if (practice) give("practice"); else give(qBadgeId(sb, quest.id));
    if (wrong === 0) give("ace");
    [[3, "streak3"], [7, "streak7"], [14, "streak14"], [30, "streak30"]].forEach(([n, id]) => { if (o.streak.count >= n) give(id); });
    const count = t => Object.keys(units).filter(k => typeOf(k, sb) === t).length, nu = count(sb === "maths" ? "skill" : "word");
    (sb === "maths" ? [[8, "skills8"], [25, "skills25"], [50, "skills50"], [100, "skills100"], [Object.keys(M.SKILLS).length, "skillsAll"]] : [[10, "words10"], [25, "words25"], [50, "words50"], [75, "words75"]]).forEach(([n, id]) => { if (nu >= n) give(id); });
    if (sb === "english") [[12, "places12"], [36, "places36"], [100, "places100"]].forEach(([n, id]) => { if (count("place") >= n) give(id); });
    if (Object.entries(units).some(([k, v]) => v.box >= 5 && ["word", "skill"].includes(typeOf(k, sb)))) give("gold1");
    if (sb === "english") {                                  // discoveries found = distinct finished quests that carry one
      const have = new Set(st.completed.filter(c => recSubj(c) === "english" && !c.practice).map(c => c.quest));
      if (!practice) have.add(quest.id);
      const nd = [...have].filter(id => { const q = quests.find(x => x.id === id); return q && q.discover; }).length;
      [[3, "disc3"], [7, "disc7"]].forEach(([n, id]) => { if (nd >= n) give(id); });
    }

    (Array.isArray(b.created) ? b.created : []).slice(0, 6).forEach(c => {
      if (c && c.text) st.sentences.push({ word: clip(c.word, 30), text: clip(c.text, 700), date: today, quest: quest.id });
    });
    if (st.sentences.length > 200) st.sentences = st.sentences.slice(-200);

    if (firstFinish) {
      if (!Array.isArray(o.finished)) o.finished = [...doneSet(st, sb)];
      o.finished.push(quest.id);
      o.currentQuest = quest.id + 1;                         // carry on from the lesson after the one she just finished
    }

    const ratings = {};
    if (b.ratings && typeof b.ratings === "object") Object.keys(b.ratings).slice(0, 8).forEach(k => { ratings[clip(k, 20)] = clip(b.ratings[k], 8); });
    let log = {};
    try { const s = JSON.stringify(b.log || {}); if (s.length < 3000) log = JSON.parse(s); } catch (e) { /* ignore */ }

    const result = { newBadges, changed, stars: o.stars, streak: streakView(o, today), rank: rankFor(o.badges.length, sb) };
    if (stub.boss && !practice) { result.boss = { chapter: stub.chapter, tier: bossTier(wrong, hints), bridge: wrong >= 6 }; }
    st.completed.push({ sid, subject: sb, practice, tier: result.boss ? result.boss.tier : undefined, quest: quest.id, date: today, ts: Date.now(), seconds, stars, hints, wrong, replay, ratings, log, result });
    if (!st.plan) st.plan = { start: firstDay(st) || today, base: 0 };      // remembered, because the log below is trimmed
    // The session log keeps the last 400. Time and right-first-time counts of older ones are added up first, so the parents page never loses them.
    if (st.completed.length > 400) {
      if (!st.older) st.older = { english: tally([]), maths: tally([]) };
      st.completed.slice(0, -400).forEach(c => { const o = st.older[recSubj(c)], t = tally([c]); Object.keys(t).forEach(k => { o[k] += t[k]; }); });
      st.completed = st.completed.slice(-400);
    }
    return result;
  });
  res.json(out);
}));

app.post("/api/session/rate", wrap(async (req, res) => {
  const sid = clip(req.body && req.body.sid, 40);
  const r = (req.body && req.body.ratings) || {};
  await store.update(st => {
    const rec = st.completed.find(c => c.sid === sid);
    if (!rec) throw httpErr(404, "Unknown session");
    Object.keys(r).slice(0, 8).forEach(k => { rec.ratings[clip(k, 20)] = clip(r[k], 8); });
  });
  res.json({ ok: true });
}));

app.post("/api/coach", wrap(async (req, res) => {
  const q = clip(req.body && req.body.question, 300).trim();
  if (!q) throw httpErr(400, "Ask a question first");
  if (!AI.enabled()) return res.json({ reply: null, reason: "off" });
  const today = validDate(req.body.today) || isoToday();
  const entryId = crypto.randomBytes(4).toString("hex");
  await store.update(st => {
    const counts = st.coach.counts;
    if ((counts[today] || 0) >= COACH_LIMIT) throw httpErr(429, "Hooty is resting for today. Try again tomorrow!");
    counts[today] = (counts[today] || 0) + 1;
    Object.keys(counts).sort().slice(0, -7).forEach(k => delete counts[k]);
    st.coach.log.push({ id: entryId, date: today, t: Date.now(), q });
    if (st.coach.log.length > 100) st.coach.log = st.coach.log.slice(-100);
  });
  let reply = null;
  try { reply = await AI.coachReply(q, req.body.context, subj(req.body.subject)); } catch (e) { console.error("coach error:", e.message); }
  if (reply) await store.update(st => { const e = st.coach.log.find(x => x.id === entryId); if (e) e.a = reply; });
  res.json({ reply, reason: reply ? undefined : "error" });
}));

/* ---------- parent area ---------- */
// Adds up time and first tries over some sessions. Every game that counts questions logs { first, total }: how many she got right
// on the first try, out of how many. Replays are left out of the right-first-time count, because she has seen those questions before.
function tally(list) {
  const t = { seconds: 0, right: 0, asked: 0 };
  list.forEach(c => {
    t.seconds += num(c.seconds, 7200);
    if (c.replay) return;
    Object.values(c.log || {}).forEach(g => {
      const total = num(g && g.total, 50);
      if (!total || !g || typeof g.first !== "number") return;
      t.asked += total; t.right += Math.min(total, num(g.first, 50));
    });
  });
  return t;
}
// Is she on target? The six-month plan is 5 new lessons a week, both subjects together, from the day of her first lesson
// (120 lessons = 24 weeks). Only a first finish of a built-in lesson counts. A parent can start the plan again from today after a break.
const PLAN_WEEK = 5;
const builtInDone = st => SUBJECTS.reduce((n, sb) => n + [...doneSet(st, sb)].filter(id => id >= 1 && id <= PLAN.LESSONS).length, 0);
const firstDay = st => st.completed.filter(c => !c.practice).reduce((m, c) => (!m || c.date < m ? c.date : m), "");
function onTarget(st, today) {
  const total = PLAN.LESSONS * SUBJECTS.length, done = builtInDone(st), plan = st.plan || { start: firstDay(st), base: 0 };
  const out = { perWeek: PLAN_WEEK, done, total, start: plan.start || null, restarted: !!plan.restarted };
  if (!plan.start) return Object.assign(out, { state: "none" });
  if (done >= total) return Object.assign(out, { state: "finished" });
  const days = dayDiff(plan.start, today), since = done - plan.base;
  if (days < 14) return Object.assign(out, { state: "starting" });
  const diff = since - Math.min(total - plan.base, Math.floor(days * PLAN_WEEK / 7));
  return Object.assign(out, { diff, state: diff > 2 ? "ahead" : diff < -2 ? "behind" : "on",
    finish: since > 0 ? addDays(today, Math.ceil((total - done) * days / since)) : null });
}
// The simple parents page: time, lessons, what she has met so far, and easy ways to use it in a chat. No marks and no list of mistakes.
function parentHome(st, today) {
  const isNew = u => { const d = u.first ? dayDiff(u.first, today) : 99; return d >= 0 && d <= 6; };
  const newest = (a, b) => (a.first < b.first ? 1 : a.first > b.first ? -1 : b.lesson - a.lesson);
  const out = {};
  SUBJECTS.forEach(sb => {
    const units = unitsOf(st, sb), meta = unitMeta(st, sb), done = doneSet(st, sb), qs = questsOf(st, sb);
    const lessonOf = {}, storyOf = {};
    qs.forEach(q => (sb === "maths" ? q.skills || [] : (q.words || []).map(w => { storyOf[w.w] = w.line; return w.w; })).forEach(k => { if (!lessonOf[k]) lessonOf[k] = q; }));
    const t = tally(st.completed.filter(c => recSubj(c) === sb)), old = (st.older && st.older[sb]) || tally([]);
    const items = Object.keys(units).filter(k => ["word", "skill"].includes(typeOf(k, sb)) && meta[k]).map(k => {
      const q = lessonOf[k], chat = sb === "maths" ? CHAT.SKILLS[k] || [] : [CHAT.WORDS[k] || storyOf[k]];   // words from quests added in Manage use their own story line
      return { label: meta[k].label, mean: meta[k].mean, first: units[k].first || "", due: units[k].due || "", isNew: isNew(units[k]), lesson: q ? q.id : 0, title: q ? q.title : "", say: chat[0] || "", answer: chat[1] || "" };
    }).sort(newest);
    const week = new Set(st.completed.filter(c => { const d = dayDiff(c.date, today); return recSubj(c) === sb && !c.practice && !c.replay && d >= 0 && d <= 6; }).map(c => c.quest));
    out[sb] = {
      lessonsDone: qs.filter(q => done.has(q.id)).length, lessonsTotal: qs.length,
      minutes: Math.round((t.seconds + old.seconds) / 60), right: t.right + old.right, asked: t.asked + old.asked,
      places: Object.keys(units).filter(k => typeOf(k, sb) === "place").length,
      items, weekLessons: qs.filter(q => week.has(q.id)).map(q => q.title)
    };
  });
  return out;
}
app.get("/api/parent", wrap(async (req, res) => {
  const st = await store.read();
  const quests = C.all(st);
  const today = validDate(req.query.today) || isoToday();       // the page sends the date where she is, so "this week" and the streak match the app
  const eMeta = unitMeta(st, "english"), mMeta = unitMeta(st, "maths");
  const qTitle = (sb, id) => { if (id === 0) return "Practice Time"; const q = questsOf(st, sb).find(x => x.id === id); return q ? q.title : "Quest " + id; };
  const listUnits = (map, meta, sb) => Object.entries(map).map(([w, v]) => ({ subject: sb, w, type: typeOf(w, sb), label: (meta[w] && meta[w].label) || w, box: v.box, lvl: v.lvl || 1, medal: medal(v.box), seen: v.seen, right: v.right, wrong: v.wrong, due: v.due, mean: meta[w] && meta[w].mean }));
  const words = listUnits(st.words, eMeta, "english").concat(listUnits(st.maths.units, mMeta, "maths"));
  const sessions = st.completed.slice(-30).reverse().map(c => ({ subject: recSubj(c), date: c.date, quest: c.quest, title: qTitle(recSubj(c), c.quest), seconds: c.seconds, stars: c.stars, hints: c.hints, wrong: c.wrong, ratings: c.ratings, replay: c.replay }));
  const real = st.completed.filter(c => !c.replay);
  res.json({
    name: st.profile.name,
    home: parentHome(st, today),
    target: onTarget(st, today),
    subjects: SUBJECTS.reduce((acc, sb) => { const o = bag(st, sb); acc[sb] = { stars: o.stars, badges: o.badges.length, streak: streakView(o, today), rank: rankFor(o.badges.length, sb), sessions: st.completed.filter(c => recSubj(c) === sb).length }; return acc; }, {}),
    progress: (() => {
      const out = {};
      SUBJECTS.forEach(sb => {
        const qs = questsOf(st, sb), rec = st.completed.filter(c => recSubj(c) === sb), real = rec.filter(c => !c.practice);
        const week = rec.filter(c => { const d = dayDiff(c.date, today); return d >= 0 && d <= 6; });
        out[sb] = {
          questsDone: (ds => qs.filter(q => ds.has(q.id)).length)(doneSet(st, sb)), questsTotal: qs.length, sessions: rec.length, practice: rec.length - real.length,
          minutes: Math.round(rec.reduce((a, c) => a + c.seconds, 0) / 60),
          lastPlayed: rec.length ? rec[rec.length - 1].date : null,
          daysThisWeek: new Set(week.map(c => c.date)).size, minutesThisWeek: Math.round(week.reduce((a, c) => a + c.seconds, 0) / 60)
        };
      });
      const eq = questsOf(st, "english"), doneIds = doneSet(st, "english");
      const cats = { history: { done: 0, total: 0 }, geography: { done: 0, total: 0 }, didyouknow: { done: 0, total: 0 }, maths: { done: 0, total: 0 } };
      eq.forEach(q => { if (q.discover) { cats[q.discover.cat].total++; if (doneIds.has(q.id)) cats[q.discover.cat].done++; } });
      let right = 0, asked = 0;
      st.completed.forEach(c => { if (recSubj(c) === "english" && !c.practice && c.log && c.log.discover) { right += c.log.discover.first || 0; asked += c.log.discover.total || 0; } });
      out.discoveries = { cats, firstTryRight: right, asked };
      return out;
    })(),
    sessionsTotal: st.completed.length,
    avgMinutes: real.length ? Math.round(real.reduce((a, c) => a + c.seconds, 0) / real.length / 60 * 10) / 10 : 0,
    words, sessions,
    weak: {
      english: shakyOf(st.words, "english").filter(([k]) => typeOf(k, "english") === "word").slice(0, 6).map(([w]) => w),
      maths: shakyOf(st.maths.units, "maths").slice(0, 6).map(([w]) => (M.SKILLS[w] ? M.SKILLS[w].name : w))
    },
    sentences: st.sentences.slice(-30).reverse(),
    coachLog: st.coach.log.slice(-30).reverse(),
    quests: quests.map(q => ({ subject: "english", id: q.id, title: q.title, kind: q.kind, generated: (st.generated || []).some(g => g.id === q.id), done: st.completed.some(c => recSubj(c) === "english" && c.quest === q.id), words: q.words ? q.words.map(w => w.w) : undefined }))
      .concat(M.quests.map(q => ({ subject: "maths", id: q.id, title: q.title, kind: "maths", generated: false, done: st.completed.some(c => recSubj(c) === "maths" && c.quest === q.id), words: q.skills.map(id => M.SKILLS[id].name) }))),
    chapters: { english: PLAN.english, maths: PLAN.maths },
    currentQuest: st.currentQuest, mathsCurrentQuest: st.maths.currentQuest,
    journey: SUBJECTS.reduce((acc, sb) => {
      const recs = st.completed.filter(c => recSubj(c) === sb && !c.practice), doneIds = doneSet(st, sb), nx = nextOf(st, sb);
      acc[sb] = questsOf(st, sb).map((q, i) => {
        const r = recs.filter(c => c.quest === q.id), done = doneIds.has(q.id);
        const isNext = !!nx && nx.id === q.id;
        const tiers = r.map(c => c.tier).filter(Boolean), rank = { gold: 3, silver: 2, bronze: 1 };
        return { n: i + 1, id: q.id, chapter: PLAN.chapterOf(q.id), boss: !!q.boss, tier: tiers.sort((a, b) => rank[b] - rank[a])[0] || null, title: q.title, kind: q.boss ? "boss" : sb === "maths" ? "maths" : q.kind, status: done ? "done" : isNext ? "next" : "later",
          first: r.length ? r[0].date : null, times: r.length, best: r.length ? Math.max(...r.map(c => c.stars || 0)) : 0,
          discover: q.discover ? q.discover.title : null };
      });
      return acc;
    }, {}),
    upcoming: SUBJECTS.reduce((acc, sb) => {
      const doneIds = doneSet(st, sb), nx = nextOf(st, sb), from = nx ? nx.id : 0;
      acc[sb] = questsOf(st, sb).filter(q => !doneIds.has(q.id)).sort((a, b) => ((a.id < from) - (b.id < from)) || a.id - b.id).slice(0, 5).map(q => ({
        id: q.id, title: q.title, kind: q.boss ? "boss" : sb === "maths" ? "maths" : q.kind, emoji: q.emoji || null,
        topics: sb === "maths" ? (q.skills || []).map(id => (M.SKILLS[id] ? M.SKILLS[id].name : id)) : (q.words ? q.words.map(w => w.w) : []),
        places: (q.places || []).map(p => p.name),
        discover: q.discover ? { cat: q.discover.cat, title: q.discover.title, emoji: q.discover.emoji } : null
      }));
      return acc;
    }, {}),
    ai: { enabled: AI.enabled(), coachModel: process.env.COACH_MODEL || "claude-haiku-5-5", genModel: process.env.GEN_MODEL || "claude-sonnet-5-5", coachLimit: COACH_LIMIT },
    dataDir: DATA_DIR
  });
}));

// A whole copy of her progress, to keep somewhere safe. Open like the rest of the progress page (the family code still applies if set).
app.get("/api/parent/backup", wrap(async (req, res) => {
  const st = await store.read();
  res.set("Cache-Control", "no-store");
  res.attachment("ariana-quests-backup-" + isoToday() + ".json");
  res.send(JSON.stringify(st, null, 1));
}));

// Ids for quests added in Manage start at 1001, well clear of the built-in lessons. They never repeat, even after one is removed, so old sessions never point at a different quest.
function nextGenId(st) {
  const ids = C.all(st).map(x => x.id)
    .concat(st.completed.filter(c => recSubj(c) === "english").map(c => +c.quest || 0), [st.genSeq || 0]);
  return Math.max(1000, ...ids) + 1;
}

app.post("/api/parent/generate", parentOnly, wrap(async (req, res) => {
  if (!AI.enabled()) throw httpErr(503, "Set ANTHROPIC_API_KEY on the server to create new quests.");
  const kind = req.body && req.body.kind === "grammar" ? "grammar" : "words";
  const theme = clip(req.body && req.body.theme, 120);
  const focus = clip(req.body && req.body.focus, 200);
  const discoverCat = kind === "words" || kind === "grammar" ? (C.CATS.includes(req.body && req.body.discover) ? req.body.discover : null) : null;
  const st = await store.read();
  const quests = C.all(st);
  const taught = Object.keys(C.wordIndex(quests));
  const example = quests.find(x => x.kind === kind);
  const q = await AI.generateQuest({ kind, theme, focus, taught, example, validate: C.validateQuest, discoverCat });
  await store.update(s => {
    q.id = nextGenId(s);
    s.genSeq = q.id;
    s.generated.push(q);
  });
  res.json({ ok: true, quest: { id: q.id, title: q.title, kind: q.kind, words: q.words ? q.words.map(w => w.w) : undefined } });
}));

app.delete("/api/parent/quest/:id", parentOnly, wrap(async (req, res) => {
  const id = +req.params.id;
  await store.update(st => {
    const i = (st.generated || []).findIndex(g => g.id === id);
    if (i < 0) throw httpErr(404, "Only quests you added can be removed");
    st.generated.splice(i, 1);
  });
  res.json({ ok: true });
}));

// Start the plan again from today, for example after a holiday. Her progress is not touched.
app.post("/api/parent/plan", parentOnly, wrap(async (req, res) => {
  const today = validDate(req.body && req.body.today) || isoToday();
  res.json(await store.update(st => { st.plan = { start: today, base: builtInDone(st), restarted: true }; return onTarget(st, today); }));
}));

app.post("/api/parent/reset", parentOnly, wrap(async (req, res) => {
  if (!req.body || req.body.confirm !== "RESET") throw httpErr(400, "Type RESET to confirm");
  await store.update(st => {
    const keep = st.generated || [], genSeq = st.genSeq || 0;
    const fresh = require("./lib/store").defaults();
    Object.keys(st).forEach(k => delete st[k]);
    Object.assign(st, fresh, { generated: keep, genSeq });
  });
  res.json({ ok: true });
}));

/* ---------- static app ---------- */
app.use(express.static(path.join(__dirname, "public"), {
  extensions: ["html"],
  setHeaders(res, file) {
    if (/sw\.js$/.test(file) || /\.html$/.test(file)) res.setHeader("Cache-Control", "no-cache");
  }
}));
app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

app.use((err, req, res, next) => {          // eslint-disable-line no-unused-vars
  const status = err.status || 500;
  if (!err.status) console.error(err);
  res.status(status).json({ error: status >= 500 ? "Something went wrong" : err.message });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`Word Quest running on port ${PORT} (data: ${DATA_DIR})`));
}
module.exports = { app, store, nextGenId };
