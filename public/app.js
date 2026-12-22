(function () {
"use strict";

/* =====================================================================
   Ariana’s Word Quest: client app
   Screens: home, quest map, word vault, badges, quest runner, report
   ===================================================================== */

const $ = s => document.querySelector(s);
const stage = $("#stage");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = s => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } };
function today() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

let APP = { state: null };
let S = null;                    // current quest session
let SUBJECT = "english";
const META = {
  english: { name: "Love English", coach: "Hooty", emoji: "📚", quest: "Word quest" },
  maths:   { name: "Money Maths", coach: "Penny", emoji: "💰", quest: "Maths quest" }
};
const M = window.MATHS;
// how hard Money Maths numbers are for each skill (1-3). The server raises it after clean days and lowers it after a rough one.
const lvlOf = id => { const w = ((APP.state && APP.state.words) || []).filter(x => x.w === id)[0]; if (w) return w.lvl || 1; const u = ((S && S.q.units) || []).filter(x => x.id === id)[0]; return (u && u.lvl0) || 1; };
let sound = true;
let ACCESS = lsGet("wq_access") || "";

/* ---------- api ---------- */
async function api(path, opts) {
  opts = opts || {};
  const headers = Object.assign({ "Content-Type": "application/json" }, opts.headers || {});
  if (ACCESS) headers["x-access"] = ACCESS;
  const r = await fetch(path, Object.assign({}, opts, { headers }));
  if (!r.ok) {
    let msg = "http " + r.status;
    try { const j = await r.json(); if (j && j.error) msg = j.error; } catch (e) { /* ignore */ }
    throw Object.assign(new Error(msg), { status: r.status, auth: r.status === 401 });
  }
  return r.json();
}
const pend = () => { try { return JSON.parse(lsGet("wq_pending") || "[]"); } catch (e) { return []; } };
const setPend = a => lsSet("wq_pending", JSON.stringify(a));
async function flushPending() {
  const a = pend(); if (!a.length) return;
  const left = [];
  for (const p of a) {
    try { await api("/api/session", { method: "POST", body: JSON.stringify(p) }); }
    catch (e) { if (e.auth) throw e; if (!(e.status >= 400 && e.status < 500 && e.status !== 429)) left.push(p); }
  }
  setPend(left);
}

/* ---------- sound + voice ---------- */
let ac = null;
function tone(freqs, dur) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime;
    freqs.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * dur);
      g.gain.exponentialRampToValueAtTime(0.18, t + i * dur + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * dur + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(t + i * dur); o.stop(t + i * dur + dur + 0.05);
    });
  } catch (e) { /* ignore */ }
}
const good = () => tone([660, 880], 0.12);
const oops = () => tone([300, 240], 0.14);
const fanfare = () => tone([523, 659, 784, 1046], 0.14);

let voice = null;
function pickVoice() {
  try {
    const v = window.speechSynthesis.getVoices();
    voice = v.find(x => /en[-_]IN/i.test(x.lang)) || v.find(x => /^en[-_]GB/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null;
  } catch (e) { /* ignore */ }
}
try { pickVoice(); window.speechSynthesis.onvoiceschanged = pickVoice; } catch (e) { /* ignore */ }
function speak(t, rate, twice) {
  try {
    const ss = window.speechSynthesis; ss.cancel();
    const mk = r => { const u = new SpeechSynthesisUtterance(t); if (voice) { u.voice = voice; u.lang = voice.lang; } u.rate = r; return u; };
    ss.speak(mk(rate || 0.92));
    if (twice) ss.speak(mk(1));
  } catch (e) { /* ignore */ }
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen(cb) {
  if (!SR) { cb({ err: "unsupported" }); return; }
  const r = new SR(); let done = false;
  r.lang = "en-IN"; r.maxAlternatives = 5; r.interimResults = false;
  r.onresult = e => { done = true; const alts = []; for (let i = 0; i < e.results[0].length; i++) alts.push(e.results[0][i].transcript.toLowerCase()); cb({ heard: alts }); };
  r.onerror = e => { if (done) return; done = true; cb({ err: e.error || "error" }); };
  r.onend = () => { if (!done) { done = true; cb({ err: "nospeech" }); } };
  try { r.start(); } catch (e) { cb({ err: "error" }); }
}
const norm = t => t.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
function heardMatch(target, alts) {
  const tw = norm(target);
  return alts.some(a => {
    const aw = norm(a);
    if (tw.length === 1) return aw.some(x => x.indexOf(tw[0]) > -1);
    let hit = 0; tw.forEach(w => { if (aw.indexOf(w) > -1) hit++; });
    return hit / tw.length >= 0.7;
  });
}

/* ---------- little UI helpers ---------- */
function shake(el) { if (!el) return; el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }
let tt;
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2800); }
function burst() {
  const col = ["#FFD23F", "#1E2A8A", "#0B6E4F", "#111111", "#FFD23F"];
  for (let i = 0; i < 16; i++) {
    const s = document.createElement("span"); s.className = "fx"; s.style.background = col[i % col.length];
    s.style.setProperty("--dx", (Math.random() * 320 - 160) + "px");
    s.style.setProperty("--dy", (-Math.random() * 260 - 40) + "px");
    s.style.setProperty("--r", (Math.random() * 360 - 180) + "deg");
    document.body.appendChild(s); setTimeout(() => s.remove(), 1200);
  }
}
function setStars(n) { $("#stars").textContent = "★ " + n; }
function addStars(n) { S.stars += n; setStars(S.stars); }
function badge(id) {
  if (!S || S.badges.includes(id)) return;
  S.badges.push(id);
  if (!APP.state.badges.includes(id)) {
    const b = APP.state.badgeCatalog[id] || { icon: "🏅", name: id };
    toast(b.icon + " New badge: " + b.name); fanfare();
  }
}

/* ---------- Poster look: line icons and the coach stickers ---------- */
const ICONS = {
  sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h1.5M3 12h1.5M3 18h1.5"/>',
  vault: '<path d="M4 4h16v16H4z"/><circle cx="12" cy="12" r="3.5"/><path d="M12 4v4.5M12 15.5V20"/>',
  book: '<path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/>',
  badge: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  back: '<path d="M20 12H5M11 6l-6 6 6 6"/>'
};
const icon = n => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + "</svg>";
const STICKER = {
  english: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M18 34l8-20 14 14h20l14-14 8 20v32a32 32 0 0 1-64 0z" fill="#FFD23F"/><circle cx="38" cy="48" r="11" fill="#FFFFFF"/><circle cx="62" cy="48" r="11" fill="#FFFFFF"/><circle cx="40" cy="49" r="5" fill="#111111"/><circle cx="60" cy="49" r="5" fill="#111111"/><path d="M45 62h10l-5 8z" fill="#111111"/></svg>',
  maths: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 42l-4-24 20 13zM78 42l4-24-20 13z" fill="#FFD23F"/><ellipse cx="50" cy="60" rx="38" ry="31" fill="#FFD23F"/><rect x="40" y="32" width="20" height="5" fill="#111111"/><circle cx="37" cy="51" r="8" fill="#FFFFFF"/><circle cx="63" cy="51" r="8" fill="#FFFFFF"/><circle cx="38" cy="52" r="4" fill="#111111"/><circle cx="62" cy="52" r="4" fill="#111111"/><ellipse cx="50" cy="71" rx="14" ry="9.5" fill="#111111"/><ellipse cx="45" cy="71" rx="2.6" ry="3.6" fill="#FFD23F"/><ellipse cx="55" cy="71" rx="2.6" ry="3.6" fill="#FFD23F"/></svg>'
};
const two = n => (n > EXTRA ? "+" + (n - EXTRA) : (n < 10 ? "0" : "") + n);
// quests a parent adds in Manage have ids above 1000 and are shown as "Extra 1", "Extra 2" ...
const EXTRA = 1000;
const lessonNo = id => (id > EXTRA ? "Extra " + (id - EXTRA) : "Lesson " + id);

/* ---------- Hooty the coach ---------- */
let hintList = [], hintI = 0;
function say(msg, hints) {
  $("#bubbleText").textContent = msg;
  if (Array.isArray(hints)) { hintList = hints; hintI = 0; }
  $("#helpBtn").hidden = !hintList.length;
  const o = $("#mascot"); o.classList.remove("hop"); void o.offsetWidth; o.classList.add("hop");
}
$("#helpBtn").onclick = () => {
  if (!hintList.length) return;
  $("#bubbleText").textContent = hintList[Math.min(hintI, hintList.length - 1)];
  hintI++; if (S) S.hints++;
};
$("#hearBtn").onclick = () => speak($("#bubbleText").textContent);
const sndIcon = () => { $("#snd").innerHTML = icon(sound ? "sound" : "mute"); };
$("#snd").onclick = function () { sound = !sound; sndIcon(); };
sndIcon();

const ASK_CHIPS = {
  english: ["What does it mean?", "Use it in a sentence", "Give me a hint", "How do I say it?"],
  maths: ["Explain it again", "Show me an example", "Give me a hint", "Is my method right?"]
};
function coachCtx() {
  if (!S) return { quest: "Home screen" };
  return {
    quest: S.q.title, activity: S.ctx, now: S.now || "",
    words: S.q.words ? S.q.words.map(w => ({ w: w.w, mean: w.mean })) : (S.q.units ? S.q.units.map(u => ({ w: u.name, mean: u.mean })) : []),
    rules: S.q.rules ? S.q.rules.map(r => r.t + ": " + r.ex) : (S.q.units ? S.q.units.map(u => u.title + ": " + u.text + " Example: " + u.ex) : [])
  };
}
function openAsk() {
  $("#sheet h3").textContent = "Ask " + META[SUBJECT].coach;
  $("#askChips").innerHTML = ASK_CHIPS[SUBJECT].map(c => '<button class="chip pick">' + esc(c) + "</button>").join("");
  [].forEach.call($("#askChips").querySelectorAll(".chip"), b => { b.onclick = () => { $("#askInput").value = b.textContent; sendAsk(); }; });
  $("#sheet").hidden = false;
  setTimeout(() => $("#askInput").focus(), 60);
}
async function sendAsk() {
  const q = $("#askInput").value.trim();
  if (!q) return;
  $("#sheet").hidden = true; $("#askInput").value = "";
  say(META[SUBJECT].coach + " is thinking…");
  try {
    const r = await api("/api/coach", { method: "POST", body: JSON.stringify({ question: q, today: today(), subject: SUBJECT, context: coachCtx() }) });
    say(r.reply || "My thinking cap slipped off! Try the Hint button.");
  } catch (e) {
    say(e.status === 429 ? e.message : "My thinking cap slipped off! Try the Hint button.");
  }
}
$("#askBtn").onclick = openAsk;
$("#askCancel").onclick = () => { $("#sheet").hidden = true; };
$("#askSend").onclick = sendAsk;
$("#askInput").onkeydown = e => { if (e.key === "Enter") sendAsk(); };
$("#sheet").onclick = e => { if (e.target.id === "sheet") $("#sheet").hidden = true; };

/* ---------- chrome ---------- */
const PH = ["Warm-up", "Meet", "Play", "Create", "Report"];
function renderTrack() {
  const p = S ? S.phase : -1;
  $("#track").innerHTML = PH.map((n, i) => '<li class="' + (i < p ? "done" : i === p ? "now" : "") + '">' + (i < p ? "✓ " : "") + n + "</li>").join("");
}
const IDLE_MS = 3 * 60 * 1000;
let lastTouch = Date.now();
["pointerdown", "pointermove", "keydown", "scroll"].forEach(ev => addEventListener(ev, () => { lastTouch = Date.now(); }, { passive: true, capture: true }));
function tick() {
  if (!S) return;
  // Only time she is really here counts: not while the app is hidden or the iPad sleeps, nor after three minutes with no touch.
  const now = Date.now(), gap = now - S.last;
  S.last = now;
  if (!document.hidden && gap > 0 && gap < 5000 && now - lastTouch < IDLE_MS) S.active += gap;
  S.elapsed = Math.floor(S.active / 1000);
  $("#clock").textContent = fmt(S.elapsed);
  $("#timebar").style.width = Math.min(100, S.elapsed / 9) + "%";
}
function chrome(inQuest) {
  $("#questChrome").hidden = !inQuest;
  $("#clock").hidden = !inQuest;
  $("#askBtn").hidden = !(APP.state && APP.state.coach && APP.state.coach.enabled) || !S;
  $("#askBtn").textContent = "Ask " + META[SUBJECT].coach;
  $("#stars").hidden = !inQuest && !document.documentElement.dataset.subject;
  if (!inQuest && APP.state && document.documentElement.dataset.subject) setStars(APP.state.stars);
  if (!inQuest) { $("#timebar").style.width = "0"; }
}
function setSubject(sb) {
  SUBJECT = sb || "english";
  document.documentElement.dataset.subject = sb || "";
  const pig = SUBJECT === "maths" && !!sb;
  $("#owl").toggleAttribute("hidden", pig);          // SVG elements have no .hidden property, so use the attribute
  $("#pig").toggleAttribute("hidden", !pig);
  $(".brand").textContent = sb ? META[sb].name : "Ariana’s Quests";
}
function nextBtn(label, fn) {
  const a = $("#act"); a.innerHTML = '<button class="btn" id="nx">' + label + "</button>";
  $("#nx").onclick = fn;
}
function endSession() { if (S && S.timer) clearInterval(S.timer); S = null; }
$("#homeBtn").onclick = () => {
  if (S && S.phase >= 0 && S.phase < 4 && !confirm("Leave this lesson for now? You can carry on later from the step you are on.")) return;
  top();
};

