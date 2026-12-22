(function () {
"use strict";
const $ = s => document.querySelector(s);
const root = $("#root");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
let PASS = (function () { try { return sessionStorage.getItem("wq_parent") || ""; } catch (e) { return ""; } })();  // only used if the server sets an optional passcode for changes
let tt;
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 3000); }

async function api(path, opts) {
  opts = opts || {};
  const headers = Object.assign({ "Content-Type": "application/json", "x-parent": PASS }, opts.headers || {});
  const access = lsGet("wq_access"); if (access) headers["x-access"] = access;
  const r = await fetch(path, Object.assign({}, opts, { headers }));
  let j = {}; try { j = await r.json(); } catch (e) { /* ignore */ }
  if (!r.ok) throw Object.assign(new Error(j.error || "Error " + r.status), { status: r.status });
  return j;
}

async function change(path, opts) {
  try { return await api(path, opts); }
  catch (e) {
    if (e.status !== 401) throw e;
    const pw = prompt("This server asks for a passcode to make changes:");
    if (!pw) throw e;
    PASS = pw; try { sessionStorage.setItem("wq_parent", PASS); } catch (x) { /* ignore */ }
    return api(path, opts);
  }
}

const medalIcon = { bronze: "🥉", silver: "🥈", gold: "🥇" };
const mins = s => (s / 60).toFixed(1) + " min";

