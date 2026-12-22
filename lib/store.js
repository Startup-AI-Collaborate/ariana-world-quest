"use strict";
const fs = require("fs");
const path = require("path");

function defaults() {
  return {
    v: 2,
    profile: { name: "Ariana", created: Date.now() },
    stars: 0,
    badges: [],
    words: {},
    completed: [],
    sentences: [],
    currentQuest: 1,
    streak: { count: 0, last: null, freezes: 1, best: 0 },
    coach: { counts: {}, log: [] },
    generated: [],
    genSeq: 0,                                  // last id given to a quest added in Manage (never reused)
    maths: { currentQuest: 1, units: {} }
  };
}

// Version 2: lessons 31 to 60 arrived. English quests added in Manage used to take ids from 31, so they move to 1031 and up.
function migrate(st) {
  if (!st || (st.v || 1) >= 2) return st;
  const up = id => (Number.isInteger(id) && id > 30 && id < 1000 ? id + 1000 : id);
  const list = a => (Array.isArray(a) ? a : []);
  list(st.generated).forEach(q => { q.id = up(q.id); });
  list(st.completed).forEach(c => {
    if ((c.subject || "english") !== "english") return;
    c.quest = up(c.quest);
    if (c.result && Array.isArray(c.result.newBadges)) c.result.newBadges = c.result.newBadges.map(badge);
  });
  function badge(b) { const m = /^quest:(\d+)$/.exec(b); return m ? "quest:" + up(+m[1]) : b; }
  if (Array.isArray(st.finished)) st.finished = st.finished.map(up);
  list(st.sentences).forEach(s => { s.quest = up(s.quest); });
  if (Array.isArray(st.badges)) st.badges = st.badges.map(badge);
  if (st.genSeq) st.genSeq = up(st.genSeq);
  if (st.currentQuest > 30) st.currentQuest = 31;
  st.v = 2;
  return st;
}

class Store {
  constructor(dir) {
    this.dir = dir;
    fs.mkdirSync(dir, { recursive: true });
    this.file = path.join(dir, "state.json");
    this.prev = path.join(dir, "state.prev.json");     // the copy from before the last save, used if state.json is ever damaged
    this.cache = null;
    this.q = Promise.resolve();
  }
  // Reads one state file. Returns null if it does not exist; throws if it exists but cannot be used.
  _readFile(file) {
    let text;
    try { text = fs.readFileSync(file, "utf8"); } catch (e) { if (e.code === "ENOENT") return null; throw e; }
    const st = JSON.parse(text);
    if (!st || typeof st !== "object" || Array.isArray(st)) throw new Error("state is not an object");
    return st;
  }
  _load() {
    if (this.cache) return this.cache;
    let st = null;
    try { st = this._readFile(this.file); }
    catch (e) {
      // Never overwrite a damaged file: keep it aside so nothing is lost, then fall back to the copy from before the last save.
      const keep = path.join(this.dir, "state.damaged-" + Date.now() + ".json");
      try { fs.copyFileSync(this.file, keep); } catch (x) { /* ignore */ }
      console.error("state.json could not be read (" + e.message + "). Kept a copy at " + keep);
      try { st = this._readFile(this.prev); if (st) console.error("Restored progress from state.prev.json"); }
      catch (x) { console.error("state.prev.json could not be read either (" + x.message + ")"); }
    }
    this.cache = Object.assign(defaults(), migrate(st) || {});
    return this.cache;
  }
  _save() {
    const tmp = this.file + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(this.cache));
    try { if (this._readFile(this.file)) fs.copyFileSync(this.file, this.prev); } catch (e) { /* only keep a good copy */ }
    fs.renameSync(tmp, this.file);
  }
  // read-only snapshot
  read() {
    const p = this.q.then(() => JSON.parse(JSON.stringify(this._load())));
    this.q = p.catch(() => {});
    return p;
  }
  // serialised read-modify-write; if fn throws, changes are rolled back
  update(fn) {
    const p = this.q.then(async () => {
      const st = this._load();
      const backup = JSON.stringify(st);
      try {
        const out = await fn(st);
        this._save();
        return out;
      } catch (e) {
        this.cache = JSON.parse(backup);
        throw e;
      }
    });
    this.q = p.catch(() => {});
    return p;
  }
}

module.exports = { Store, defaults, migrate };