/* ---------- access gate + offline ---------- */
function gate(msg) {
  endSession(); chrome(false);
  stage.innerHTML = '<div class="card center"><h2>Family code</h2><p class="tiny">' + esc(msg || "Ask Mum or Dad for the code.") + '</p><input class="field" id="code" type="password" autocomplete="current-password" placeholder="Family code"><div class="actions" style="margin-top:12px"><button class="btn" id="codeGo">Open</button></div></div>';
  say("Psst! What’s the secret family code?", []);
  const go = () => { ACCESS = $("#code").value.trim(); lsSet("wq_access", ACCESS); init(); };
  $("#codeGo").onclick = go; $("#code").onkeydown = e => { if (e.key === "Enter") go(); };
}
function offline() {
  endSession(); chrome(false);
  stage.innerHTML = '<div class="card center"><h2>Can’t reach the quest server</h2><p class="tiny">Check the internet and try again.</p><div class="actions" style="margin-top:12px"><button class="btn" id="retry">Try again</button></div></div>';
  say("Hoo-hoo! I can’t find the quest server right now.", []);
  $("#retry").onclick = init;
}
async function refresh() { APP.state = await api("/api/state?today=" + today() + "&subject=" + SUBJECT); }

/* =====================================================================
   HOME / MAP / VAULT / BADGES
   ===================================================================== */
function top() {
  endSession(); setSubject(null); chrome(false); renderTrack(); window.scrollTo(0, 0);
  const st = APP.state, ov = st.overview;
  say("Hi " + st.name + "! What shall we play today?", []);
  const sub = sb => {
    const o = ov[sb];
    const line1 = o.next ? "Next: " + o.next.title : "All quests done!";
    const line2 = o.due ? " · " + o.due + " to review" : "";
    return esc(line1) + "<br>" + o.done + " of " + o.total + " quests done" + esc(line2) +
      "<br>★ " + o.stars + " · " + o.streak.count + "-day streak · " + esc(o.rank.title);
  };
  // From lesson 31 the plan is two short sessions a day, one in each subject, in any order. It is only a suggestion.
  const both = ov.english.level2 || ov.maths.level2, tickOf = sb => (ov[sb].playedToday ? "✓" : "○");
  const doneToday = (ov.english.playedToday ? 1 : 0) + (ov.maths.playedToday ? 1 : 0);
  const todayCard = both ? '<div class="card today"><h3>Today’s two quests</h3><p class="todo"><span class="' + (ov.english.playedToday ? "on" : "") + '">' + tickOf("english") + ' Love English</span><span class="' + (ov.maths.playedToday ? "on" : "") + '">' + tickOf("maths") + ' Money Maths</span></p><p class="tiny" style="margin:0">' +
    (doneToday === 2 ? "Both done. What a day! See you tomorrow." : doneToday === 1 ? "One done, well played! Do the other one now, later, or not at all today." : "About 15 minutes each. Pick any one first. If today is busy, one is fine too.") + "</p></div>" : "";
  stage.innerHTML = todayCard +
    '<div class="subjgrid"><button class="subj eng" id="sEng"><span class="big" aria-hidden="true">' + STICKER.english + '</span><span><b>Love English</b><small>' + sub("english") + '</small></span></button>' +
    '<button class="subj mth" id="sMath"><span class="big" aria-hidden="true">' + STICKER.maths + '</span><span><b>Money Maths</b><small>' + sub("maths") + '</small></span></button></div>' +
    '<p class="tiny center"><a href="/parent#detail">Progress &amp; coming up</a> &nbsp; <a href="/parent">For parents</a></p>';
  $("#sEng").onclick = () => enter("english");
  $("#sMath").onclick = () => enter("maths");
}
async function enter(sb) {
  setSubject(sb);
  try { await flushPending(); await refresh(); } catch (e) { if (e.auth) { gate(); return; } offline(); return; }
  home();
}

/* ---------- carry on where she left off ----------
   At the start of every step of a lesson the session is saved on this device. If the app closes, the iPad reloads it,
   or she taps Home, the lesson can carry on from the start of that step instead of starting again. */
const RESUME_DAYS = 3;
const resumeKey = sb => "wq_resume_" + sb;
function saveResume() {
  if (!S || S.phase < 0 || S.phase > 3) return;
  const snap = Object.assign({}, S, { timer: null });
  lsSet(resumeKey(S.subject), JSON.stringify({ v: 2, at: Date.now(), phase: S.phase, S: snap }));
}
function getResume(sb) {
  try {
    const r = JSON.parse(lsGet(resumeKey(sb)) || "null");
    if (!r || !r.S || !r.S.q || Date.now() - r.at > RESUME_DAYS * 864e5) return null;
    if (sb === "english" && !(r.v >= 2) && r.S.q.id > 30 && r.S.q.id < EXTRA) r.S.q.id += EXTRA;   // saved before lessons 31 to 60 existed
    return r;
  } catch (e) { return null; }
}
function clearResume(sb) { try { localStorage.removeItem(resumeKey(sb)); } catch (e) { /* ignore */ } }
const STEP = ["the warm-up", "learning", "the games", "make it yours"];
function resumeQuest(r) {
  endSession();
  S = r.S; S.timer = null; S.last = lastTouch = Date.now(); S.active = (S.elapsed || 0) * 1000;
  S.timer = setInterval(tick, 1000);
  setStars(S.stars); $("#clock").textContent = fmt(S.elapsed || 0);
  go(r.phase);
}
const lessonName = q => (q.practice ? "Practice time" : lessonNo(q.id) + ": " + q.title);

function home() {
  endSession(); chrome(false); renderTrack(); window.scrollTo(0, 0);
  const st = APP.state, n = st.next, mt = META[SUBJECT];
  const rs = getResume(SUBJECT);
  const due = (st.dueWords || []).length + (st.duePlaces || []).length + (st.dueUse || []).length;
  const unit = SUBJECT === "maths" ? "skill" : "thing";
  let greet;
  if (SUBJECT === "maths") greet = st.streak.playedToday ? "Back for more money maths? I’m Penny, and I’m ready!" : "Hi " + st.name + "! I’m Penny the piggy bank. Ready to learn how real shops make money?";
  else greet = st.streak.playedToday ? "Great to see you again, " + st.name + "! Want another quest?" : st.streak.count > 0 ? "Welcome back, " + st.name + "! You’re on a " + st.streak.count + "-day streak. Ready?" : "Hi " + st.name + "! I’m Hooty, your word coach. Ready for a 15-minute quest?";
  say(greet, []);

  let main;
  const carry = rs ? '<div class="card center"><div class="small">Carry on where you stopped</div><h3>' + esc(rs.S.q.emoji || "📍") + " " + esc(lessonName(rs.S.q)) + '</h3><p class="tiny">You got up to ' + STEP[rs.phase] + ". Your stars so far are kept.</p>" +
    '<div class="row"><button class="btn wide" id="carry">Carry on</button><button class="mini" id="fresh">Start it again instead</button></div></div>' : "";
  if (n) {
    main = '<div class="card next"><span class="stick" aria-hidden="true">' + STICKER[SUBJECT] + '</span><div class="num"><b>' + two(n.id) + '</b><span>' + (n.id > EXTRA ? "Extra<br>quest" : "Lesson<br>of " + st.quests.filter(q => q.id <= EXTRA).length) + '</span></div><h2>' + esc(n.title) + '</h2><p class="tiny">' +
      (n.id > 30 && n.id <= EXTRA ? "Level 2 · " : "") + (n.kind === "boss" ? "Boss Quest" : n.label ? n.label + " quest" : n.kind === "grammar" ? "Grammar quest" : mt.quest) + ' · about 15 minutes</p>' +
      (due ? '<div class="meanbox">' + due + " " + unit + (due > 1 ? "s are" : " is") + ' ready for review in your warm-up</div>' : "") +
      '<button class="btn wide' + (rs ? " alt" : "") + '" id="go">Start the lesson ' + icon("arrow") + '</button><p class="tiny" style="margin:10px 0 0"><button class="mini" id="pick">Pick a different lesson</button></p></div>';
  } else {
    main = '<div class="card center"><h2>You finished every lesson!</h2><p class="tiny">Ask Mum or Dad to add new ones. Meanwhile, replay your favourites from the lesson list.</p><button class="btn wide" id="map2">Open all lessons</button></div>';
  }
  const prac = st.practice && st.practice.available
    ? '<div class="card center"><div class="small">Optional · about 10 minutes</div><h3>Practice time</h3><p class="tiny">Some ' + (SUBJECT === "maths" ? "skills" : "words") + ' need another go: ' + esc(st.practice.labels.join(", ")) + '.</p><button class="btn alt wide" id="prac">Practise the tricky ones</button></div>' : "";
  stage.innerHTML = carry + main + prac +
    '<div class="card"><div class="stats"><div><b>' + st.stars + '</b>stars</div><div><b>' + st.streak.count + '</b>day streak</div><div><b>' + st.badges.length + '</b>badges</div></div>' +
    '<p class="tiny" style="margin:12px 0 0"><b>' + esc(st.rank.title) + '</b>' + (st.rank.next ? " · " + st.rank.next.need + " more badge" + (st.rank.next.need > 1 ? "s" : "") + " to become a " + esc(st.rank.next.title) : "") + "</p>" + '</div>' +
    '<div class="menu' + (SUBJECT === "maths" ? "" : " four") + '"><button id="mMap"><span>' + icon("list") + '</span>All lessons</button><button id="mVault"><span>' + icon("vault") + '</span>' + (SUBJECT === "maths" ? "Skill vault" : "Word vault") + '</button>' + (SUBJECT === "maths" ? "" : '<button id="mDisc"><span>' + icon("book") + '</span>Discovery book</button>') + '<button id="mBadges"><span>' + icon("badge") + '</span>Badges</button></div>' +
    '<p class="tiny center"><button class="mini" id="toTop">Switch subject</button></p>';
  if (n) { $("#go").onclick = () => startQuest(n.id, false); $("#pick").onclick = questMap; }
  else $("#map2").onclick = questMap;
  if (rs) { $("#carry").onclick = () => resumeQuest(rs); $("#fresh").onclick = () => { clearResume(SUBJECT); if (rs.S.q.practice) startPractice(); else startQuest(rs.S.q.id, !!rs.S.replay); }; }
  if ($("#prac")) $("#prac").onclick = startPractice;
  $("#mMap").onclick = questMap; $("#mVault").onclick = vault; $("#mBadges").onclick = () => badgesScreen(home);
  if ($("#mDisc")) $("#mDisc").onclick = discoveryBook;
  $("#toTop").onclick = top;
}

function subScreen(title, html, msg, back) {
  endSession(); chrome(false); window.scrollTo(0, 0);
  stage.innerHTML = '<button class="btn alt back" id="back">Back</button><h2>' + esc(title) + "</h2>" + html;
  $("#back").onclick = back || home;
  if (msg) say(msg, []);
}

// Every lesson, chapter by chapter. Nothing is locked: she can open any lesson, see what it teaches, and play it.
function questMap() {
  const st = APP.state, maths = SUBJECT === "maths";
  let lastCh = 0;
  const doneN = st.quests.filter(q => q.done).length;
  const rows = st.quests.map(q => {
    let head = "";
    if (q.chapter && q.chapter !== lastCh) { lastCh = q.chapter; const c = (st.chapters || [])[q.chapter - 1]; if (c) head = '<div class="chap"><b>Chapter ' + c.n + ": " + esc(c.title) + "</b><small>" + esc(c.blurb) + "</small></div>"; }
    const isNext = st.next && q.id === st.next.id;
    const cls = isNext ? "now" : q.done ? "done" : "";
    const tag = isNext ? "Up next" : q.done ? "✓ Done" + (q.times > 1 ? " · played " + q.times + " times" : "") : "Not played yet";
    const kind = q.boss ? "Boss Quest" : q.label ? q.label : q.kind === "grammar" ? "Grammar" : q.kind === "maths" ? "Maths" : "Words";
    const disc = q.discover ? " · " + (CATS[q.discover.cat] || CATS.didyouknow).icon + " " + esc(q.discover.title) : "";
    return head + '<button class="node ' + cls + '" data-id="' + q.id + '"><span class="e" aria-hidden="true">' + two(q.id) + '</span><span>' + lessonNo(q.id) + " · " + esc(q.title) + "<small>" + kind + " · " + tag + disc + "</small></span></button>";
  }).join("");
  subScreen("All lessons", '<p class="tiny">' + doneN + " of " + st.quests.length + " lessons done. Tap any lesson to see what’s inside. You can play them in any order.</p>" + rows,
    maths ? "Here are all your money lessons. Pick any one you like!" : "Here are all your lessons. Pick any one you like!");
  [].forEach.call(stage.querySelectorAll(".node"), b => { b.onclick = () => lessonInfo(+b.dataset.id); });
  const nx = st.next && stage.querySelector('.node[data-id="' + st.next.id + '"]');
  if (nx && nx.scrollIntoView) nx.scrollIntoView({ block: "center" });
}
function lessonInfo(id) {
  const st = APP.state, q = st.quests.filter(x => x.id === id)[0]; if (!q) return;
  const maths = SUBJECT === "maths", c = (st.chapters || [])[q.chapter - 1];
  const isNext = st.next && q.id === st.next.id;
  const learnHead = q.boss ? "This Boss Quest mixes up these lessons" : maths ? "Skills you’ll learn" : q.kind === "grammar" ? "Rules you’ll learn" : "Words you’ll learn";
  const learn = q.learn.map(x => typeof x === "string"
    ? "<li>" + esc(x) + "</li>"
    : "<li><b>" + esc(x.t) + "</b>" + (x.d ? '<br><span class="tiny">' + esc(x.d) + "</span>" : "") + "</li>").join("");
  const d = q.discover, dc = d && (CATS[d.cat] || CATS.didyouknow);
  const status = q.done ? "✓ You’ve done this one" + (q.times > 1 ? " " + q.times + " times" : "") + (q.best ? " · best " + q.best + " ⭐" : "") : isNext ? "Up next on your path" : "Not played yet";
  const body = '<div class="card"><div class="small">' + (c ? esc(c.emoji) + " Chapter " + c.n + ": " + esc(c.title) + " · " : "") + lessonNo(q.id) + '</div><div class="scene" aria-hidden="true">' + esc(q.emoji) + '</div>' +
    '<h3 class="center">' + esc(q.title) + '</h3><p class="tiny center">' + esc(status) + " · about 15 minutes</p>" + (q.intro ? "<p>" + esc(q.intro) + "</p>" : "") + "</div>" +
    (learn ? '<div class="card"><h3>' + learnHead + '</h3><ul class="learn">' + learn + "</ul></div>" : "") +
    (d ? '<div class="card"><h3>' + dc.icon + " " + esc(dc.name) + ' discovery</h3><p><b>' + esc(d.emoji) + " " + esc(d.title) + "</b>" + (d.place ? '<br><span class="tiny">📍 ' + esc(d.place) + "</span>" : "") + "</p></div>" : "") +
    ((q.places || []).length ? '<div class="card"><h3>🧭 Places you’ll explore</h3><div class="shelf">' + q.places.map(x => "<span>" + esc(x) + "</span>").join("") + "</div></div>" : "") +
    (q.games.length ? '<div class="card"><h3>Games inside</h3><div class="shelf">' + q.games.map(g => "<span>" + esc(g) + "</span>").join("") + "</div></div>" : "") +
    '<div class="actions"><button class="btn" id="startL">' + (q.done ? "Play it again" : "Start this lesson") + "</button></div>";
  subScreen(lessonNo(q.id), body, q.done ? "Want another go? Replays bring your words back stronger." : "Ooh, this one looks fun. Ready when you are!", questMap);
  $("#startL").onclick = () => startQuest(q.id, q.done);
}