function today() {                                            // the date on this device, the same way the app does it
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

/* ---------- the simple parents page: time, lessons, and what she has learned so far, ready to use in a chat ---------- */
const NAMES = { english: "Love English", maths: "Money Maths" };
const timeText = m => (m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " min" : ""));
const count = (n, one, many) => n + " " + (n === 1 ? one : many);
// a broad idea only, and only once there is enough to go on
function rightText(x) {
  if (x.asked < 10) return "";
  const n = Math.round(10 * x.right / x.asked);
  return n >= 10 ? "Nearly all right first time" : n < 1 ? "" : "About " + n + " in 10 right first time";
}
// One gentle line: is she on target? No score and no red.
function targetHTML(t) {
  const n = Math.abs(t.diff || 0), month = t.finish ? new Date(t.finish + "T12:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : "";
  const pace = month ? "At this pace she finishes around " + month + "." : "";
  let head = "", text = "";
  if (t.state === "starting") { head = "Just getting started"; text = "It’s too early to say how the pace is going."; }
  else if (t.state === "ahead") { head = "Ahead by " + n + " lessons"; text = pace; }
  else if (t.state === "on") { head = "Right on track"; text = pace; }
  else if (t.state === "behind") {
    const extra = Math.ceil(n / 8), weeks = Math.ceil(n / extra);
    head = n + " lessons to catch up"; text = (extra === 1 ? "One extra lesson" : extra + " extra lessons") + " a week for about " + weeks + " weeks would do it.";
  } else if (t.state === "finished") { head = "All " + t.total + " lessons finished!"; text = "Practice keeps it all fresh."; }
  else return "";
  const since = t.restarted ? ", counted from " + new Date(t.start + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : "";
  return '<div class="ptarget"><b>' + head + "</b><span>" + text + '</span><span class="small">The plan is ' + t.perWeek + " new lessons a week, in any mix" + since + ".</span>" +
    (t.state === "behind" ? '<button class="mini" id="replan">Start the plan again from today</button>' : "") + "</div>";
}
function renderHome(d) {
  const FIRST = { english: 3, maths: 2 }, GROUPS = 4, CHIPS = 8;
  const el = document.createElement("div"); el.className = "phome";
  const day = Math.floor(Date.parse(today() + "T00:00:00Z") / 864e5);
  const block = sb => {
    const x = d.home[sb], n = x.items.length, right = rightText(x);
    return '<div class="pblock ' + sb + '"><b>' + NAMES[sb] + '</b><strong>' + timeText(x.minutes) + '</strong><span>' + x.lessonsDone + " of " + x.lessonsTotal + " lessons</span><span>" +
      (sb === "maths" ? count(n, "skill", "skills") : count(n, "word", "words") + (x.places ? ", " + count(x.places, "place", "places") : "")) + "</span>" + (right ? "<span>" + right + "</span>" : "") + "</div>";
  };
  // This week's new ones, starting from a different one each day. In a week with none, older ones that are due to come back.
  const pick = sb => {
    const all = d.home[sb].items, fresh = all.filter(i => i.isNew), size = FIRST[sb];
    if (fresh.length) { const at = fresh.length > size ? (day * size) % fresh.length : 0; return { fresh: true, list: fresh.slice(at).concat(fresh.slice(0, at)) }; }
    return { fresh: false, list: all.slice().sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0)).slice(0, size) };
  };
  const card = i => '<div class="psay"><b>' + esc(i.label) + "</b><span>" + esc(i.mean) + "</span>" + (i.say ? "<p>" + (/^[“"]/.test(i.say) ? esc(i.say) : "“" + esc(i.say) + "”") + "</p>" : "") + (i.answer ? "<span>Answer: " + esc(i.answer) + "</span>" : "") + "</div>";
  const chat = (sb, title) => {
    const p = pick(sb), x = d.home[sb], size = FIRST[sb], rest = p.list.slice(size), thing = sb === "maths" ? "skill" : "word";
    let note = "";
    if (!x.items.length) note = "Her first " + thing + "s will show up here after her first lesson.";
    else if (!p.fresh) note = "No new " + thing + "s this week" + (x.weekLessons.length ? " (she did " + x.weekLessons.join(", ") + ")" : "") + ", so here are some from before.";
    return '<section class="pchat ' + sb + '"><h3>' + title + "</h3>" + (note ? "<p>" + esc(note) + "</p>" : "") + p.list.slice(0, size).map(card).join("") +
      (rest.length ? '<div class="pmore" hidden>' + rest.map(card).join("") + '</div><button class="btn" data-more>' + rest.length + " more from this week</button>" : "") + "</section>";
  };
  const chip = (sb, i) => '<button class="pchip" aria-pressed="false" data-sb="' + sb + '" data-i="' + d.home[sb].items.indexOf(i) + '">' + esc(i.label) + "</button>";
  const more = (html, label) => '<div class="pmore" hidden>' + html + '</div><button class="mini" data-more>' + label + "</button>";
  const words = () => {
    const groups = [];
    d.home.english.items.forEach(i => { let g = groups.find(x => x.lesson === i.lesson); if (!g) groups.push(g = { lesson: i.lesson, title: i.title, list: [] }); g.list.push(i); });
    if (!groups.length) return "";
    const show = gs => gs.map(g => '<div class="small">' + esc(g.title) + '</div><div class="pchips">' + g.list.map(i => chip("english", i)).join("") + "</div>").join("");
    const rest = groups.slice(GROUPS), n = rest.reduce((a, g) => a + g.list.length, 0);
    return '<section class="plist"><h3>Her words so far</h3><p class="tiny" data-mean="english" aria-live="polite">Tap a word to see what it means.</p>' + show(groups.slice(0, GROUPS)) + (n ? more(show(rest), "Show " + n + " earlier words") : "") + "</section>";
  };
  const maths = () => {
    const l = d.home.maths.items; if (!l.length) return "";
    const show = a => '<div class="pchips">' + a.map(i => chip("maths", i)).join("") + "</div>", rest = l.slice(CHIPS);
    return '<section class="plist"><h3>Her maths so far</h3><p class="tiny" data-mean="maths" aria-live="polite">Tap a skill to see what it means.</p>' + show(l.slice(0, CHIPS)) + (rest.length ? more(show(rest), "Show " + count(rest.length, "earlier skill", "earlier skills")) : "") + "</section>";
  };
  const e = d.home.english, m = d.home.maths, lessons = e.lessonsDone + m.lessonsDone, mins = e.minutes + m.minutes;
  el.innerHTML = "<h2>" + esc(d.name) + ' so far</h2><p class="plead">' + (lessons || mins ? count(lessons, "lesson", "lessons") + ", about <b>" + timeText(mins) + "</b> of learning." : "No lessons finished yet. This page fills up as she plays.") + "</p>" + targetHTML(d.target) +
    '<div class="pblocks">' + block("english") + block("maths") + "</div>" + '<div class="pcols">' + chat("english", "Words to use in a chat") + chat("maths", "Maths to try together") + words() + maths() + "</div>" +
    '<p><a href="#detail">See every lesson and detail</a></p>';
  [].forEach.call(el.querySelectorAll("[data-more]"), b => { b.onclick = () => { b.previousElementSibling.hidden = false; b.remove(); }; });
  [].forEach.call(el.querySelectorAll(".pchip"), b => { b.onclick = () => {
    const i = d.home[b.dataset.sb].items[+b.dataset.i];
    [].forEach.call(el.querySelectorAll('.pchip[data-sb="' + b.dataset.sb + '"]'), c => c.setAttribute("aria-pressed", c === b ? "true" : "false"));
    el.querySelector('[data-mean="' + b.dataset.sb + '"]').innerHTML = "<b>" + esc(i.label) + "</b>: " + esc(i.mean);
  }; });
  const rp = el.querySelector("#replan");
  if (rp) rp.onclick = async () => {
    if (!confirm("Start the plan again from today? Handy after a holiday. Her lessons and words stay as they are.")) return;
    try { await change("/api/parent/plan", { method: "POST", body: JSON.stringify({ today: today() }) }); toast("The plan starts from today"); load(); } catch (e) { toast(e.message); }
  };
  root.innerHTML = ""; root.appendChild(el);
}
addEventListener("hashchange", () => { load(); window.scrollTo(0, 0); });

async function load() {
  let d;
  try { d = await api("/api/parent?today=" + today()); }
  catch (e) { root.innerHTML = '<div class="card"><p>' + esc(e.message) + "</p></div>"; return; }

  if (location.hash !== "#detail") { renderHome(d); return; }

  const struggling = d.words.filter(w => w.wrong > w.right || (w.box === 1 && w.seen > 1)).sort((a, b) => b.wrong - a.wrong);
  const counts = { bronze: 0, silver: 0, gold: 0 }; d.words.forEach(w => counts[w.medal]++);
  const ico = sb => (sb === "maths" ? "💰" : "📚");

  const pr = d.progress, bar = (a, b) => '<div class="bar" style="margin:6px 0 8px"><i style="width:' + Math.round(100 * a / Math.max(1, b)) + '%"></i></div>';
  const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");
  const CATN = { history: "📜 History", geography: "🌍 Geography", didyouknow: "💡 Did you know", maths: "🔢 Maths magic" };
  const dc = pr.discoveries, pct = dc.asked ? Math.round(100 * dc.firstTryRight / dc.asked) : null;
  const progressCard = '<div class="card"><h3>Lessons finished</h3>' +
    ['english', 'maths'].map(sb => { const p = pr[sb]; return '<div class="qa"><b>' + (sb === "maths" ? "Money Maths" : "Love English") + '</b><br>' + '<b>' + p.questsDone + ' of ' + p.questsTotal + '</b> lessons finished' + bar(p.questsDone, p.questsTotal) +
      'This week: ' + plural(p.daysThisWeek, "day") + ', ' + p.minutesThisWeek + ' min<br>All time: ' + plural(p.sessions, "session") + ', ' + p.minutes + ' min' + (p.practice ? ' (' + p.practice + ' practice)' : '') + '<br>Last played: ' + esc(p.lastPlayed ? new Date(p.lastPlayed + "T12:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : 'not yet') + '</div>'; }).join('') +
    '<p style="margin:12px 0 4px"><b>🔭 Discoveries in Love English</b></p>' +
    Object.keys(CATN).map(k => '<div>' + CATN[k] + ': <b>' + dc.cats[k].done + ' of ' + dc.cats[k].total + '</b>' + bar(dc.cats[k].done, dc.cats[k].total) + '</div>').join('') +
    '<p class="tiny" style="margin:6px 0 0">Discovery questions right on the first try: ' + (pct === null ? 'none yet' : dc.firstTryRight + ' of ' + dc.asked + ' (' + pct + '%)') + '</p></div>';
  const KIND = { words: "Words", grammar: "Grammar", maths: "Real-world maths", boss: "👑 Boss Quest" };
  const upCard = '<div class="card"><h3>Coming up next</h3>' + ['english', 'maths'].map(sb => {
    const u = d.upcoming[sb];
    return '<div class="qa"><b>' + (sb === "maths" ? "Money Maths" : "Love English") + '</b><br>' + (u.length
      ? u.map((q, i) => '<p style="margin:8px 0 0">' + (i === 0 ? '👉 <b>Next: ' : '<span class="small">Then:</span> <b>') + esc(q.title) + '</b> <span class="small">(' + (KIND[q.kind] || q.kind) + ')</span>' +
        (q.topics.length ? '<br><span class="small">' + (sb === "maths" ? "Skills: " : "Words: ") + esc(q.topics.slice(0, 6).join(", ")) + '</span>' : '') +
        ((q.places || []).length ? '<br><span class="small">Places: ' + esc(q.places.join(", ")) + '</span>' : '') +
        (q.discover ? '<br><span class="small">' + esc(q.discover.emoji || "🔭") + ' Discovery: ' + esc(q.discover.title) + '</span>' : '') + '</p>').join('')
      : '<p class="tiny">All lessons finished! Practice quests keep the skills fresh.</p>') + '</div>';
  }).join('') + '</div>';
  const jCard = ['english', 'maths'].map(sb => { const j = d.journey[sb], dn = j.filter(x => x.status === "done").length;
    return '<div class="card"><h3>' + (sb === "maths" ? "Money Maths" : "Love English") + ' · ' + dn + ' of ' + j.length + ' done</h3>' + bar(dn, j.length) +
      j.map(x => (x.chapter && (x.n - 1) % 6 === 0 && d.chapters ? '<p style="margin:16px 0 2px"><b>' + esc(d.chapters[sb][x.chapter - 1].emoji + " Chapter " + x.chapter + ": " + d.chapters[sb][x.chapter - 1].title) + '</b></p>' : '') + '<p style="margin:8px 0 0">' + (x.status === "done" ? "✅" : x.status === "next" ? "👉" : "⚪") + ' <b>' + x.n + '. ' + esc(x.title) + '</b> <span class="small">(' + (KIND[x.kind] || x.kind) + ')</span>' +
        (x.status === "done" ? '<br><span class="small">Finished ' + esc(x.first) + ' · ⭐ ' + x.best + (x.tier ? ' · ' + ({ gold: "🥇", silver: "🥈", bronze: "🥉" })[x.tier] + ' Boss result' : '') + (x.times > 1 ? ' · played ' + x.times + ' times' : '') + '</span>' : x.status === "next" ? '<br><span class="small">Next up</span>' : '') +
        (x.discover ? '<br><span class="small">🔭 ' + esc(x.discover) + '</span>' : '') + '</p>').join('') + '</div>'; }).join('');
  const html = '<!--T:next-->' + upCard + '<!--T:journey-->' + jCard + '<!--T:progress-->' + progressCard +
    '<div class="card"><h3>' + esc(d.name) + ' at a glance</h3><p class="tiny">Each subject keeps its own stars, streak, rank and badges. Average session: ' + d.avgMinutes + ' min.</p>' +
    ['english', 'maths'].map(sb => { const x = d.subjects[sb]; return '<div class="qa"><b>' + (sb === "maths" ? "Money Maths" : "Love English") + '</b><br>' + x.sessions + ' sessions · ⭐ ' + x.stars + ' · 🔥 ' + x.streak.count + '-day streak (best ' + x.streak.best + ', ' + x.streak.freezes + ' freeze' + (x.streak.freezes === 1 ? '' : 's') + ' left) · ' + esc(x.rank.icon + ' ' + x.rank.title) + ' · ' + x.badges + ' badges</div>'; }).join('') +
    '<p class="tiny" style="margin-top:10px">' + d.words.length + ' words, places and skills collected (' + counts.gold + ' gold, ' + counts.silver + ' silver, ' + counts.bronze + ' bronze)</p></div>' +

    '<!--T:work--><div class="card"><h3>Words, places and skills that need another look</h3>' + (struggling.length
      ? '<div class="scroll"><table><tr><th>What</th><th>Right</th><th>Wrong</th><th>Next review</th></tr>' + struggling.map(w => "<tr><td>" + ico(w.subject) + " <b>" + esc(w.label || w.w) + "</b>" + (w.subject === "maths" ? " <span class=\"small\">Level " + (w.lvl || 1) + "</span>" : "") + "<br><span class=\"small\">" + esc(w.mean || "") + "</span></td><td>" + w.right + '</td><td class="warn">' + w.wrong + "</td><td>" + esc(w.due) + "</td></tr>").join("") + "</table></div>"
      : '<p class="tiny">Nothing yet. Words show up here when she gets them wrong more often than right.</p>') + "</div>" +

    '<div class="card"><h3>Recent sessions</h3>' + (d.sessions.length
      ? '<div class="scroll"><table><tr><th>Date</th><th>Quest</th><th>Time</th><th>⭐</th><th>Hints</th><th>Wrong</th><th>Her ratings</th></tr>' + d.sessions.map(s => "<tr><td>" + esc(s.date) + "</td><td>" + ico(s.subject) + " " + (s.quest > 1000 ? "Extra " + (s.quest - 1000) : s.quest) + " · " + esc(s.title) + (s.replay ? " (replay)" : "") + "</td><td>" + mins(s.seconds) + "</td><td>" + s.stars + "</td><td>" + s.hints + "</td><td>" + s.wrong + "</td><td>" + esc(Object.keys(s.ratings || {}).map(k => k + " " + s.ratings[k]).join("  ")) + "</td></tr>").join("") + "</table></div>"
      : '<p class="tiny">No sessions yet.</p>') + "</div>" +

    '<div class="card"><h3>Sentences and shop results she made</h3>' + (d.sentences.length ? d.sentences.map(s => "<p>“" + esc(s.text) + "” <span class=\"small\">(" + esc(s.word) + ", " + esc(s.date) + ")</span></p>").join("") : '<p class="tiny">None yet.</p>') + "</div>" +

    '<div class="card"><h3>Questions she asked Hooty</h3>' + (d.coachLog.length ? d.coachLog.map(c => '<div class="qa"><b>' + esc(c.q) + '</b><br><span class="small">' + esc(c.date) + "</span><br>" + esc(c.a || "(no answer)") + "</div>").join("") : '<p class="tiny">' + (d.ai.enabled ? "None yet." : "Live Hooty is off. Add ANTHROPIC_API_KEY on the server to switch it on.") + "</p>") + "</div>" +

    '<!--T:manage-->' +
    '<div class="card"><h3>Quests (' + d.quests.length + ')</h3>' + d.quests.map(q => '<p>' + (q.done ? "✓ " : "") + ico(q.subject) + " <b>" + (q.id > 1000 ? "Extra " + (q.id - 1000) : q.id) + " · " + esc(q.title) + "</b> <span class=\"small\">" + (q.kind === "grammar" ? "grammar" : esc((q.words || []).join(", "))) + "</span>" +
      (q.generated ? ' <button class="mini" data-del="' + q.id + '">Remove</button>' : "") + "</p>").join("") + "</div>" +

    '<div class="card"><h3>Add a new quest</h3>' + (d.ai.enabled
      ? '<p class="tiny">Claude writes a fresh quest in the same format. It takes about a minute. The new quest goes to the end of the map.</p><label class="small" for="gk">Type</label><select class="field" id="gk"><option value="words">Word quest (4 new words)</option><option value="grammar">Grammar quest</option></select>' +
        '<label class="small" for="gd" style="display:block;margin-top:10px">Discovery to include</label><select class="field" id="gd"><option value="none">None</option><option value="history">History</option><option value="geography">Geography</option><option value="didyouknow">Did you know?</option></select>' +
        '<label class="small" for="gt" style="display:block;margin-top:10px">Theme or setting (optional)</label><input class="field" id="gt" maxlength="120" placeholder="e.g. a trip to the zoo, Holi, a rainy cricket match">' +
        '<label class="small" for="gf" style="display:block;margin-top:10px">Anything to focus on (optional)</label><input class="field" id="gf" maxlength="200" placeholder="e.g. words about feelings, or the past tense">' +
        (d.weak.english.length ? '<p style="margin:8px 0 0"><button class="mini" id="useWeak">Use her tricky words</button></p>' : '') + '<div class="actions" style="margin-top:12px"><button class="btn" id="gen">Create quest</button></div><p class="tiny" id="genMsg" aria-live="polite"></p>'
      : '<p class="tiny">Add ANTHROPIC_API_KEY on the server to create new quests with Claude.</p>') + "</div>" +

    '<div class="card"><h3>Settings</h3><p class="tiny">Live Hooty: ' + (d.ai.enabled ? "on (" + esc(d.ai.coachModel) + ", up to " + d.ai.coachLimit + " questions a day)" : "off") + '<br>Data folder: ' + esc(d.dataDir) + '</p>' +
    '<p class="small" style="margin:10px 0 0">Keep a copy of all her progress (download it now and then and save it somewhere safe):</p><div class="actions" style="margin:8px 0 14px"><button class="btn alt" id="bkGo">Download a backup</button></div>' +
    '<label class="small" for="rs">Reset all progress (stars, words, badges). Type RESET:</label><input class="field" id="rs" placeholder="RESET"><div class="actions" style="margin-top:12px"><button class="btn alt" id="rsGo">Reset progress</button></div></div>';
  const parts = html.split(/<!--T:(\w+)-->/); const panes = {};
  for (let i = 1; i < parts.length; i += 2) panes[parts[i]] = parts[i + 1];
  const TABS = [["next", "Next up"], ["journey", "All lessons"], ["progress", "Progress"], ["work", "Her work"], ["manage", "Manage"]];
  let cur = lsGet("wq_ptab"); if (!panes[cur]) cur = "next";
  const show = k => {
    cur = k; try { localStorage.setItem("wq_ptab", k); } catch (e) { /* ignore */ }
    [].forEach.call(root.querySelectorAll("[data-tab]"), b => b.classList.toggle("on", b.dataset.tab === k));
    [].forEach.call(root.querySelectorAll("[data-pane]"), s => { s.hidden = s.dataset.pane !== k; });
  };
  root.innerHTML = '<p><a href="#">← Short version for parents</a></p><h2>Progress &amp; coming up</h2><div class="ptabs" role="tablist">' + TABS.map(t => '<button class="ptab" role="tab" data-tab="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>' +
    TABS.map(t => '<section data-pane="' + t[0] + '">' + panes[t[0]] + '</section>').join('');
  [].forEach.call(root.querySelectorAll("[data-tab]"), b => { b.onclick = () => { show(b.dataset.tab); window.scrollTo(0, 0); }; });
  show(cur);

  [].forEach.call(root.querySelectorAll("[data-del]"), b => { b.onclick = async () => {
    if (!confirm("Remove this quest?")) return;
    try { await change("/api/parent/quest/" + b.dataset.del, { method: "DELETE" }); toast("Removed"); load(); } catch (e) { toast(e.message); }
  }; });
  const uw = $("#useWeak");
  if (uw) uw.onclick = () => { $("#gk").value = "words"; $("#gf").value = "She finds these words tricky: " + d.weak.english.join(", ") + ". Choose new words of a similar kind, in everyday situations, so those ideas get more practice."; };
  const gen = $("#gen");
  if (gen) gen.onclick = async () => {
    if (!confirm("Create a new quest? This uses your Anthropic credits.")) return;
    gen.disabled = true; $("#genMsg").textContent = "Writing your quest… this takes up to a minute.";
    try {
      const r = await change("/api/parent/generate", { method: "POST", body: JSON.stringify({ kind: $("#gk").value, theme: $("#gt").value, focus: $("#gf").value, discover: $("#gd").value }) });
      toast("Added: " + r.quest.title); load();
    } catch (e) { $("#genMsg").textContent = e.message; gen.disabled = false; }
  };
  $("#bkGo").onclick = async () => {
    try {
      const headers = {}; const access = lsGet("wq_access"); if (access) headers["x-access"] = access;
      const r = await fetch("/api/parent/backup", { headers });
      if (!r.ok) throw new Error("Error " + r.status);
      const name = ((r.headers.get("content-disposition") || "").match(/filename="?([^";]+)"?/) || [])[1] || "ariana-quests-backup.json";
      const url = URL.createObjectURL(await r.blob()), a = document.createElement("a");
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast("Backup downloaded");
    } catch (e) { toast("Could not download the backup: " + e.message); }
  };
  $("#rsGo").onclick = async () => {
    try { await change("/api/parent/reset", { method: "POST", body: JSON.stringify({ confirm: $("#rs").value }) }); toast("Progress reset"); load(); } catch (e) { toast(e.message); }
  };
}

load();
})();
