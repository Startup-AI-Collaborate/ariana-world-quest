"use strict";
// The store must never throw away her progress: a damaged state.json is kept aside and the last good copy is used.
const os = require("os"), fs = require("fs"), path = require("path");
const { Store } = require("../lib/store");

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL:", m); } else console.log("ok  :", m); };

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wq-store-"));
  const file = path.join(dir, "state.json");
  const quiet = console.error; console.error = () => {};
  try {
    let s = new Store(dir);
    await s.update(st => { st.stars = 5; });
    await s.update(st => { st.stars = 7; });
    ok(JSON.parse(fs.readFileSync(file, "utf8")).stars === 7, "saves progress");
    ok(JSON.parse(fs.readFileSync(path.join(dir, "state.prev.json"), "utf8")).stars === 5, "keeps the copy from before the last save");

    const bad = '{"stars": 7, "broken';
    fs.writeFileSync(file, bad);
    s = new Store(dir);
    const st = await s.read();
    ok(st.stars === 5, "a damaged state.json falls back to the last good copy");
    const kept = fs.readdirSync(dir).filter(f => f.startsWith("state.damaged-"));
    ok(kept.length === 1 && fs.readFileSync(path.join(dir, kept[0]), "utf8") === bad, "the damaged file is kept aside, not deleted");
    await s.update(x => { x.stars += 1; });
    ok(JSON.parse(fs.readFileSync(file, "utf8")).stars === 6, "carries on from the restored progress");
    ok(JSON.parse(fs.readFileSync(path.join(dir, "state.prev.json"), "utf8")).stars === 5, "a damaged file never replaces the good copy");

    const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), "wq-store-"));
    s = new Store(dir2);
    ok((await s.read()).stars === 0, "first run starts fresh");
  } catch (e) { fails++; quiet("ERROR", e); }
  console.error = quiet;
  console.log(fails ? `\n${fails} FAILED` : "\nStore good");
  process.exit(fails ? 1 : 0);
})();