function vault() {
  const st = APP.state, maths = SUBJECT === "maths";
  const med = { bronze: "🥉 Bronze", silver: "🥈 Silver", gold: "🥇 Gold" };
  const words = st.words.slice().sort((a, b) => b.box - a.box || (a.label < b.label ? -1 : 1));
  const card = w => '<button class="vcard ' + w.medal + '" data-w="' + esc(w.w) + '"><b>' + esc(w.emoji || "") + " " + esc(w.label) + "</b><span>" + esc(w.mean || "") + "</span><span>" + med[w.medal] + (maths ? " · Level " + (w.lvl || 1) : "") + "</span></button>";
  const part = (type, head) => { const l = words.filter(w => w.type === type); return l.length ? (head ? "<h3>" + head + " (" + l.length + ")</h3>" : "") + '<div class="vgrid">' + l.map(card).join("") + "</div>" : ""; };
  const nWords = words.filter(w => w.type === "word" || w.type === "skill").length;
  const body = words.length
    ? '<p class="tiny">' + (maths ? "Skills" : "Words") + ' turn silver and gold when you get them right in your warm-ups. Tap a card to hear it.</p>' +
      (maths ? part("skill") : part("word") + part("place", "🧭 Places") + part("rule", "🧱 Grammar and writing"))
    : '<div class="card center"><div class="scene">' + (maths ? "🧮" : "📚") + '</div><p>Your vault is empty. Finish a quest to collect your first ' + (maths ? "skills" : "words") + '!</p></div>';
  subScreen((maths ? "Skill vault (" : "Word vault (") + nWords + ")", body, words.length ? "Look at everything you’ve learned! Tap one to hear it." : "Your vault is waiting for its first one.");
  [].forEach.call(stage.querySelectorAll(".vcard"), b => {
    const w = words.filter(x => x.w === b.dataset.w)[0];
    b.onclick = () => w.type === "word" ? speak(w.w, 0.7, true) : speak(w.label + ". " + w.mean + (w.note ? ". " + w.note : ""));
  });
}

function discoveryBook() {
  const st = APP.state, tot = st.discoveryTotals, found = st.discoveries;
  const totalAll = Object.keys(CATS).reduce((n, k) => n + (tot[k] || 0), 0);
  const body = '<p class="tiny">' + found.length + " of " + totalAll + " discoveries found. Finish a quest to unlock its discovery.</p>" +
    Object.keys(CATS).map(k => {
      const mine = found.filter(d => d.cat === k), left = (tot[k] || 0) - mine.length;
      if (!tot[k]) return "";
      return '<h3>' + CATS[k].icon + " " + CATS[k].name + " (" + mine.length + " of " + tot[k] + ")</h3>" +
        mine.map(d => '<button class="node done" data-q="' + d.quest + '"><span class="e">' + esc(d.emoji) + '</span><span>' + esc(d.title) + "<small>" + esc(d.place) + "</small></span></button>").join("") +
        (left > 0 ? '<div class="node lock" aria-hidden="true"><span class="e">❓</span><span>' + left + " mystery discover" + (left > 1 ? "ies" : "y") + "<small>Keep playing to find them</small></span></div>" : "");
    }).join("");
  subScreen("Discovery book", body, found.length ? "Look at everything you’ve discovered! Tap one to read it again." : "Your book is empty. Finish a quest and your first discovery will appear!");
  [].forEach.call(stage.querySelectorAll("button.node"), b => { b.onclick = () => readDiscovery(+b.dataset.q); });
}
function readDiscovery(qid) {
  const d = APP.state.discoveries.filter(x => x.quest === qid)[0]; if (!d) return;
  const c = CATS[d.cat], r = readingHTML(d, []);
  endSession(); chrome(false); window.scrollTo(0, 0);
  stage.innerHTML = '<button class="btn alt back" id="back">Back</button><div class="card"><div class="small">' + c.icon + " " + esc(c.name) + '</div><div class="scene" aria-hidden="true">' + esc(d.emoji) + '</div><h3 class="center">' + esc(d.title) + "</h3>" +
    (d.place ? '<p class="tiny center">📍 ' + esc(d.place) + "</p>" : "") + r.html + '<div class="meanbox">✨ ' + esc(d.fact) + '</div><div class="row"><button class="btn alt" id="dh">Hear it</button></div></div>';
  say("Here’s that discovery again!", []);
  $("#back").onclick = discoveryBook;
  $("#dh").onclick = () => speak(d.text.join(" ") + " " + d.fact);
}

function badgesScreen(back) {
  const st = APP.state, cat = st.badgeCatalog, have = new Set(st.badges);
  const ids = Object.keys(cat);
  const body = '<p class="tiny">' + st.badges.length + " of " + ids.length + " collected · " + esc(st.rank.icon + " " + st.rank.title) + "</p><div class=\"bgrid\">" +
    ids.map(id => '<div class="bd ' + (have.has(id) ? "" : "off") + '"><i>' + esc(cat[id].icon) + "</i>" + esc(cat[id].name) + "<br><span class=\"small\">" + esc(cat[id].desc) + "</span></div>").join("") + "</div>";
  subScreen("Badges", body, "Every badge you earn takes you closer to the next rank!", typeof back === "function" ? back : home);
}

/* =====================================================================
   QUEST RUNNER
   ===================================================================== */
async function startPractice() {
  let q;
  try { q = await api("/api/practice?subject=" + SUBJECT); } catch (e) { if (e.auth) { gate(); return; } toast("Nothing to practise right now."); return; }
  launch(q, false);
}
async function startQuest(id, replay) {
  let q;
  try { q = await api("/api/quest/" + id + "?subject=" + SUBJECT); } catch (e) { if (e.auth) { gate(); return; } toast("Could not load the quest. Try again."); return; }
  launch(q, replay);
}
function launch(q, replay) {
  endSession();
  S = { q, subject: SUBJECT, replay: !!replay, sid: Math.random().toString(36).slice(2) + Date.now().toString(36), last: Date.now(), active: 0, timer: null, elapsed: 0,
        stars: 0, hints: 0, wrong: 0, badges: [], created: [], rate: {}, log: {}, wordRes: {}, reviewRes: {}, ctx: "", now: "", phase: -1 };
  S.timer = setInterval(tick, 1000);
  setStars(0); $("#clock").textContent = "00:00";
  go(0);
}
function go(n) {
  S.phase = n; saveResume(); chrome(true); renderTrack(); stage.innerHTML = ""; window.scrollTo(0, 0);
  [warm, meet, play, create, report][n]();
}
function wr(w, ok) { const r = S.wordRes[w] = S.wordRes[w] || { right: 0, wrong: 0 }; if (ok) r.right++; else r.wrong++; }

/* ---------- 1. warm-up ---------- */
// A board of pairs to match. pairs: [{ k: review-box id or null, a, b, bad: 0 }]
function matchBoard(o, done) {
  const pairs = o.pairs, right = shuffle(pairs.map((p, i) => ({ i, b: p.b })));
  stage.innerHTML = '<div class="card"><h3>' + esc(o.title) + '</h3><p class="tiny">' + esc(o.how) + '</p><div class="pairs"><div id="L">' +
    pairs.map((p, i) => '<button class="tile" data-i="' + i + '">' + esc(p.a) + "</button>").join("") + '</div><div id="R">' +
    right.map(r => '<button class="tile' + (/\S{14}/.test(r.b) ? " tight" : "") + '" data-i="' + r.i + '">' + esc(r.b) + "</button>").join("") + '</div></div></div><div class="actions" id="act"></div>';
  say(o.say, o.hints);
  let selL = null, matched = 0;
  const L = [].slice.call(stage.querySelectorAll("#L .tile")), Rr = [].slice.call(stage.querySelectorAll("#R .tile"));
  L.forEach(b => { b.onclick = () => { if (b.classList.contains("done")) return; L.forEach(x => x.classList.remove("sel")); b.classList.add("sel"); selL = b; }; });
  Rr.forEach(b => { b.onclick = () => {
    if (b.classList.contains("done")) return;
    if (!selL) { say(o.first); return; }
    const p = pairs[+selL.dataset.i];
    if (p.b === pairs[+b.dataset.i].b) {                      // compare the text, so two tiles with the same answer both count
      selL.classList.remove("sel"); selL.classList.add("done"); b.classList.add("done"); selL = null; matched++; good();
      if (p.k) S.reviewRes[p.k] = p.bad ? { right: 0, wrong: p.bad } : { right: 1, wrong: 0 };
      if (matched === pairs.length) done(); else say("Yes! Match found.");
    } else {
      p.bad++; S.wrong++; S.log.warm = S.log.warm || { wrong: 0 }; S.log.warm.wrong++;
      oops(); shake(b); shake(selL); say("Almost! Those two don’t go together. Try again.");
    }
  }; });
}
function warm() {
  const maths = S.subject === "maths", st = APP.state;
  S.ctx = maths ? "Warm-up: matching sums with their answers" : "Warm-up: matching words with their twins or meanings";
  const own = maths ? (S.q.skills || []) : (S.q.words || []).map(w => w.w).concat((S.q.places || []).map(p => p.unit), "rule:" + S.q.id);
  const due = (st.dueWords || []).filter(w => own.indexOf(w.w) < 0 && (!maths || M.has(w.w))).slice(0, 4);
  const pairs = [];
  due.forEach(w => {
    if (maths) {
      let pr, t = 0;
      do { pr = M.pair(w.w, lvlOf(w.w)); t++; } while (t < 8 && pairs.some(p => p.b === pr.b));
      pairs.push({ k: w.w, a: pr.a, b: pr.b, bad: 0 });
    } else pairs.push({ k: w.w, a: w.w, b: w.mean, bad: 0 });
  });
  S.q.warm.slice(0, 4 - pairs.length).forEach(p => pairs.push({ k: null, a: String(p[0]), b: String(p[1]), bad: 0 }));

  // places that are due get a match of their own, filled up to three with places she already knows
  const places = (st.duePlaces || []).filter(p => own.indexOf(p.w) < 0).map(p => ({ k: p.w, a: p.label, b: p.mean, bad: 0 }));
  if (places.length && places.length < 3) shuffle((st.words || []).filter(w => w.type === "place" && own.indexOf(w.w) < 0)).forEach(w => {
    if (places.length < 3 && !places.some(p => p.k === w.w || p.b === w.mean)) places.push({ k: null, a: w.label, b: w.mean, bad: 0 });
  });
  const use = (st.dueUse || []).filter(x => own.indexOf(x.unit) < 0);

  const steps = [next => matchBoard({
    pairs, title: maths ? (due.length ? "Old skills, new numbers!" : "Warm up your number brain!") : (due.length ? "Old words, new tricks!" : "Wake up your brain!"),
    how: maths ? "Tap a sum, then tap its answer." : "Tap a word, then tap the one that matches it" + (due.length ? " or tells what it means" : "") + ".",
    say: maths ? (due.length ? "Warm-up time! Some old skills want another go." : "Let’s warm up with some quick sums!") : (due.length ? "Warm-up time! Some of your old words want to say hello again." : "Let’s wake up your brain! Match each word with its twin."),
    first: maths ? "Pick a sum on the left first!" : "Pick a word on the left first!",
    hints: maths ? ["Start with the sum you can do fastest.", "Work each sum out in your head, then look for the answer."] : ["Start with the pair you’re surest about.", "Say each word out loud. Which ones sound like they go together?"]
  }, next)];
  if (places.length > 1) steps.push(next => { S.ctx = "Warm-up: matching places with their capitals or clues"; matchBoard({
    pairs: places, title: "Where in the world?", how: "Tap a place, then tap its capital or its clue.", say: "Your old places are back! What do you remember about each one?",
    first: "Pick a place on the left first!", hints: ["Start with the place you know best.", "Picture the map. Where was the pin?"] }, next); });
  if (use.length) steps.push(next => { S.ctx = "Warm-up: using old words and rules again"; quiz("Warm-up · Use it again", use.map(x => ({
    q: "Fill the gap", pre: esc(x.s).replace("___", "<b>_____</b>"), opts: x.opts, ans: x.ans, why: x.why, hints: [x.hint, "Read the sentence out loud with each choice."], remind: x.hint, review: x.unit })), "use", next); });
  let i = 0;
  const step = () => steps[i](() => {
    i++;
    const last = i >= steps.length;
    if (!last && $("#act") && stage.querySelector(".pairs")) { addStars(1); say("Lovely! One more quick one.", []); nextBtn("Next", step); return; }
    if (!last) { step(); return; }
    addStars(2); badge("warm"); burst();
    if (!stage.querySelector(".pairs")) { go(1); return; }
    say("Brain switched on! Let’s go.", []);
    nextBtn(S.q.kind === "grammar" ? "Learn the rules" : maths ? "Learn the skills" : "Meet the words", () => go(1));
  });
  step();
}

/* ---------- 2. meet ---------- */
function meet() {
  S.ctx = "Learning the " + (S.q.kind === "grammar" ? "rules" : S.q.kind === "maths" ? "skills" : "words");
  (S.q.kind === "grammar" ? meetGrammar : S.q.kind === "maths" ? meetMaths : meetWords)();
}
const spoken = t => String(t).replace(/₹/g, "rupees ").replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/−/g, " minus ").replace(/→/g, " gives ").replace(/≈/g, " is about ");
function meetMaths() {
  let i = 0;
  const U = S.q.units;
  function show() {
    const u = U[i];
    stage.innerHTML = '<div class="card center"><div class="small">' + esc(S.q.title) + " · skill " + (i + 1) + " of " + U.length + '</div><div class="scene" aria-hidden="true">' + esc(u.emoji) +
      '</div><div class="rulet">' + esc(u.title) + '</div><p class="story">' + esc(u.text) + '</p><div class="meanbox">Example: ' + esc(u.ex) + '</div><div class="row"><button class="btn alt" id="hx">Hear it</button></div></div><div class="actions"><button class="btn" id="nx">' + (i < U.length - 1 ? "Next skill" : "Let’s play!") + "</button></div>";
    S.now = "Learning: " + u.title;
    say(i === 0 ? S.q.intro : "Here’s the next skill.", []);
    $("#hx").onclick = () => speak(spoken(u.text + " For example: " + u.ex));
    $("#nx").onclick = () => { i++; if (i < U.length) show(); else afterMeet(); };
  }
  show();
}

function meetWords() {
  let i = 0;
  const W = S.q.words;
  function show() {
    const x = W[i];
    const line = esc(x.line).replace(x.w, '<button class="hl" id="hl">' + esc(x.w) + "</button>");
    stage.innerHTML = '<div class="card center"><div class="small">' + esc(S.q.title) + " · word " + (i + 1) + " of " + W.length + '</div><div class="scene" aria-hidden="true">' + esc(x.emoji) +
      '</div><p class="story">' + line + '</p><div class="meanbox" id="mean">👆 Tap the glowing word to find out what it means.</div><div class="small">Say it like</div><div class="resp">' + esc(x.say) + '</div><p class="tiny">' + esc(x.tip) +
      '</p><div class="row"><button class="btn alt" id="hw">Hear the word</button><button class="btn alt" id="hs">Hear the line</button></div></div><div class="actions"><button class="btn" id="nx">' + (i < W.length - 1 ? "Next word" : "Let’s play!") + "</button></div>";
    S.now = "Looking at the word " + x.w;
    say(i === 0 ? S.q.intro : "Next word! Tap the glowing one.", []);
    $("#hl").onclick = () => { $("#mean").innerHTML = "<b>" + esc(x.w) + "</b> means <b>" + esc(x.mean) + "</b>."; speak(x.w, 0.65, true); };
    $("#hw").onclick = () => speak(x.w, 0.65, true);
    $("#hs").onclick = () => speak(x.line);
    $("#nx").onclick = () => { i++; if (i < W.length) show(); else afterMeet(); };
  }
  show();
}

function meetGrammar() {
  let i = 0;
  const R = S.q.rules;
  function show() {
    const r = R[i];
    stage.innerHTML = '<div class="card center"><div class="small">' + esc(S.q.title) + " · rule " + (i + 1) + " of " + R.length + '</div><div class="scene" aria-hidden="true">' + esc(r.emoji) +
      '</div><div class="rulet">' + esc(r.t) + '</div><p class="story">' + esc(r.ex) + '</p><div class="row"><button class="btn alt" id="hx">Hear it</button></div></div><div class="actions"><button class="btn" id="nx">' + (i < R.length - 1 ? "Next" : "Let’s play!") + "</button></div>";
    S.now = "Reading the rule: " + r.t;
    say(i === 0 ? S.q.intro : i === R.length - 1 ? "Memory trick: " + S.q.tip : "Got it? Here’s the next one.", []);
    $("#hx").onclick = () => speak(r.ex);
    $("#nx").onclick = () => { i++; if (i < R.length) show(); else afterMeet(); };
  }
  show();
}

/* ---------- 2b. discovery: a short History, Geography or Did-you-know reading ---------- */
const CATS = {
  history:    { icon: "📜", name: "History" },
  geography:  { icon: "🌍", name: "Geography" },
  didyouknow: { icon: "💡", name: "Did you know?" },
  maths:      { icon: "🔢", name: "Maths magic" }
};
// After the lesson's own cards: a reading passage (some lessons), then the discovery, then the World Explorer map.
function afterMeet() {
  const parts = [S.q.passage && passage, S.q.discover && discovery, (S.q.places || []).length && explore].filter(Boolean);
  let i = 0;
  const next = () => { if (i < parts.length) { window.scrollTo(0, 0); parts[i++](next); } else go(2); };
  next();
}
const linesHTML = p => p.text.map(t => '<p class="story read">' + (p.poem ? t.split(" / ").map(esc).join("<br>") : esc(t)) + "</p>").join("");
function passage(done) {
  const p = S.q.passage;
  S.ctx = "Reading: " + p.title; S.now = p.title;
  stage.innerHTML = '<div class="card"><div class="small">' + (p.poem ? "🎵 Read the poem" : "🔎 Read and find the clues") + '</div><div class="scene" aria-hidden="true">' + esc(p.emoji) + '</div><h3 class="center">' + esc(p.title) + "</h3>" + linesHTML(p) +
    '<div class="row"><button class="btn alt" id="dh">Hear it</button></div></div><div class="actions"><button class="btn" id="dgo">I’ve read it</button></div>';
  say(p.poem ? "Read it slowly. Can you feel the beat?" : "Read this carefully, like a detective. You can look back at it while you answer.", []);
  $("#dh").onclick = () => speak(p.text.join(" ").replace(/ \/ /g, ", "));
  const look = '<details class="look"><summary>Look back at the ' + (p.poem ? "poem" : "story") + "</summary>" + linesHTML(p) + "</details>";
  $("#dgo").onclick = () => quiz(p.title, p.quiz.map(x => ({ q: x.q, opts: x.opts, ans: x.ans, why: x.why, w: S.q.kind === "grammar" ? "rule:" + S.q.id : undefined, html: look,
    hints: ["Tap “Look back” and read that part again.", "Cross out the answers that the text does not say."], remind: "Tap “Look back” and hunt for the clue." })), "read", done);
}

/* ---------- World Explorer: outline maps with numbered pins ---------- */
function mapHTML(places, opts) {
  opts = opts || {};
  const map = places[0].map, pts = places.map(p => window.MAPS.xy(map, p.lat, p.lon)), v = window.MAPS.view(map, pts), r = v[2] * 0.038;
  return '<svg class="map" viewBox="' + v.map(n => +n.toFixed(1)).join(" ") + '" role="group" aria-label="' + (map === "in" ? "Map of India" : "World map") + '"><path class="land" d="' + window.MAPS.path(map) + '"/>' +
    pts.map((p, i) => '<g class="pin' + (opts.tap ? " tap" : "") + '" data-p="' + i + '" transform="translate(' + p[0].toFixed(1) + " " + p[1].toFixed(1) + ')">' + (opts.tap ? '<circle class="hit" r="' + (r * 1.6).toFixed(1) + '"/>' : "") +
      '<circle class="dot" r="' + r.toFixed(1) + '"/><text font-size="' + (r * 1.35).toFixed(1) + '" y="' + (r * 0.48).toFixed(1) + '">' + (i + 1) + "</text></g>").join("") + "</svg>";
}
const factOf = p => (p.cap ? "Capital: " + p.cap : p.clue.charAt(0).toUpperCase() + p.clue.slice(1));
function explore(done) {
  const P = S.q.places, seen = {};
  // a map shows one drawing at a time, so India and world places in the same Boss Quest get a map each
  const groups = ["in", "w"].map(m => P.filter(p => p.map === m)).filter(g => g.length);
  let g = 0;
  function show() {
    const list = groups[g];
    S.ctx = "World Explorer: finding places on a map"; S.now = list.map(p => p.name).join(", ");
    stage.innerHTML = '<div class="card"><div class="small">🧭 World Explorer</div><h3>Tap every pin</h3>' + mapHTML(list, { tap: true }) +
      '<div class="pinbtns">' + list.map((p, i) => '<button class="chip pick" data-p="' + i + '">' + (i + 1) + "</button>").join("") + '</div><div class="meanbox" id="pinfo" aria-live="polite">Tap a number to find out what is there.</div></div><div class="actions" id="act"></div>';
    say("Let’s explore! Tap each pin on the map.", []);
    const open = i => {
      const p = list[i]; seen[p.unit] = true; good();
      [].forEach.call(stage.querySelectorAll("[data-p]"), x => { x.classList.toggle("sel", +x.dataset.p === i); if (+x.dataset.p === i) x.classList.add("seen"); });
      stage.querySelector('.pinbtns [data-p="' + i + '"]').textContent = (i + 1) + " · " + p.name;
      $("#pinfo").innerHTML = "<b>" + esc(p.emoji) + " " + esc(p.name) + "</b><br>" + esc(factOf(p)) + "<br>" + esc(p.note) + '<br><button class="mini" id="ph" style="margin-top:8px">Hear it</button>';
      $("#ph").onclick = () => speak(p.name + ". " + factOf(p) + ". " + p.note);
      if (list.every(x => seen[x.unit]) && !$("#nx")) { say("You found them all! Look once more, then let’s go.", []); nextBtn(g < groups.length - 1 ? "Next map" : "Let’s play!", () => { g++; if (g < groups.length) show(); else done(); }); }
    };
    [].forEach.call(stage.querySelectorAll("[data-p]"), b => { b.onclick = () => open(+b.dataset.p); });
  }
  show();
}
// highlight the quest's words inside a reading, so she meets them again in real sentences
function readingHTML(d, words) {
  const found = [];
  const paras = d.text.map(t => {
    let h = esc(t);
    (words || []).forEach(w => {
      const re = new RegExp("\\b(" + w + ")\\b", "gi");
      if (re.test(t) && found.indexOf(w) < 0) found.push(w);
      h = h.replace(re, '<mark class="wd">$1</mark>');
    });
    return '<p class="story read">' + h + "</p>";
  }).join("");
  return { html: paras, found };
}
function discovery(done) {
  const d = S.q.discover, c = CATS[d.cat] || CATS.didyouknow;
  const r = readingHTML(d, (S.q.words || []).map(w => w.w));
  S.ctx = "Reading a " + c.name + " discovery: " + d.title; S.now = d.title;
  stage.innerHTML = '<div class="card"><div class="small">' + c.icon + " " + esc(c.name) + ' · Discovery</div><div class="scene" aria-hidden="true">' + esc(d.emoji) + '</div><h3 class="center">' + esc(d.title) + "</h3>" +
    (d.place ? '<p class="tiny center">📍 ' + esc(d.place) + "</p>" : "") + r.html +
    '<div class="meanbox">✨ ' + esc(d.fact) + "</div>" +
    (r.found.length ? '<p class="tiny">🔎 Spot today’s words: <b>' + r.found.map(esc).join(", ") + "</b></p>" : "") +
    '<div class="row"><button class="btn alt" id="dh">Hear it</button></div></div><div class="actions"><button class="btn" id="dgo">Check what you learned</button></div>';
  say("Time for a discovery! Read it, or tap Hear it. Then I’ll ask two questions.", []);
  $("#dh").onclick = () => speak(d.text.join(" ") + " " + d.fact);
  $("#dgo").onclick = () => {
    const items = d.quiz.map(x => ({ q: x.q, opts: x.opts, ans: x.ans, why: x.why, hints: ["Read the discovery again. Tap Hear it on the last screen if you want to listen."], remind: "Think back to what you read." }));
    quiz("Discovery check", items, "discover", () => { if (S.log.discover.first === items.length) badge("explorer"); done(); });
  };
}

/* ---------- 3. play ---------- */
function play() {
  const level2 = S.q.id > 30 && S.q.id <= EXTRA, words = S.q.kind === "words";
  const games = S.q.kind === "grammar" ? [gGaps, gSpot, gSayLines] : S.q.kind === "maths" ? [mDrag, mQuiz, mSpot, mCalc] : S.q.practice ? [gMean, gSilly, gSayWords] : [gDrag, gMean, gSilly, gSayWords];
  if (words && S.q.gaps) games.splice(3, 0, gGaps);                       // Boss Quests from lesson 36: the chapter's grammar too
  if (S.q.spell || (words && level2)) games.splice(games.length - 1, 0, gSpell);
  if ((S.q.places || []).length) games.push(gPlaces);
  let i = 0;
  const nxt = () => { if (i >= games.length) { go(3); return; } const n = ++i; games[n - 1](nxt, n, games.length); };
  nxt();
}

// longer questions are easier to read in normal letters than in poster capitals
const askHTML = q => "<h3" + (q.length > 80 ? ' class="longq"' : "") + ">" + esc(q) + "</h3>";
function quiz(title, items, key, done) {
  S.log[key] = { first: 0, total: items.length, wrong: 0 };
  let q = 0;
  function show() {
    const it = items[q]; let tries = 0;
    const list = it.opts.map((t, i) => ({ t, i })), order = it.keep ? list : shuffle(list);
    S.now = it.q + (it.pre ? " " + it.pre.replace(/<[^>]+>/g, "") : "");
    stage.innerHTML = '<div class="card"><div class="small">' + esc(title) + " · question " + (q + 1) + " of " + items.length + "</div>" + askHTML(it.q) +
      (it.pre ? '<span class="sentq">' + it.pre + "</span>" : "") + (it.html || "") + '<div id="opts">' +
      order.map((o, k) => '<button class="opt" data-i="' + o.i + '"><b>' + "ABCDE"[k] + "</b><span>" + esc(o.t) + "</span></button>").join("") + '</div></div><div class="actions" id="act"></div>';
    say("Take your time. Tap Help me if you’d like a hint!", it.hints);
    [].forEach.call(stage.querySelectorAll(".opt"), b => { b.onclick = () => {
      if (b.disabled) return;
      if (+b.dataset.i === it.ans) {
        b.classList.add("ok");
        [].forEach.call(stage.querySelectorAll(".opt"), x => { x.disabled = true; });
        good();
        if (it.review) S.reviewRes[it.review] = tries ? { right: 0, wrong: tries } : { right: 1, wrong: 0 };
        if (tries === 0) { S.log[key].first++; addStars(2); if (it.w) wr(it.w, true); } else addStars(1);
        say(it.why, []);
        nextBtn(q < items.length - 1 ? "Next" : "Continue", () => {
          q++;
          if (q < items.length) show();
          else { if (key === "silly" || key === "spot") { if (S.log[key].first === items.length) badge("eyes"); } done(); }
        });
      } else {
        tries++; S.wrong++; S.log[key].wrong++; if (it.w) wr(it.w, false);
        b.classList.add("no"); b.disabled = true; oops();
        say(tries >= 2 && it.remind ? it.remind : "Hmm, not that one. Have another look!");
      }
    }; });
  }
  show();
}

function dragCore(done, n, total, heading, items, hints) {
  S.ctx = "Game: dragging answers into gaps";
  stage.innerHTML = '<div class="card"><div class="small">Game ' + n + " of " + total + ' · Drag it in</div><h3>' + esc(heading) + '</h3><p class="tiny">Or tap one, then tap a gap.</p>' +
    items.map(it => '<p class="sent">' + esc(it.s).replace("___", '<span class="gap" tabindex="0" data-ans="' + esc(it.ans) + '" data-key="' + esc(it.key) + '"></span>') + "</p>").join("") +
    '<div class="bank" id="bank">' + shuffle(items.map(i => i.ans)).map(a => '<button class="chip" data-w="' + esc(a) + '">' + esc(a) + "</button>").join("") + '</div></div><div class="actions" id="act"></div>';
  S.now = "Dragging answers into gaps";
  say(heading, hints);
  let sel = null, filled = 0, firstTry = 0;
  const bank = $("#bank");
  function select(ch) {
    if (sel === ch) { ch.classList.remove("sel"); sel = null; return; }
    [].forEach.call(bank.querySelectorAll(".chip"), c => c.classList.remove("sel"));
    ch.classList.add("sel"); sel = ch;
  }
  function place(ch, g) {
    if (g.classList.contains("filled") || ch.classList.contains("used")) return;
    const word = ch.dataset.w, tries = +(g.dataset.t || 0);
    if (word === g.dataset.ans) {
      g.textContent = word; g.classList.add("filled"); ch.classList.add("used"); ch.disabled = true; ch.classList.remove("sel"); sel = null; good(); filled++;
      if (tries === 0) { firstTry++; addStars(1); wr(g.dataset.key, true); }
      say("Yes! That fits perfectly.");
      if (filled === items.length) {
        S.log.drag = { first: firstTry, total: items.length, wrong: S.log.drag ? S.log.drag.wrong : 0 };
        if (S.log.drag.wrong <= 1) badge("drag");
        burst(); say("All in place. Nice work!", []); nextBtn("Next game", done);
      }
    } else {
      g.dataset.t = tries + 1; S.wrong++; S.log.drag = S.log.drag || { first: 0, total: items.length, wrong: 0 }; S.log.drag.wrong++;
      wr(g.dataset.key, false); oops(); shake(g); say("Hmm, “" + word + "” doesn’t fit there. Have another look!");
    }
  }
  [].forEach.call(stage.querySelectorAll(".gap"), g => {
    g.onclick = () => { if (sel) place(sel, g); };
    g.onkeydown = e => { if ((e.key === "Enter" || e.key === " ") && sel) { e.preventDefault(); place(sel, g); } };
  });
  [].forEach.call(bank.querySelectorAll(".chip"), ch => {
    ch.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!ch.classList.contains("used")) select(ch); } };
    ch.addEventListener("pointerdown", e => {
      if (ch.classList.contains("used")) return;
      e.preventDefault();
      const sx = e.clientX, sy = e.clientY; let ghost = null;
      const mv = ev => {
        if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) { ghost = ch.cloneNode(true); ghost.classList.add("ghost"); document.body.appendChild(ghost); ch.classList.add("lift"); }
        if (ghost) { ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px"; }
      };
      const up = ev => {
        window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
        if (ghost) {
          ghost.remove(); ch.classList.remove("lift");
          const t = document.elementFromPoint(ev.clientX, ev.clientY), g = t && t.closest ? t.closest(".gap") : null;
          if (g) place(ch, g);
        } else select(ch);
      };
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    });
  });
}

function gDrag(done, n, total) {
  const W = S.q.words;
  dragCore(done, n, total, "Drag each word into the right gap.", W.map(w => ({ s: w.gap, ans: w.w, key: w.w })),
    ["Read each sentence and ask: which word fits the feeling?"].concat(W.map(w => "“" + w.w + "” means " + w.mean + ".")));
}

/* ---------- Money Maths games ---------- */
// the small table, bar chart or tally that goes with a problem
function figHTML(f) {
  if (!f) return "";
  if (f.type === "table") return '<div class="fig"><table><tr>' + f.head.map(h => "<th>" + esc(h) + "</th>").join("") + "</tr>" + f.rows.map(r => "<tr>" + r.map((c, i) => (i ? "<td" + (c === "?" ? ' class="miss"' : "") + ">" + esc(c) + "</td>" : "<th>" + esc(c) + "</th>")).join("") + "</tr>").join("") + "</table></div>";
  if (f.type === "tally") {
    let x = 6, g = "";
    for (let i = 0; i < f.n; i++) { const k = i % 5; if (k < 4) { g += '<path d="M' + x + " 6V38" + '"/>'; x += 8; } else { g += '<path d="M' + (x - 36) + " 34L" + (x + 1) + ' 10"/>'; x += 12; } if (i % 25 === 24 && i < f.n - 1) { g += "|"; x = 6; } }
    return '<div class="fig tallyfig" role="img" aria-label="Tally marks in bundles of five">' + g.split("|").map(t => '<svg viewBox="0 0 224 44">' + t + "</svg>").join("") + "</div>";
  }
  const top = Math.max.apply(null, f.vals), n = Math.ceil(top / f.step), H = 150, W = 300, x0 = 40, bw = (W - x0) / f.vals.length;
  let g = "";
  for (let i = 0; i <= n; i++) { const y = 10 + H - H * i / n; g += '<path class="grid" d="M' + x0 + " " + y + "H" + W + '"/><text class="ax" x="' + (x0 - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + (i * f.step) + "</text>"; }
  f.vals.forEach((v, i) => { const h = H * v / (n * f.step), x = x0 + bw * i; g += '<rect x="' + (x + bw * 0.18).toFixed(1) + '" y="' + (10 + H - h).toFixed(1) + '" width="' + (bw * 0.64).toFixed(1) + '" height="' + h.toFixed(1) + '"/><text x="' + (x + bw / 2).toFixed(1) + '" y="178" text-anchor="middle">' + esc(f.labels[i]) + "</text>"; });
  return '<div class="fig barfig"><svg viewBox="0 0 304 186" role="img" aria-label="Bar chart">' + g + "</svg></div>";
}
function mProblems(ids) {
  const used = {}, out = [];
  ids.forEach(id => {
    let p, t = 0, a;
    do { p = M.gen(id, lvlOf(id)); a = M.fmt(p.ans, p.unit); t++; } while (t < 12 && used[a]);
    used[a] = 1; out.push(Object.assign({ id, ansS: a }, p));   // the sum makes sense on its own, so no table or chart is needed here
  });
  return out;
}
function mDrag(done, n, total) {
  S.ctx = "Game: dragging answers into the right sums";
  const ps = mProblems(S.q.skills);
  dragCore(done, n, total, "Drag each answer into the right sum.", ps.map(p => ({ s: p.expr + " = ___", ans: p.ansS, key: p.id })),
    ["Work out each sum in your head first.", "Start with the easiest one.", "Try the smallest numbers first."]);
}
function mQuiz(done, n, total) {
  S.ctx = "Game: picking the right answer to a business problem";
  const items = shuffle(S.q.skills).slice(0, 3).map(id => {
    const p = M.gen(id, lvlOf(id)), o = M.options(p);
    return { q: p.q, html: figHTML(p.fig), opts: o.opts, ans: o.ans, why: "Yes! " + p.why, w: id, hints: p.hint, remind: p.hint[0] };
  });
  quiz("Game " + n + " of " + total + " · Pick the answer", items, "mean", done);
}
function mSpot(done, n, total) {
  S.ctx = "Game: spotting the calculation that is wrong";
  const items = shuffle(S.q.skills).slice(0, 2).map(id => {
    const sp = M.spot(id, lvlOf(id));
    return { q: "One of these calculations is wrong. Which one?", opts: sp.opts, ans: sp.ans, why: "Spotted it! " + sp.why, w: id, hints: ["Work each one out yourself and compare."].concat(sp.hint), remind: "Work each one out yourself and compare." };
  });
  quiz("Game " + n + " of " + total + " · Spot the mistake", items, "spot", done);
}
function mCalc(done, n, total) {
  S.ctx = "Game: working out answers and tapping them in on the number pad";
  const ids = shuffle(S.q.skills).slice(0, 3);
  S.log.calc = { first: 0, total: ids.length, wrong: 0 };
  let i = 0;
  function show() {
    const id = ids[i], p = M.gen(id, lvlOf(id)); let val = "", tries = 0, fin = false;
    if (lsGet("wq_debug") === "1") window.__wqAns = p.ans;
    const pre = p.unit === "₹" ? "₹ " : "", suf = p.unit === "%" ? " %" : (p.unit && p.unit !== "₹" ? " " + p.unit : "");
    stage.innerHTML = '<div class="card"><div class="small">Game ' + n + " of " + total + " · Crunch the number · " + (i + 1) + " of " + ids.length + "</div>" + askHTML(p.q) + figHTML(p.fig) + '<div class="answer" id="disp" aria-live="polite"></div><div class="pad" id="pad">' +
      [7, 8, 9, 4, 5, 6, 1, 2, 3].map(d => '<button data-k="' + d + '">' + d + "</button>").join("") + '<button data-k="back" aria-label="Delete">⌫</button><button data-k="0">0</button><button class="go" data-k="ok" aria-label="Check">✓</button></div></div><div class="actions" id="act"></div>';
    S.now = p.q;
    say("Work it out, then tap the number in. Tap Help me if you’re stuck!", p.hint);
    const draw = () => { $("#disp").textContent = pre + (val || "?") + (val ? suf : ""); };
    draw();
    [].forEach.call($("#pad").querySelectorAll("button"), b => { b.onclick = () => {
      if (fin) return;
      const k = b.dataset.k;
      if (k === "back") { val = val.slice(0, -1); draw(); return; }
      if (k !== "ok") { if (val.length < 7) val += k; draw(); return; }
      if (!val) { say("Tap some digits first."); return; }
      if (+val === p.ans) {
        fin = true; good();
        if (tries === 0) { S.log.calc.first++; addStars(3); wr(id, true); } else addStars(1);
        $("#disp").classList.add("ok"); say("Yes! " + p.why, []);
        nextBtn(i < ids.length - 1 ? "Next" : "Finish the games", () => { i++; if (i < ids.length) show(); else { if (S.log.calc.first === ids.length) badge("calc"); done(); } });
      } else {
        tries++; S.wrong++; S.log.calc.wrong++; wr(id, false); oops(); shake($("#disp")); val = ""; draw();
        if (tries >= 3) {
          fin = true; say("The answer is " + M.fmt(p.ans, p.unit) + ". " + p.why, []);
          nextBtn(i < ids.length - 1 ? "Next" : "Finish the games", () => { i++; if (i < ids.length) show(); else done(); });
        } else say("Not quite. " + p.hint[Math.min(tries - 1, p.hint.length - 1)]);
      }
    }; });
  }
  show();
}

function gMean(done, n, total) {
  S.ctx = "Game: picking the right meaning";
  const W = S.q.words;
  const items = shuffle(W).slice(0, 3).map(w => ({
    q: w.quiz.q, opts: w.quiz.opts, ans: w.quiz.ans, why: w.quiz.why, w: w.w,
    hints: ["Remember: “" + w.w + "” means " + w.mean + ".", "Cross out the answers that can’t be right."],
    remind: "Remember, “" + w.w + "” means " + w.mean + "."
  }));
  quiz("Game " + n + " of " + total + " · Pick the meaning", items, "mean", done);
}
function gSilly(done, n, total) {
  S.ctx = "Game: spotting the silly sentence that uses a word wrongly";
  const items = shuffle(S.q.words).slice(0, 2).map(w => ({
    q: "One sentence uses “" + w.w + "” in a silly way. Which one?", opts: w.silly.opts, ans: w.silly.ans, why: w.silly.why, w: w.w,
    hints: ["“" + w.w + "” means " + w.mean + ". Which sentence doesn’t match that?"],
    remind: "Remember, “" + w.w + "” means " + w.mean + "."
  }));
  quiz("Game " + n + " of " + total + " · Spot the silly one", items, "silly", done);
}
// the review box a grammar question belongs to (a Boss Quest question remembers the lesson it came from)
const ruleOf = x => x.rule || (S.q.boss || S.q.practice ? undefined : "rule:" + S.q.id);
function gGaps(done, n, total) {
  S.ctx = "Game: choosing the right word to fill each gap";
  const items = S.q.gaps.map(g => ({
    q: "Fill the gap", pre: esc(g.s).replace("___", "<b>_____</b>"), opts: g.opts, ans: g.ans, why: g.why, w: ruleOf(g),
    hints: [g.tip || S.q.tip, "Read the sentence out loud with each choice. Which one sounds right?"], remind: g.tip || S.q.tip
  }));
  quiz("Game " + n + " of " + total + " · Fill the gap", items, "gaps", done);
}
function gSpot(done, n, total) {
  S.ctx = "Game: spotting the correct sentence";
  const items = S.q.spot.map(s => ({ q: s.q, opts: s.opts, ans: s.ans, why: s.why, w: ruleOf(s), hints: [s.tip || S.q.tip, "Read each choice out loud, one at a time."], remind: s.tip || S.q.tip }));
  quiz("Game " + n + " of " + total + " · Spot the right one", items, "spot", done);
}

/* World Explorer questions: half about the capital or clue, half about finding the pin */
function gPlaces(done, n, total) {
  S.ctx = "Game: World Explorer, capitals and finding places on a map";
  const P = shuffle(S.q.places), known = (APP.state.words || []).filter(w => w.type === "place");
  const others = (p, key) => {                                            // wrong answers: from this lesson first, then from places she has met
    const pool = shuffle(S.q.places.filter(x => x.unit !== p.unit)).map(x => ({ name: x.name, cap: x.cap || "" })).concat(shuffle(known).map(w => ({ name: w.label, cap: w.capital ? w.mean : "" })));
    const out = [];
    pool.forEach(x => { if (out.length < 2 && x[key] && x.name !== p.name && x[key] !== p[key] && !(p.cap && x.cap === p.cap) && out.indexOf(x[key]) < 0) out.push(x[key]); });
    return out;
  };
  const items = P.map((p, i) => {
    const same = P.filter(x => x.map === p.map), hint = p.cap ? "The capital of " + p.name + " is " + p.cap + "." : p.name + " is " + p.clue + ".";
    if (i % 2 === 1 && same.length >= 3) {
      const opts = same.map((x, k) => "Pin " + (k + 1));
      return { q: "Which pin is " + p.name + "?", html: mapHTML(same), opts, ans: same.indexOf(p), keep: true, why: "Found it! " + p.note, w: p.unit, hints: ["Think back to the map you explored. Was it near the top or the bottom?", "Cross out the pins that you know."], remind: "Picture the map you explored. Which pin was it?" };
    }
    if (p.cap) {
      const caps = others(p, "cap");
      if (caps.length === 2 && i % 4 === 0) return { q: "What is the capital of " + p.name + "?", opts: [p.cap].concat(caps), ans: 0, why: "Yes! " + hint, w: p.unit, hints: ["Say each one out loud after the name. Which one sounds right?", p.note], remind: p.note };
    }
    const names = others(p, "name");
    return { q: p.cap ? "Which place has the capital " + p.cap + "?" : "Which of these is " + p.clue + "?", opts: [p.name].concat(names), ans: 0, why: "Yes! " + hint, w: p.unit, hints: ["Cross out the ones you’re sure about.", "Which one did you explore most recently?"], remind: "Think back to the pins you tapped." };
  });
  quiz("Game " + n + " of " + total + " · World Explorer", items, "places", () => { if (S.log.places.first === items.length) badge("mapper"); done(); });
}

/* Spelling: hear the word, then tap its letters in order */
function gSpell(done, n, total) {
  S.ctx = "Game: spelling words with letter tiles";
  let list;
  if (S.q.spell) {
    const mine = (APP.state.words || []).filter(w => w.type === "word" && w.w.length > 4 && w.w.length < 13).sort((a, b) => a.box - b.box || b.wrong - a.wrong).slice(0, 12);
    list = shuffle(mine).slice(0, 6);
  } else list = shuffle(S.q.words).slice(0, 2).map(w => ({ w: w.w, mean: w.mean, emoji: w.emoji, say: w.say }));
  if (!list.length) { done(); return; }
  S.log.spell = { first: 0, total: list.length, wrong: 0 };
  let k = 0;
  function show() {
    const x = list[k], tiles = shuffle(x.w.split("").map((c, i) => ({ c, i }))); let ans = [], tries = 0, fin = false;
    if (tiles.map(t => t.c).join("") === x.w) tiles.reverse();
    stage.innerHTML = '<div class="card center"><div class="small">Game ' + n + " of " + total + " · Spell it · " + (k + 1) + " of " + list.length + '</div><div class="scene" aria-hidden="true">' + esc(x.emoji || "🐝") + '</div><p class="story">' + esc(x.mean) + '</p><div class="row"><button class="btn alt" id="ls">Hear the word</button></div>' +
      '<div class="letters" id="ans" aria-live="polite"></div><div class="letters bank2" id="pool"></div><div class="row"><button class="mini" id="undo">Take back</button></div></div><div class="actions" id="act"></div>';
    S.now = "Spelling a word that means: " + x.mean;
    say("Listen to the word, then tap its letters in order.", ["It has " + x.w.length + " letters and starts with “" + x.w[0].toUpperCase() + "”.", x.say ? "Say it in parts: " + x.say + "." : "Say it slowly, one part at a time.", "It ends with “" + x.w.slice(-3) + "”."]);
    speak(x.w, 0.7);
    $("#ls").onclick = () => speak(x.w, 0.6, true);
    const next = () => nextBtn(k < list.length - 1 ? "Next word" : "Continue", () => { k++; if (k < list.length) show(); else { if (S.log.spell.first === list.length) badge("speller"); done(); } });
    function draw() {
      $("#ans").innerHTML = x.w.split("").map((c, i) => '<span class="' + (ans[i] ? "on" : "") + '">' + (ans[i] ? esc(ans[i].c) : "") + "</span>").join("");
      $("#pool").innerHTML = tiles.map(t => '<button data-i="' + t.i + '"' + (ans.indexOf(t) > -1 || fin ? " disabled" : "") + ">" + esc(t.c) + "</button>").join("");
      $("#undo").disabled = fin || !ans.length;
      [].forEach.call($("#pool").querySelectorAll("button"), b => { b.onclick = () => { ans.push(tiles.filter(t => t.i === +b.dataset.i)[0]); if (ans.length === x.w.length) check(); draw(); }; });
    }
    function check() {
      if (ans.map(t => t.c).join("") === x.w) {
        fin = true; good(); burst(); $("#ans").classList.add("good");
        if (tries === 0) { S.log.spell.first++; addStars(2); wr(x.w, true); } else addStars(1);
        say("Yes! " + x.w.toUpperCase().split("").join("-") + ". Perfect.", []); next();
        return;
      }
      tries++; S.wrong++; S.log.spell.wrong++; wr(x.w, false); oops(); shake($("#ans"));
      let keep = 0; while (ans[keep].c === x.w[keep]) keep++;               // keep the part that is right
      ans = ans.slice(0, keep);
      if (tries >= 3) { fin = true; ans = []; x.w.split("").forEach(c => { ans.push(tiles.filter(t => t.c === c && ans.indexOf(t) < 0)[0]); }); say("Here it is: " + x.w + ". You’ll get another go another day.", []); next(); }
      else say(keep ? "The first " + (keep === 1 ? "letter is" : keep + " letters are") + " right! What comes next?" : "Hmm, listen once more. Which letter does it start with?");
    }
    $("#undo").onclick = () => { ans.pop(); draw(); };
    draw();
  }
  show();
}

function sayGame(n, total, targets, done, isWords) {
  S.ctx = "Game: saying " + (isWords ? "words" : "sentences") + " aloud";
  S.log.say = { ok: 0, self: 0, total: targets.length };
  let k = 0;
  function show() {
    const x = targets[k]; let got = false;
    stage.innerHTML = '<div class="card center"><div class="small">Game ' + n + " of " + total + " · Say it aloud · " + (k + 1) + " of " + targets.length + "</div>" +
      (isWords ? '<div class="bigword">' + esc(x.text) + '</div><div class="resp">' + esc(x.say) + '</div><p class="tiny">' + esc(x.tip) + "</p>" : '<div class="sayline">' + esc(x.text) + "</div>") +
      '<div class="row"><button class="btn alt" id="ls">Listen</button><button class="btn" id="mic">Say it</button></div><p class="stat" id="stat" aria-live="polite"></p><button class="mini" id="self">I said it out loud</button></div><div class="actions" id="act"></div>';
    S.now = "Saying " + x.text;
    say(isWords ? "Listen first, then say “" + x.text + "” like me. " + x.tip : "Listen to me read it, then you read it. Take it slowly!",
        isWords ? ["Break it into parts: " + x.say + ".", "Say it slowly first, then a bit faster."] : ["Read it in small chunks, then say the whole thing.", "Listen again, then copy the rhythm."]);
    const win = self => {
      if (got) return; got = true;
      if (self) { S.log.say.self++; addStars(1); } else { S.log.say.ok++; addStars(3); }
      good(); burst(); $("#stat").textContent = "⭐ Great job!"; say("Lovely! That sounded really good.", []);
      nextBtn(k < targets.length - 1 ? "Next one" : "Finish the games", () => { k++; if (k < targets.length) show(); else { if (S.log.say.ok >= 1) badge("sound"); done(); } });
    };
    $("#ls").onclick = () => speak(x.text, isWords ? 0.65 : 0.85, isWords);
    $("#self").onclick = () => win(true);
    $("#mic").onclick = () => {
      $("#stat").textContent = "🎤 Listening… say it now!";
      listen(r => {
        if (got) return;
        if (r.heard) {
          if (heardMatch(x.text, r.heard)) win(false);
          else { $("#stat").textContent = "I heard “" + r.heard[0] + "”. Try again!"; say("Close! Listen once more, then try again." + (x.tip ? " " + x.tip : "")); }
        } else $("#stat").textContent = "The mic isn’t working here. Say it out loud, then tap “I said it out loud”.";
      });
    };
  }
  show();
}
function gSayWords(done, n, total) {
  const W = S.q.words, idx = S.q.say || [0, 1];
  sayGame(n, total, idx.map(i => ({ text: W[i].w, say: W[i].say, tip: W[i].tip })), done, true);
}
function gSayLines(done, n, total) {
  sayGame(n, total, S.q.say.map(t => ({ text: t })), done, false);
}

/* ---------- 4. create ---------- */
function create() {
  S.ctx = S.q.kind === "grammar" ? "Building sentences from scrambled words" : S.q.kind === "maths" ? "A shop challenge" : "Making a silly sentence of her own";
  if (S.q.kind === "grammar") unscramble(S.q.build, S.q.compose ? compose : () => nextBtn("Finish the quest", () => go(4)));
  else if (S.q.kind === "maths") createMaths();
  else createWords();
}

function createWords() {
  const W = S.q.words;
  let pick = { w: null, a: null, b: null }, made = false;
  stage.innerHTML = '<div class="card"><div class="small">Make your own</div><h3>Build a silly sentence!</h3><p class="tiny">Pick one from each row.</p><div class="lbl">Pick a word</div><div class="chips" id="g1"></div>' +
    '<div id="more" hidden><div class="lbl">Pick how it starts</div><div class="chips" id="g2"></div><div class="lbl">Pick how it ends</div><div class="chips" id="g3"></div></div>' +
    '<div class="preview" id="pv">Pick a word to begin.</div><div class="row"><button class="btn alt" id="rd" disabled>Read it aloud</button><button class="btn" id="ok" disabled>I love it!</button></div></div><div class="actions" id="act"></div>';
  S.now = "Building a silly sentence";
  say("Now it’s your turn! Build the silliest sentence you can.", ["Try a word you’re not so sure about. A silly sentence helps you remember it."]);
  const sentence = () => pick.a + " " + pick.w + " " + pick.b;
  const ready = () => pick.w && pick.a && pick.b;
  function upd() {
    $("#pv").innerHTML = pick.w ? esc(pick.a || "…") + " <b>" + esc(pick.w) + "</b> " + esc(pick.b || "…") : "Pick a word to begin.";
    $("#rd").disabled = !ready(); $("#ok").disabled = !ready();
  }
  function grp(id, arr, key, onPick) {
    const box = $(id);
    box.innerHTML = arr.map(a => '<button class="chip pick" data-v="' + esc(a) + '">' + esc(a) + "</button>").join("");
    [].forEach.call(box.querySelectorAll(".chip"), b => { b.onclick = () => {
      [].forEach.call(box.querySelectorAll(".chip"), c => c.classList.remove("sel"));
      b.classList.add("sel"); pick[key] = b.dataset.v; if (onPick) onPick(); upd();
    }; });
  }
  grp("#g1", W.map(x => x.w), "w", () => {
    const x = W.filter(v => v.w === pick.w)[0]; pick.a = null; pick.b = null;
    $("#more").hidden = false; grp("#g2", x.build.a, "a"); grp("#g3", x.build.b, "b");
  });
  upd();
  $("#rd").onclick = () => { if (ready()) speak(sentence()); };
  $("#ok").onclick = () => {
    if (!ready()) return;
    const text = sentence();
    if (!S.created.some(c => c.text === text)) S.created.push({ word: pick.w, text });
    if (!made) { made = true; addStars(3); badge("story"); burst(); say("Ha! That’s a great sentence. Press the speaker to hear it, or build another!", []); nextBtn("Finish the quest", () => go(4)); }
    else say("Even better! Build more, or finish the quest.");
  };
}

/* Write your own piece: one choice for each line. Nothing is right or wrong here. */
function compose() {
  const c = S.q.compose, poem = S.q.label === "Poetry", pick = c.steps.map(() => null); let made = false;
  S.ctx = "Writing her own piece: " + c.title; S.now = c.title; window.scrollTo(0, 0);
  stage.innerHTML = '<div class="card"><div class="small">' + esc(c.emoji) + " Make it yours</div><h3>" + esc(c.title) + '</h3><p class="tiny">' + esc(c.how) + "</p>" +
    c.steps.map((st, i) => '<div class="lbl">' + (i + 1) + ". " + esc(st.label) + '</div><div class="chips col" data-s="' + i + '">' + st.opts.map((o, k) => '<button class="chip pick" data-k="' + k + '">' + esc(o) + "</button>").join("") + "</div>").join("") +
    '<div class="preview pre" id="pv">Your piece will appear here.</div><div class="row"><button class="btn alt" id="rd" disabled>Read it aloud</button><button class="btn" id="ok" disabled>I love it!</button></div></div><div class="actions" id="act"></div>';
  say("Now you’re the writer! Pick the lines you like best. There are no wrong answers.", ["Read it from the top each time you add a line.", "Does it all go together? You can change any line."]);
  const text = () => c.steps.map((st, i) => (pick[i] == null ? null : st.opts[pick[i]])).filter(Boolean).join("\n");
  [].forEach.call(stage.querySelectorAll(".chips"), box => { [].forEach.call(box.querySelectorAll(".chip"), b => { b.onclick = () => {
    [].forEach.call(box.querySelectorAll(".chip"), x => x.classList.remove("sel")); b.classList.add("sel"); pick[+box.dataset.s] = +b.dataset.k;
    $("#pv").textContent = text(); $("#rd").disabled = $("#ok").disabled = pick.some(p => p == null);
  }; }); });
  $("#rd").onclick = () => speak(text());
  $("#ok").onclick = () => {
    const t = text();
    S.created = S.created.filter(x => x.word !== "my writing").concat({ word: "my writing", text: t });     // keep the newest version
    if (!made) { made = true; addStars(3); badge("writer"); burst(); say(poem ? "What a poem! Now read it aloud, like you’re on a stage." : "That is really good writing. Read it aloud and hear how it sounds!", []); nextBtn("Finish the quest", () => go(4)); }
    else say("Even better! Change more, or finish the quest.");
  };
}

function shopDone(text, stars, msg) {
  S.created.push({ word: "shop", text });
  addStars(stars); badge("shopkeeper"); burst(); say(msg, []);
  nextBtn("Finish the quest", () => go(4));
}
// A few days in business, with one money choice each day
function createDays(c) {
  const inr = M.inr, signed = d => (d < 0 ? "−" + inr(-d) : "+" + inr(d)); let i = 0, money = c.start, bestPicks = 0;
  const best = c.start + c.days.reduce((s, d) => s + Math.max.apply(null, d.opts.map(o => o.d)), 0);
  function show() {
    const d = c.days[i], order = shuffle(d.opts), top = Math.max.apply(null, d.opts.map(o => o.d));
    S.now = d.t;
    stage.innerHTML = '<div class="card"><div class="small">Shop challenge · choice ' + (i + 1) + " of " + c.days.length + "</div>" + (i ? "" : '<p class="tiny">' + esc(c.prompt) + "</p>") + '<div class="totalbar" id="tot">Your money: ' + inr(money) + '</div><p class="story">' + esc(d.t) + '</p><div id="opts">' +
      order.map((o, k) => '<button class="opt" data-k="' + k + '"><b>' + "ABC"[k] + "</b><span>" + esc(o.n) + "</span></button>").join("") + '</div><div class="preview" id="pv" hidden></div></div><div class="actions" id="act"></div>';
    say(i ? "What will you do this time?" : "Work each choice out before you tap. What leaves you with the most money?", ["Work out what each choice does to your money.", "Write both sums down and compare them."]);
    [].forEach.call(stage.querySelectorAll(".opt"), b => { b.onclick = () => {
      const o = order[+b.dataset.k], other = order.filter(x => x !== o)[0], isBest = o.d === top;
      [].forEach.call(stage.querySelectorAll(".opt"), x => { x.disabled = true; }); b.classList.add(isBest ? "ok" : "sel2");
      money += o.d; if (isBest) { bestPicks++; good(); }
      $("#tot").textContent = "Your money: " + inr(money) + (o.d ? " (" + signed(o.d) + ")" : "");
      $("#pv").hidden = false; $("#pv").innerHTML = esc(o.t) + (isBest ? "" : '<br><span class="small">The other way: ' + esc(other.t) + "</span>");
      say(isBest ? "Smart choice! " + o.t : "Good to know! " + o.t, []);
      if (i < c.days.length - 1) nextBtn("Next", () => { i++; show(); });
      else nextBtn("See how you did", () => {
        const text = "Made " + bestPicks + " of " + c.days.length + " best choices and ended with " + inr(money);
        stage.innerHTML = '<div class="card center"><div class="small">Shop challenge</div><div class="scene" aria-hidden="true">' + esc(S.q.emoji) + "</div><h3>You ended with " + inr(money) + '</h3><p class="tiny">You started with ' + inr(c.start) + ". The best anyone could do is " + inr(best) + '.</p></div><div class="actions" id="act"></div>';
        shopDone(text, bestPicks === c.days.length ? 3 : bestPicks * 2 >= c.days.length ? 2 : 1, bestPicks === c.days.length ? "Every choice was the best one. What a boss!" : "You made " + bestPicks + " of " + c.days.length + " best choices. Every shopkeeper learns by trying!");
      });
    }; });
  }
  show();
}
function createMaths() {
  const c = S.q.create, inr = M.inr;
  S.now = c.prompt;
  if (c.type === "days") { createDays(c); return; }
  if (c.type === "budget") {
    let basket = [];
    stage.innerHTML = '<div class="card"><div class="small">Shop challenge</div><h3>Fill the basket</h3><p class="tiny">' + esc(c.prompt) + '</p><div class="shopgrid" id="items">' +
      c.items.map((it, i) => '<button class="shopitem" data-i="' + i + '"><span>' + esc(it.e) + "</span><b>" + esc(it.n) + "</b><small>" + inr(it.p) + "</small></button>").join("") +
      '</div><div class="lbl">Your basket <span class="small">(tap an item to take it out)</span></div><div class="chips" id="basket"></div><div class="totalbar" id="tot"></div><div class="row"><button class="btn" id="ok" disabled>I’m done!</button></div></div><div class="actions" id="act"></div>';
    say("Tap items to add them to the basket. Try to hit the target exactly!", ["Start with the biggest item that fits.", "Then fill the gap with smaller items.", "Add up as you go. Tap an item in the basket if you go over."]);
    const total = () => basket.reduce((s, i) => s + c.items[i].p, 0);
    const draw = () => {
      const t = total(), over = t > c.target;
      $("#basket").innerHTML = basket.map((ix, k) => '<button class="chip pick" data-k="' + k + '">' + esc(c.items[ix].e + " " + inr(c.items[ix].p)) + "</button>").join("") || '<span class="tiny" style="margin:0">Empty so far.</span>';
      $("#tot").className = "totalbar" + (over ? " over" : t === c.target ? " exact" : "");
      $("#tot").textContent = "Total " + inr(t) + " of " + inr(c.target) + (over ? " · over by " + inr(t - c.target) : t === c.target ? " · perfect!" : "");
      $("#ok").disabled = t === 0 || over;
      [].forEach.call($("#basket").querySelectorAll(".chip"), b => { b.onclick = () => { basket.splice(+b.dataset.k, 1); draw(); }; });
    };
    [].forEach.call($("#items").querySelectorAll(".shopitem"), b => { b.onclick = () => { basket.push(+b.dataset.i); good(); draw(); }; });
    draw();
    $("#ok").onclick = () => {
      const t = total(), diff = c.target - t;
      const names = basket.map(ix => c.items[ix].n).join(", ");
      const text = "Basket of " + inr(t) + " for a " + inr(c.target) + " budget: " + names;
      $("#ok").disabled = true; [].forEach.call(stage.querySelectorAll(".shopitem,#basket .chip"), x => { x.disabled = true; });
      if (diff === 0) shopDone(text, 3, "Exactly " + inr(c.target) + "! A perfect basket.");
      else if (diff <= 10) shopDone(text, 2, "So close! Only " + inr(diff) + " short of the target. Great shopping.");
      else shopDone(text, 1, "Good try! You still had " + inr(diff) + " left to spend.");
    };
  } else if (c.type === "price") {
    const profitAt = p => { const rev = p <= c.market ? p * c.qty : 0; return rev - (c.cost * c.qty + (c.fixed || 0)); };
    const best = Math.max.apply(null, c.options.map(profitAt));
    let pick = null;
    stage.innerHTML = '<div class="card"><div class="small">Shop challenge</div><h3>Set your price</h3><p class="tiny">' + esc(c.prompt) + '</p><div class="meanbox">' + esc(c.e) + " Each costs you " + inr(c.cost) + " · you made " + c.qty + (c.fixed ? " · fixed costs " + inr(c.fixed) : "") + " · customers pay up to " + inr(c.market) + '</div>' +
      '<div class="lbl">Pick a price</div><div class="chips" id="opts2">' + c.options.map(o => '<button class="chip pick" data-p="' + o + '">' + inr(o) + "</button>").join("") + '</div><div class="preview" id="pv">Pick a price to see what happens.</div><div class="row"><button class="btn" id="ok" disabled>Lock in this price</button></div></div><div class="actions" id="act"></div>';
    say("Pick a price and I’ll show you what happens to your money.", ["Profit = money in − money out.", "If the price is too high, nobody buys.", "Compare a few prices before you lock one in."]);
    [].forEach.call($("#opts2").querySelectorAll(".chip"), b => { b.onclick = () => {
      [].forEach.call($("#opts2").querySelectorAll(".chip"), x => x.classList.remove("sel")); b.classList.add("sel"); pick = +b.dataset.p;
      const sells = pick <= c.market, rev = sells ? pick * c.qty : 0, out = c.cost * c.qty + (c.fixed || 0), pr = rev - out;
      $("#pv").innerHTML = (sells ? "Money in: " + c.qty + " × " + inr(pick) + " = <b>" + inr(rev) + "</b>" : "<b>Too expensive!</b> Nobody buys at " + inr(pick) + ", so money in is <b>₹0</b>") +
        "<br>Money out: " + c.qty + " × " + inr(c.cost) + (c.fixed ? " + " + inr(c.fixed) : "") + " = <b>" + inr(out) + "</b><br>Profit: <b class=\"" + (pr > 0 ? "good" : "warn") + "\">" + (pr < 0 ? "−" + inr(-pr) + " (a loss)" : inr(pr)) + "</b>";
      $("#ok").disabled = false;
    }; });
    $("#ok").onclick = () => {
      const pr = profitAt(pick), out = c.cost * c.qty + (c.fixed || 0);
      const text = "Priced " + c.item + " at " + inr(pick) + ": profit " + (pr < 0 ? "−" + inr(-pr) : inr(pr));
      $("#ok").disabled = true; [].forEach.call($("#opts2").querySelectorAll(".chip"), x => { x.disabled = true; });
      if (pr === best) shopDone(text, 3, "The best price! Customers still buy and you earn the most: " + inr(pr) + ".");
      else if (pr > 0) shopDone(text, 2, "A profit of " + inr(pr) + ". But customers would still pay more. Could you earn more?");
      else shopDone(text, 1, "That price loses money. Remember: money in has to beat money out (" + inr(out) + ").");
    };
  } else {   // sale
    const saleAt = d => c.mrp - c.mrp * d / 100;
    const goodOnes = c.options.filter(d => saleAt(d) - c.cost > 0), bestD = Math.max.apply(null, goodOnes.length ? goodOnes : [0]);
    let pick = null;
    stage.innerHTML = '<div class="card"><div class="small">Shop challenge</div><h3>Choose your sale</h3><p class="tiny">' + esc(c.prompt) + '</p><div class="meanbox">' + esc(c.e) + " " + esc(c.item) + ": cost " + inr(c.cost) + ", MRP " + inr(c.mrp) + '</div>' +
      '<div class="lbl">Pick a discount</div><div class="chips" id="opts2">' + c.options.map(o => '<button class="chip pick" data-p="' + o + '">' + o + "% off</button>").join("") + '</div><div class="preview" id="pv">Pick a discount to see your profit.</div><div class="row"><button class="btn" id="ok" disabled>Start the sale</button></div></div><div class="actions" id="act"></div>';
    say("Bigger discounts bring more customers, but watch your profit!", ["Sale price = MRP − discount.", "Profit = sale price − cost.", "Which is the biggest discount that still makes a profit?"]);
    [].forEach.call($("#opts2").querySelectorAll(".chip"), b => { b.onclick = () => {
      [].forEach.call($("#opts2").querySelectorAll(".chip"), x => x.classList.remove("sel")); b.classList.add("sel"); pick = +b.dataset.p;
      const sp = saleAt(pick), pr = sp - c.cost;
      $("#pv").innerHTML = pick + "% of " + inr(c.mrp) + " = " + inr(c.mrp * pick / 100) + " off<br>Sale price: <b>" + inr(sp) + "</b><br>Profit on each: <b class=\"" + (pr > 0 ? "good" : "warn") + "\">" + (pr < 0 ? "−" + inr(-pr) + " (a loss)" : inr(pr)) + "</b>";
      $("#ok").disabled = false;
    }; });
    $("#ok").onclick = () => {
      const pr = saleAt(pick) - c.cost;
      const text = pick + "% off " + c.item + ": sale price " + inr(saleAt(pick)) + ", profit " + (pr < 0 ? "−" + inr(-pr) : inr(pr)) + " each";
      $("#ok").disabled = true; [].forEach.call($("#opts2").querySelectorAll(".chip"), x => { x.disabled = true; });
      if (pick === bestD) shopDone(text, 3, "Smart! " + pick + "% off is the biggest sale that still earns a profit.");
      else if (pr > 0) shopDone(text, 2, "You still profit " + inr(pr) + " each. Could you afford a bigger discount?");
      else shopDone(text, 1, "That sale makes a loss on every item. Check sale price − cost first!");
    };
  }
}

function unscramble(sentences, done) {
  S.log.build = { first: 0, total: sentences.length, wrong: 0 };
  let i = 0;
  function show() {
    const target = sentences[i], toks = target.split(" ");
    const order = shuffle(toks.map((t, k) => ({ t, k })));
    let ans = [], tries = 0, solved = false;
    stage.innerHTML = '<div class="card"><div class="small">Build it · sentence ' + (i + 1) + " of " + sentences.length + '</div><h3>Put the words in order.</h3><p class="tiny">Tap a word to add it. Tap it again to take it back.</p><div class="dropline" id="ans"></div><div class="bank" id="pool"></div></div><div class="actions" id="act"></div>';
    S.now = "Unscrambling a sentence";
    say("Tap the words to build a sentence that makes sense.", ["Which word usually starts a sentence?", "Say it out loud and listen to how it sounds."]);
    function draw() {
      const line = $("#ans");
      line.innerHTML = ans.map(o => '<button class="chip pick placed" data-k="' + o.k + '">' + esc(o.t) + "</button>").join("") || '<span class="tiny" style="margin:0">Your sentence goes here.</span>';
      $("#pool").innerHTML = order.filter(o => ans.indexOf(o) < 0).map(o => '<button class="chip" data-k="' + o.k + '">' + esc(o.t) + "</button>").join("");
      if (solved) return;
      [].forEach.call($("#pool").querySelectorAll(".chip"), b => { b.onclick = () => { ans.push(order.filter(o => o.k === +b.dataset.k)[0]); draw(); check(); }; });
      [].forEach.call(line.querySelectorAll(".chip"), b => { b.onclick = () => { ans = ans.filter(o => o.k !== +b.dataset.k); draw(); }; });
    }
    function check() {
      if (ans.length !== toks.length) return;
      if (ans.map(o => o.t).join(" ") === target) {
        solved = true; $("#ans").classList.add("good"); good();
        if (tries === 0) { S.log.build.first++; addStars(3); } else addStars(1);
        speak(target); say("Perfect! “" + target + "”", []);
        nextBtn(i < sentences.length - 1 ? "Next sentence" : "Continue", () => {
          i++;
          if (i < sentences.length) show(); else { if (S.log.build.first === sentences.length) badge("builder"); done(); }
        });
      } else {
        tries++; S.wrong++; S.log.build.wrong++; oops(); shake($("#ans")); say("Not quite. Tap a word to take it back and try a new order.");
      }
    }
    draw();
  }
  show();
}

/* ---------- 5. report ---------- */
async function report() {
  clearInterval(S.timer); tick();
  S.ctx = "Quest report";
  stage.innerHTML = '<div class="card center"><div class="medal">⏳</div><p>Saving your quest…</p></div>';
  const payload = { v: 2, sid: S.sid, subject: S.subject, practice: !!S.q.practice, quest: S.q.id, today: today(), replay: S.replay, seconds: S.elapsed, stars: S.stars, hints: S.hints, wrong: S.wrong,
                    badges: S.badges, ratings: S.rate, log: S.log, created: S.created, wordRes: S.wordRes, reviewRes: S.reviewRes };
  let res = null, synced = true;
  try { res = await api("/api/session", { method: "POST", body: JSON.stringify(payload) }); }
  catch (e) { if (e.auth) { gate(); return; } synced = false; const p = pend(); p.push(payload); setPend(p); }
  clearResume(S.subject);                                  // saved (or queued to send later), so nothing to carry on
  try { await refresh(); } catch (e) { /* keep old state */ }
  const st = APP.state, cat = st.badgeCatalog;
  const maths = S.subject === "maths";
  const prac = !!S.q.practice;
  const qb = prac ? (cat.practice || { icon: "💪", name: "Practice Pro" }) : (cat[(maths ? "mquest:" : "quest:") + S.q.id] || { icon: "🏅", name: "Quest complete" });
  const newB = res ? res.newBadges : S.badges;
  const med = { bronze: "🥉", silver: "🥈", gold: "🥇" };
  const RATE = maths
    ? [["warm", "Quick-sums warm-up"], ["meet", "Learning the skills"], ["play", "The games"], ["create", "My shop challenge"]]
    : [["warm", "Warm-up match"], ["meet", S.q.kind === "grammar" ? "Learning the rules" : "Story cards"], ["play", "The games"], ["create", S.q.compose ? "Writing my own piece" : S.q.kind === "grammar" ? "Building sentences" : "Making my own sentence"]];
  const EM = [["😍", "Loved it"], ["🙂", "It was okay"], ["😴", "Boring"]];
  const words = S.q.kind === "words" ? S.q.words.map(x => ({ id: x.w, emoji: x.emoji, label: x.w, mean: x.mean }))
    : maths ? S.q.units.map(u => ({ id: u.id, emoji: u.emoji, label: u.name, mean: u.mean })) : [];
  const changed = res ? res.changed : [];
  const places = (S.q.places || []);
  const other = maths ? "english" : "maths", ovs = st.overview || {};
  const second = ovs[S.subject] && ovs[S.subject].level2 && ovs[other] && !ovs[other].playedToday
    ? '<p class="tiny">Feeling fresh? ' + META[other].name + " has your second quest for today. Tomorrow is fine too.</p>" : "";
  const isWriting = !maths && S.created.length && S.created[S.created.length - 1].word === "my writing";

  stage.innerHTML =
    '<div class="card hero"><div class="medal">' + esc(qb.icon) + '</div><h2>' + (prac ? "Practice complete!" : "Quest complete!") + '</h2><p>' + (prac ? "Those tricky ones are getting stronger." + (newB.indexOf("practice") > -1 ? " You earned the <b>Practice Pro</b> badge." : "") : "You earned the <b>" + esc(qb.name) + "</b> badge.") + '</p>' +
    (res && res.boss ? '<div class="card center"><div class="medal">' + ({ gold: "🥇", silver: "🥈", bronze: "🥉" })[res.boss.tier] + '</div><h3>Boss Quest beaten: ' + ({ gold: "Gold!", silver: "Silver!", bronze: "Bronze!" })[res.boss.tier] + '</h3><p>' +
      (res.boss.tier === "gold" ? "Wow, you know this chapter inside out." : res.boss.bridge ? "That was a tough one. A short Practice Time quest will make it feel easy. It’s waiting on the menu." : "Nicely done! A few tricky ones will keep coming back in your warm-ups.") + "</p></div>" : "") +
    (synced ? "" : '<p class="tiny">Saved on this device. It will sync when you’re back online.</p>') + '</div>' +
    '<div class="card"><div class="stats"><div><b>' + S.stars + '</b>stars</div><div><b>' + fmt(S.elapsed) + '</b>time</div><div><b>' + st.streak.count + '</b>day streak</div></div></div>' +
    (newB.length ? '<div class="card"><h3>New badges</h3><div class="shelf">' + newB.map(id => "<span>" + esc((cat[id] || { icon: "🏅" }).icon) + " " + esc((cat[id] || { name: id }).name) + "</span>").join("") + "</div></div>" : "") +
    (words.length ? '<div class="card"><h3>Today you learned</h3><div class="vgrid">' + words.map(x => {
      const c = changed.filter(z => z.w === x.id)[0];
      return '<div class="vcard ' + (c ? c.medal : "bronze") + '"><b>' + esc(x.emoji) + " " + esc(x.label) + "</b><span>" + esc(x.mean) + "</span><span>" + (c ? med[c.medal] + (c.isNew ? " · new in your vault" : "") + (maths && c.lvl ? " · Level " + c.lvl : "") : "🥉") + "</span></div>";
    }).join("") + '</div><p class="tiny" style="margin-top:10px">These ' + (maths ? "skills" : "words") + ' will come back in your warm-ups. Get them right to turn them silver and gold!</p></div>'
      : '<div class="card"><h3>Today you learned</h3><p>' + esc(S.q.rules.map(r => r.t).join(" · ")) + "</p></div>") +
    (places.length ? '<div class="card"><h3>🧭 Places you explored</h3><div class="shelf">' + places.map(p => { const c = changed.filter(z => z.w === p.unit)[0]; return "<span>" + (c ? med[c.medal] + " " : "") + esc(p.name) + "</span>"; }).join("") + '</div><p class="tiny" style="margin-top:10px">They will come back in your warm-ups too.</p></div>' : "") +
    (S.created.length ? '<div class="card"><h3>' + (maths ? "Your shop result" : isWriting ? "Your writing" : "Your sentence") + '</h3><p class="story pre">' + esc(S.created[S.created.length - 1].text) + '</p><button class="btn alt" id="hs">Hear it</button></div>' : "") +
    '<div class="card"><p>' + esc(st.rank.icon) + " <b>" + esc(st.rank.title) + "</b>" + (st.rank.next ? " · " + st.rank.next.need + " more badge" + (st.rank.next.need > 1 ? "s" : "") + " to become a " + esc(st.rank.next.title) : "") + "</p></div>" +
    '<div class="card"><h3>How was it, ' + esc(st.name) + '?</h3>' +
    RATE.map(r => '<div class="rate"><span>' + esc(r[1]) + '</span><div data-k="' + r[0] + '">' + EM.map(e => '<button data-e="' + e[0] + '" aria-label="' + e[1] + '">' + e[0] + "</button>").join("") + "</div></div>").join("") + "</div>" +
    second + '<div class="actions"><button class="btn alt" id="bk">Menu</button>' + (st.next && st.next.id !== S.q.id ? '<button class="btn" id="nq">Next lesson</button>' : "") + "</div>";

  const hs = $("#hs"); if (hs) hs.onclick = () => speak(S.created[S.created.length - 1].text);
  [].forEach.call(stage.querySelectorAll(".rate div"), d => {
    [].forEach.call(d.querySelectorAll("button"), b => { b.onclick = () => {
      [].forEach.call(d.querySelectorAll("button"), x => x.classList.remove("sel")); b.classList.add("sel");
      S.rate[d.dataset.k] = b.dataset.e;
      const o = {}; o[d.dataset.k] = b.dataset.e;
      api("/api/session/rate", { method: "POST", body: JSON.stringify({ sid: S.sid, ratings: o }) }).catch(() => {});
    }; });
  });
  $("#bk").onclick = top;
  const nq = $("#nq"); if (nq) nq.onclick = () => startQuest(st.next.id, false);
  chrome(true); setStars(S.stars);
  fanfare(); burst();
  say("You did it, " + st.name + "! Look at all those stars. Tell Dad which part was your favourite!", []);
  speak("You did it " + st.name + "! Great quest.");
}

/* ---------- boot ---------- */
async function init() {
  try { await flushPending(); await refresh(); }
  catch (e) { if (e.auth) { gate(e.message === "access" && ACCESS ? "That code didn’t work. Try again." : null); return; } offline(); return; }
  top();
}
if ("serviceWorker" in navigator) { window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {})); }
say("Hoo-hoo! Waking up…", []);
init();
})();
