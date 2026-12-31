{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const stage = $("#stage"), KEY = "werkroom-v1";
const BOOKING = "https://api.aiforbusiness.com/widget/bookings/salonwell-marketing";
const fresh = () => ({ at: "welcome", who: {}, a: {}, f: {}, helper: true, duel: 0, axes: {}, rev: null, pick: 0, ok: false, pages: {}, view: 0 });
let S = fresh(), claudeAsk = null, drive = null, downloads = null, ctl = null, busyBatches = new Set(), failed = new Set();

/* ---------- Claude ----------
   One door to the AI. In claude.ai the page uses the viewer's own Claude.
   On benjipow.com there is no AI yet: the client portal should set
   window.WERKROOM_ASK = async (prompt, {signal}) => parsedJSON
   to a function that calls a signed-in server endpoint. Never put an API key here. */
const canAsk = () => !!(window.WERKROOM_ASK || claudeAsk);
async function ask(prompt, { signal, tier = "default" } = {}) {
  const full = RULES + "\n\n" + prompt + "\n\nReply with JSON only, no code fence.";
  if (window.WERKROOM_ASK) return window.WERKROOM_ASK(full, { signal });
  return claudeAsk.json(full, { signal, modelTier: tier, cache: false });
}
const why = e => e?.code === "not_granted" ? "Claude wasn't given permission, so it can't read your answers. Try again to see the request, or copy your brief."
  : e?.code === "rate_limited" ? "Claude has hit a usage limit. Wait a few minutes, then try again. Your answers are saved."
  : "Claude didn't finish. Your answers are saved, so you can try again.";

/* ---------- state ---------- */
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const list = () => QUESTIONS.filter(q => !q.tracks || q.tracks.includes(S.a.track || "-"));
const done = q => S.a[q.id] !== undefined;
function steps() {
  const out = ["welcome", "who"];
  for (const p of PHASES) { if (p.n > 1) out.push("phase" + p.n); for (const q of list()) if (q.p === p.n) out.push(q.id); if (p.n === 4) out.push("style"); }
  return [...out, "send", "review", "book"];
}
const Q = id => QUESTIONS.find(q => q.id === id);
const phaseOf = at => Q(at)?.p || (/^phase/.test(at) ? +at.slice(5) : at === "style" ? 4 : at === "send" || at === "review" || at === "book" ? 5 : 1);
const share = p => { const qs = list().filter(q => q.p === p); return qs.length ? qs.filter(done).length / qs.length : 0; };
function percent() {
  if (S.at === "welcome" || S.at === "who") return 0;
  if (S.at === "review") return 90;
  if (S.at === "book") return 100;
  const p = phaseOf(S.at), from = PHASES[p - 1].pct, to = PHASES[p]?.pct || 90;
  return Math.round(from + (to - from) * share(p));
}
function go(at) {
  ctl?.abort(); ctl = null; if (live) { voice.stop(); live = null; } const s = steps(), dir = s.indexOf(at) < s.indexOf(S.at) ? -1 : 1;
  slide(dir, () => { S.at = at; save(); draw(); }); stage.focus({ preventScroll: true });
}
/* The answered slide leaves to the left while the next one comes in from the right. Back runs it the other way. */
function slide(dir, paint) {
  $$(".gone").forEach(g => g.remove());
  if (matchMedia("(prefers-reduced-motion:reduce)").matches || !stage.children.length) { paint(); scrollTo(0, 0); return; }
  const cs = getComputedStyle(stage), old = stage.cloneNode(true), room = $("#room");
  Object.assign(old.style, { left: stage.offsetLeft + "px", top: stage.offsetTop - scrollY + "px", width: stage.offsetWidth + 1 + "px", height: stage.offsetHeight + "px", background: cs.backgroundColor, color: cs.color, padding: cs.padding, display: cs.display });
  old.className = "gone"; old.inert = true; old.setAttribute("aria-hidden", "true"); old.removeAttribute("id"); old.removeAttribute("aria-live");
  old.querySelectorAll("[id]").forEach(n => n.removeAttribute("id"));
  paint(); scrollTo(0, 0); room.append(old);
  const o = { duration: 620, easing: "cubic-bezier(.7,0,.15,1)" };
  stage.getAnimations().forEach(a => a.cancel());
  stage.animate([{ transform: `translateX(${dir * 100}%)` }, { transform: "none" }], o);
  old.animate([{ transform: "none" }, { transform: `translateX(${dir * -100}%)` }], { ...o, fill: "forwards" }).onfinish = () => old.remove();
}
const move = d => { const s = steps(); go(s[Math.max(0, Math.min(s.length - 1, s.indexOf(S.at) + d))]); };

/* ---------- answers as text ---------- */
function answer(q, bare) {
  const v = S.a[q.id]; let t = "";
  if (v === undefined || v === null) return "";
  if (q.type === "text") t = v;
  else if (q.type === "one") { const o = q.opts.find(o => o[0] === v); t = o ? o[1] : v; }
  else if (q.type === "many") t = v.picks.join(", ") + (v.note ? `. In their words: ${v.note}` : "");
  else if (q.type === "duel") t = v.join(" / ");
  else if (q.type === "dials") t = q.dials.map(([k, l, r]) => { const n = v[k]; return Math.abs(n) < 12 ? `balanced between ${l} and ${r}` : `${Math.abs(n) > 32 ? "very " : ""}${n < 0 ? l : r}`; }).join("; ");
  const f = !bare && S.f[q.id];
  return t + (f?.more ? `\n  Follow-up: ${f.q}\n  ${f.more}` : "");
}
function brief() { // never includes the participant's name or email
  const st = houseStyle();
  return PHASES.map(p => `${p.name}\n` + list().filter(q => q.p === p.n).map(q => `- ${q.q}\n  ${answer(q) || "[SKIPPED]"}`).join("\n")).join("\n\n") + `\n\nHouse style: ${st[2]}. ${st[3]}`;
}
// The client's full record, name and email included. "> " marks their own words.
function answersMD() {
  const st = houseStyle(), quote = t => String(t).trim().split("\n").map(l => "> " + l).join("\n>\n"), out = [`# Brand Discovery: ${S.who.first} ${S.who.last}`, `Email: ${S.who.email}`, `Date: ${new Date().toLocaleDateString("en-US", { dateStyle: "long" })}`];
  for (const p of PHASES) {
    out.push(`## ${p.n}. ${p.name}`);
    for (const q of list().filter(q => q.p === p.n)) {
      const f = S.f[q.id], base = answer({ ...q, id: q.id }, true);
      out.push(`### ${q.q}`, base ? quote(base) : "*Skipped*");
      if (base && f?.more) out.push(`**Follow-up:** ${f.q}`, quote(f.more));
    }
  }
  return [...out, "## House style", `> ${st[2]}`, `> ${st[3]} ${st[4]}`].join("\n\n") + "\n";
}
function houseStyle() {
  const v = S.a.dials || {}; let best = STYLES[7], top = -1;
  for (const s of STYLES) { const n = ((v[s[0]] || 0) + (S.axes[s[0]] || 0) * .6) * s[1]; if (n > top) { top = n; best = s; } }
  return best;
}

/* ---------- drawing ---------- */
const row = (next, extra = "") => `<div class="row"><button class="go" id="next">${next}</button>${extra}<button class="ghost" id="back">Back</button></div>`;
function draw() {
  const at = S.at, q = Q(at), wide = at === "review" || at === "book";
  document.body.classList.toggle("wide", wide);
  document.body.dataset.room = phaseOf(at); document.body.dataset.at = at;
  $("#restart").hidden = at === "welcome";
  const p = PHASES[phaseOf(at) - 1];
  $("#where").textContent = at === "welcome" ? "" : at === "who" ? "Before we start" : at === "send" ? "Ready to submit" : at === "review" ? "Strategic review, 90%" : at === "book" ? "Your Brand OS playbook" : `${p.name}, ${percent()}%`;
  dress();
  if (at === "welcome") welcome(); else if (at === "who") who(); else if (/^phase/.test(at)) interlude(p);
  else if (at === "style") style(); else if (at === "send") send(); else if (at === "review") review(); else if (at === "book") book();
  else ({ text: textQ, one: oneQ, many: manyQ, duel: duelQ, dials: dialsQ })[q.type](q);
  $("#next")?.addEventListener("click", e => live ? settle().then(() => next(e)) : next(e)); $("#back")?.addEventListener("click", () => move(-1));
}

function dress() {
  const cloth = $("#cloth");
  if (!cloth.children.length) cloth.innerHTML = PHASES.map((p, i) => `<rect x="-10" y="${536 - i * 136}" width="920" height="138" fill="url(#f${p.n})"/>`).join("");
  const intro = S.at === "welcome";
  [...cloth.children].forEach((r, i) => r.style.transform = `scaleY(${intro ? 1 : share(i + 1)})`);
  const pts = []; const n = 9, s = 60 / n;
  for (let i = 0; i < n; i++) pts.push([i * s, 0], [i * s + s / 2, 3.5]);
  for (let i = 0; i < n; i++) pts.push([60, i * s], [56.5, i * s + s / 2]);
  for (let i = n; i > 0; i--) pts.push([i * s, 60], [i * s - s / 2, 56.5]);
  for (let i = n; i > 0; i--) pts.push([0, i * s], [3.5, i * s - s / 2]);
  const cur = phaseOf(S.at), st = steps();
  $("#swatches").innerHTML = PHASES.map(p => {
    const first = list().find(q => q.p === p.n), open = S.who.email && (p.n === 1 || share(p.n) > 0), full = share(p.n) === 1 || intro;
    return `<button data-go="${first.id}" ${open ? "" : "disabled"} ${!intro && cur === p.n ? 'aria-current="step"' : ""} aria-label="${p.name}, ${full && !intro ? "done" : Math.round(share(p.n) * 100) + "%"}">
      <svg viewBox="0 0 60 60" aria-hidden="true"><polygon points="${pts.map(a => a.join()).join(" ")}" fill="${full ? `url(#f${p.n})` : "#f1ecd6"}" ${full ? "" : 'stroke="#181d16" stroke-width="1" stroke-dasharray="3 3"'}/></svg><span>${p.short}</span></button>`;
  }).join("");
}

function welcome() {
  const back = S.who.email, ai = inClaude() || canAsk(); // without AI the quiz ends in a brief, so don't promise a playbook
  stage.innerHTML = `<h1 class="style">Get your brand fitted.</h1>
    <p>Answer one question at a time. Watch your brand get cut, pinned, and stitched. ${ai ? "Leave with a tagline, a story, and a 20-page Brand OS playbook made to measure." : "Leave with your house style and a complete brand brief, ready for a strategy call."}</p>
    <p class="hint">Five fabrics, about ${QUESTIONS.length - 2} questions, 20 minutes or so. Your answers save on this device as you go.</p>
    <div class="row"><button class="go" id="start">${back ? "Pick up where you left off" : "Start my fitting"}</button>${back ? '<button class="ghost" id="again">Start over</button>' : ""}</div>`;
  $("#start").onclick = () => go(back ? S.last || resume() : "who");
  $("#again")?.addEventListener("click", reset);
}
function resume() { if (S.ok) return "book"; if (S.rev) return "review"; const q = list().find(q => !done(q)); return q ? q.id : S.sent ? "review" : "send"; }

function who() {
  const w = S.who;
  stage.innerHTML = `<h1 class="long">Welcome to THE WERKROOM. Before we start, please submit your first name, last name, and email address.</h1>
    <p>These details will label your ${inClaude() || canAsk() ? "playbook" : "brief"}. They stay on this device until you choose to submit at the end. You can type or talk: ${inClaude() ? "Claude" : "your browser's own speech service"} turns your voice into text, and no recording is kept here.</p>
    <div class="two"><div><label for="first">First name</label><input id="first" type="text" autocomplete="given-name" value="${esc(w.first)}"></div>
    <div><label for="last">Last name</label><input id="last" type="text" autocomplete="family-name" value="${esc(w.last)}"></div></div>
    <label for="email">Email address</label><input id="email" type="email" autocomplete="email" value="${esc(w.email)}">
    ${canAsk() ? `<label class="check"><input id="helper" type="checkbox" ${S.helper ? "checked" : ""}><span>Let Claude read my answers as I go and ask a sharper follow-up when something's vague. Your name and email are left out.</span></label>` : ""}
    <p class="err" id="err" role="alert"></p>${row("Take my measurements")}`;
}

function interlude(p) {
  stage.innerHTML = `<h1>${p.title}</h1><p>${p.line}</p>${row("Cut the " + p.fabric)}`;
}

const head = q => `${q.before ? `<p>${esc(q.before)}</p>` : ""}<h1 class="${q.long || q.q.length > 60 ? "long" : ""}">${esc(q.q)}</h1>${q.hint ? `<p class="hint">${esc(q.hint)}</p>` : ""}`;
const skip = `<button class="ghost" id="skip">Skip for now</button>`;
const bindSkip = q => $("#skip")?.addEventListener("click", () => { if (!S.a[q.id]) S.a[q.id] = null; move(1); });

function textQ(q) {
  stage.innerHTML = `${head(q)}<label for="ans" hidden>Your answer</label><textarea id="ans" aria-label="Your answer">${esc(S.a[q.id])}</textarea>
    <div class="starters">${q.starters.map(s => `<button type="button" data-start="${esc(s)}">${esc(s.trim())}…</button>`).join("")}</div>
    <div id="fit"></div><p class="err" id="err" role="alert"></p>${row("Pin it", skip)}`;
  bindSkip(q);
  const t = $("#ans");
  t.oninput = () => { S.draft = { id: q.id, v: t.value }; save(); };
  if (S.draft?.id === q.id && S.draft.v) t.value = S.draft.v;
  $$("[data-start]").forEach(b => b.onclick = () => { t.value = t.value.trim() ? t.value.trimEnd() + " " + b.dataset.start : b.dataset.start; t.focus(); t.oninput(); });
  micBar(t);
  if (S.f[q.id]?.q && S.a[q.id]) showFit(q, S.f[q.id]);
  if (matchMedia("(pointer:fine)").matches) t.focus({ preventScroll: true });
}

/* ---------- voice: hold the mic and speak ----------
   claude.ai has its own dictation; anywhere else the browser's speech recognition does the job.
   Both end up as voice.start() / voice.stop() reporting to one mic at a time. */
let voice = null, live = null;
const heard = { partial: x => live?.partial(x), final: x => live?.final(x), state: (st, why) => live?.state(st, why) };
function browserVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  let rec = null, want = false, err = "";
  const listen = () => {
    rec = new SR(); err = "";
    rec.lang = navigator.language || "en-US"; rec.interimResults = true;
    rec.continuous = !/Android/i.test(navigator.userAgent); // Android repeats itself in continuous mode, so there each phrase is its own session
    rec.onstart = () => heard.state(want ? "listening" : "finishing");
    rec.onresult = e => {
      let guess = "";
      for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i][0].transcript; if (e.results[i].isFinal) heard.final(x); else guess += x; }
      heard.partial(guess);
    };
    rec.onerror = e => { if (e.error !== "no-speech" && e.error !== "aborted") err = /not-allowed/.test(e.error) ? "not_granted" : e.error; };
    rec.onend = () => { rec = null; if (want && !err) return listen(); want = false; heard.state("idle", err || "stopped"); }; // browsers stop at a pause; keep going while the mic is held
    rec.start();
  };
  return {
    start: async () => { want = true; heard.state("starting"); if (!rec) listen(); },
    stop: async () => { want = false; if (rec) { heard.state("finishing"); rec.stop(); } },
  };
}
function claudeVoice(d) { d.onPartial(e => heard.partial(e.text)); d.onFinal(e => heard.final(e.text)); d.onState(e => heard.state(e.state, e.reason)); return d; }
const MIC = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5v3M8.5 21.5h7"/></svg>';
const HOW = "Hold the mic and speak. Let go when you're done.";
function micBar(t) {
  if (!voice && inClaude() && voice !== false) { t.dataset.mic = "wait"; return; } // added as soon as claude.ai answers
  delete t.dataset.mic;
  const bar = document.createElement("div"); bar.className = "mic"; t.after(bar);
  if (!voice) { bar.innerHTML = `<span>${inClaude() ? "To speak your answers, open this in Chrome, Edge, or the Claude desktop app." : "To speak your answers, open this page in Chrome, Edge, or Safari."}</span>`; return; }
  bar.innerHTML = `<button type="button" aria-label="Hold to speak your answer">${MIC}</button><span role="status">${HOW}</span>`;
  const b = bar.firstChild, say = x => { bar.lastChild.textContent = x; };
  let st = "idle", base = "", down = false, since = 0, latched = false, late = false, byClick = false, swallow = false;
  const put = x => { t.value = x; t.dispatchEvent(new Event("input", { bubbles: true })); if (t.scrollHeight) t.scrollTop = t.scrollHeight; };
  const join = (a, x) => a.trim() ? a.trimEnd() + " " + x.trim() : x.trimStart();
  const show = () => {
    const on = st === "listening"; bar.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
    say(on ? (latched ? "Listening. Tap the mic to stop." : "Listening. Let go when you're done.") : st === "starting" ? "Getting the mic ready" : st === "finishing" ? "Catching your last words" : HOW);
  };
  const me = {
    field: t, done: null,
    partial: x => { if (x || st !== "idle") put(x ? join(base, x) : base); },
    final: x => { if (x.trim()) base = join(base, x); put(base); },
    state: (next, reason) => {
      st = next; show();
      if (st === "listening" && late) { late = false; voice.stop(); me.ready = true; } // they let go to answer the permission question
      if (st === "idle") {
        latched = down = late = false; if (live === me) live = null; me.done?.(); me.done = null;
        if (me.ready) { me.ready = false; say("The mic is ready. Hold it and speak."); }
        else if (reason === "not_granted") say("The mic is blocked. Allow it in your browser's settings, or type your answer.");
        else if (reason === "audio-capture") say("No microphone found. Type your answer instead.");
        else if (reason === "unavailable" || reason === "language-not-supported") { b.remove(); say("Voice isn't available here. Type your answer instead."); }
        else if (reason === "rate_limited") say("The mic is busy. Wait a moment, then hold it again.");
        else if (reason === "upstream_error" || reason === "network") say("The mic stopped working. Hold it to try again, or type.");
      }
    },
  };
  const begin = async () => {
    if (live && live !== me) await settle();
    live = me; me.ready = false; base = t.value; since = Date.now();
    try { await voice.start(); } catch (e) {
      if (e?.code === "no_gesture") { byClick = true; st = "idle"; live = null; show(); say("Tap the mic to start. Tap again to stop."); }
      else if (e?.code !== "stopped") me.state("idle", e?.code || "upstream_error");
    }
  };
  const press = () => {
    if (byClick) return;
    if (st !== "idle") { swallow = true; voice.stop(); return; }
    down = true; latched = false; late = false; begin();
  };
  const release = () => {
    if (swallow) { swallow = false; return; }
    if (!down) return; down = false;
    if (Date.now() - since < 350) { latched = true; show(); } // a quick tap keeps listening until the next tap
    else if (st === "starting") late = true;
    else if (st === "listening") voice.stop();
  };
  b.onpointerdown = e => { if (e.button) return; try { b.setPointerCapture(e.pointerId); } catch {} press(); };
  b.onpointerup = b.onpointercancel = release;
  b.oncontextmenu = e => e.preventDefault();
  b.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) press(); } };
  b.onkeyup = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); release(); } };
  b.onblur = () => { if (down) release(); };
  b.onclick = e => { if (byClick || (e.detail === 0 && !down)) { if (st !== "idle") voice.stop(); else { latched = true; begin(); } } }; // screen readers and strict browsers
  t.addEventListener("input", e => { if (e.isTrusted) base = t.value; });
}
// Finish listening and wait for the last words, so nothing spoken is lost when moving on.
function settle() {
  const m = live; if (!m) return Promise.resolve();
  return new Promise(ok => { m.done = ok; voice.stop(); setTimeout(ok, 2500); });
}

function showFit(q, f) {
  $("#fit").innerHTML = `<div class="fit">${f.heard ? `<p>${esc(f.heard)}</p>` : ""}<h2>${esc(f.q)}</h2>
    <textarea id="more" aria-label="${esc(f.q)}">${esc(f.more)}</textarea></div>`;
  $("#more").oninput = e => { f.more = e.target.value.trim(); save(); };
  micBar($("#more")); $("#next").textContent = "Keep going"; $("#next").disabled = false;
}

async function nextText(q) {
  const v = $("#ans").value.trim(), changed = v !== S.a[q.id];
  if (!v) { $("#err").textContent = "Type an answer, or skip it for now."; $("#ans").focus(); return; }
  $("#err").textContent = "";
  S.a[q.id] = v; delete S.draft;
  if (!changed && S.f[q.id]) return move(1);
  if (S.f[q.id]?.more && changed) return move(1);
  S.f[q.id] = {}; save();
  const hit = VAGUE.find(([re]) => re.test(v));
  if (hit) { const m = v.match(hit[0])[0]; Object.assign(S.f[q.id], { heard: `\u201c${m}\u201d is what everyone says. Yours needs a receipt.`, q: hit[1] }); save(); dress(); showFit(q, S.f[q.id]); $("#more").focus(); return; }
  if (v.split(/\s+/).length < 5) { Object.assign(S.f[q.id], { heard: "Good start. Give me a little more to work with.", q: "Can you add one real example or detail?" }); save(); dress(); showFit(q, S.f[q.id]); $("#more").focus(); return; }
  if (!canAsk() || !S.helper) return move(1);
  dress();
  const c = ctl = new AbortController(), at = S.at;
  $("#next").disabled = true;
  $("#fit").innerHTML = `<div class="fit"><span class="busy" role="status">Checking the fit</span> <button class="ghost" id="nowait">Don't wait</button></div>`;
  $("#nowait").onclick = () => { c.abort(); move(1); };
  try {
    const r = await ask(`Discovery so far:\n${brief()}\n\nThey just answered "${q.q}" with:\n"""${v}"""\n\nJSON: {"heard": "one or two warm sentences, max 35 words, saying back what you heard and naming anything vague or unsupported", "followup": "one deeper question, max 22 words, ONLY if the answer is vague, generic or missing something the playbook needs; otherwise null"}. Never ask what their mission is. Never ask two questions.`, { signal: c.signal });
    if (c.signal.aborted || S.at !== at) return;
    if (typeof r?.followup === "string" && r.followup.trim()) { Object.assign(S.f[q.id], { heard: String(r.heard || ""), q: r.followup.trim() }); save(); showFit(q, S.f[q.id]); $("#more").focus(); }
    else move(1);
  } catch (e) {
    if (c.signal.aborted || S.at !== at) return;
    if (e?.code === "not_granted") { S.helper = false; save(); }
    move(1); // a missed follow-up should never block the quiz
  }
}

const opt = (o, on) => `<button class="opt" data-v="${esc(o[0])}" aria-pressed="${on}"><b>${esc(o[1])}</b>${o[2] ? `<span>${esc(o[2])}</span>` : ""}</button>`;
function oneQ(q) {
  stage.innerHTML = `${head(q)}<div class="opts">${q.opts.map(o => opt(o, S.a[q.id] === o[0])).join("")}</div><div class="row">${S.a[q.id] ? '<button class="go" id="next">Keep going</button>' : ""}<button class="ghost" id="back">Back</button></div>`;
  $$(".opt").forEach(b => b.onclick = () => {
    $$(".opt").forEach(x => x.setAttribute("aria-pressed", x === b)); S.a[q.id] = b.dataset.v; save(); dress();
    const at = S.at; setTimeout(() => S.at === at && move(1), 380);
  });
}
function manyQ(q) {
  const v = S.a[q.id] || { picks: [], note: "" };
  stage.innerHTML = `${head(q)}<div class="opts">${q.opts.map(o => opt(o, v.picks.includes(o[0]))).join("")}</div>
    ${q.note ? `<div class="note"><label for="note">${esc(q.note)}</label><input id="note" type="text" value="${esc(v.note)}"></div>` : ""}<p class="err" id="err" role="alert"></p>${row("Pin it", skip)}`;
  bindSkip(q); if ($("#note")) micBar($("#note"));
  $$(".opt").forEach(b => b.onclick = () => {
    const on = b.getAttribute("aria-pressed") !== "true";
    if (on && q.max && $$('.opt[aria-pressed=true]').length >= q.max) { $("#err").textContent = `That's ${q.max}. Tap one to swap it out.`; return; }
    $("#err").textContent = ""; b.setAttribute("aria-pressed", on);
  });
}
function duelQ(q) {
  const i = Math.min(S.duel, q.rounds.length - 1), r = q.rounds[i];
  stage.innerHTML = `${head(q)}<p class="hint">Round ${i + 1} of ${q.rounds.length}. Go with your gut.</p><div class="duel">${r.map((o, k) => `<button data-k="${k}">${esc(o[0])}</button>`).join("")}</div><div class="row"><button class="ghost" id="undo">Back</button></div>`;
  $$(".duel button").forEach(b => b.onclick = () => {
    S.duelPicks = [...(S.duelPicks || []).slice(0, i), +b.dataset.k];
    if (i < q.rounds.length - 1) { return slide(1, () => { S.duel = i + 1; save(); draw(); }); }
    S.axes = {}; S.duelPicks.forEach((k, j) => { for (const [a, n] of Object.entries(q.rounds[j][k][1])) S.axes[a] = (S.axes[a] || 0) + n; });
    S.a.duel = S.duelPicks.map((k, j) => q.rounds[j][k][0]); S.duel = 0; move(1);
  });
  $("#undo").onclick = () => { if (S.duel > 0) slide(-1, () => { S.duel--; save(); draw(); }); else move(-1); };
}
function dialsQ(q) {
  const v = S.a.dials || {};
  stage.innerHTML = `${head(q)}${q.dials.map(([k, l, r]) => `<div class="dial"><span>${l}</span><span>${r}</span><input type="range" id="d-${k}" min="-50" max="50" value="${v[k] ?? Math.max(-50, Math.min(50, S.axes[k] || 0))}" aria-label="${l} to ${r}"></div>`).join("")}${row("That's me")}`;
}
function style() {
  const s = houseStyle();
  stage.innerHTML = `<p>Your house style is</p><h1 class="style">${s[2]}</h1><p>${s[3]}</p><p>${s[4]}</p><p class="hint">It comes from your picks and your dials, and it shapes how your brand will sound.</p>${row("Wear it")}`;
}

function next() {
  const q = Q(S.at);
  if (S.at === "who") {
    const w = { first: $("#first").value.trim(), last: $("#last").value.trim(), email: $("#email").value.trim() };
    S.who = { ...w, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(w.email) ? w.email : "" };
    if ($("#helper")) S.helper = $("#helper").checked;
    const miss = [["first", "your first name"], ["last", "your last name"], ["email", w.email ? "an email address like name@example.com" : "your email address"]].filter(([k]) => !S.who[k]);
    if (miss.length) { $("#err").textContent = `Still need ${miss.map(m => m[1]).join(" and ")}.`; $("#" + miss[0][0]).focus(); return; }
    return move(1);
  }
  if (!q) return move(1);
  if (q.type === "text") return nextText(q);
  if (q.type === "many") {
    const picks = $$('.opt[aria-pressed=true]').map(b => b.dataset.v), note = $("#note")?.value.trim() || "";
    if (!picks.length && !note) { $("#err").textContent = "Pick at least one, or skip it for now."; return; }
    S.a[q.id] = { picks, note };
  }
  if (q.type === "dials") S.a.dials = Object.fromEntries(q.dials.map(([k]) => [k, +$("#d-" + k).value]));
  move(1);
}

/* ---------- submit: Markdown record + Google Doc ---------- */
const docName = () => `Brand Discovery - ${S.who.first} ${S.who.last} - ${new Date().toLocaleDateString("en-CA")}`;
const toHTML = md => "<html><body>" + md.split("\n").filter(l => l.trim() && l.trim() !== ">").map(l => {
  const m = l.match(/^(#{1,3}|>) (.*)$/), b = m ? m[1] : "";
  return b === ">" ? `<p>${esc(m[2])}</p>` : b ? `<h${b.length}>${esc(m[2])}</h${b.length}>` : `<p><i>${esc(l.replace(/\*/g, ""))}</i></p>`;
}).join("") + "</body></html>";
async function toDrive(md, done) { // the viewer's own Google Drive, through their claude.ai connector
  const call = async (tool, input) => { const r = await drive.callTool("Google Drive", tool, input), p = r?.payload; return typeof p === "string" ? JSON.parse(p) : p; };
  const found = await call("search_files", { query: `title = '${DRIVE_FOLDER}' and mimeType = 'application/vnd.google-apps.folder' and owner = 'me'`, excludeContentSnippets: true });
  const at = found?.files?.[0]?.id, where = at ? { parentId: at } : {};
  if (!done.md) { await call("create_file", { title: docName() + ".md", textContent: md, contentMimeType: "text/markdown", disableConversionToGoogleType: true, ...where }); done.md = true; save(); }
  if (!done.doc) { const f = await call("create_file", { title: docName(), textContent: toHTML(md), contentMimeType: "text/html", ...where }); done.doc = true; done.url = /^https:\/\/docs\.google\.com\//.test(f?.viewUrl) ? f.viewUrl : ""; save(); }
}
async function toOwner(md) {
  const track = Q("track").opts.find(o => o[0] === S.a.track)?.[1] || "";
  const r = await fetch(DELIVERY_URL, { method: "POST", headers: { "Content-Type": "text/plain" }, signal: AbortSignal.timeout(60000),
    body: JSON.stringify({ id: S.try.id, consent: true, website: $("#website")?.value || "", ...S.who, business: String(S.a.niche || "").slice(0, 120), track, markdown: md }) });
  if (!(await r.json()).ok) throw new Error("not saved");
}
function send() {
  const mode = drive ? "drive" : DELIVERY_URL && !inClaude() ? "owner" : "", s = S.sent, url = s?.url;
  stage.innerHTML = `<h1>${s ? "Your answers are in." : "That's every piece. Ready to hand it over?"}</h1>
    <p>${s ? (s.mode === "drive" ? "They're saved in Google Drive as a Markdown file and a Google Doc." : `${OWNER} has them. You can still keep a copy for yourself.`)
      : mode === "drive" ? "This saves your answers to your Google Drive twice: as a Markdown file and as a formatted Google Doc. Your name and email are on both."
      : mode === "owner" ? `Submitting sends your name, email, and answers to ${OWNER}, saved as a document so your brand can be built from it. Prefer not to? Skip it and keep a copy for yourself.`
      : "Download your answers to keep them. Nothing is sent from here."}</p>
    ${mode === "owner" ? '<div hidden><input id="website" type="text" tabindex="-1" autocomplete="off"></div>' : ""}
    <div class="row">${s || !mode ? '<button class="go" id="next">Keep going</button>' : `<button class="go" id="submit">${mode === "drive" ? "Save to Google Drive" : "Submit my answers"}</button><button class="ghost" id="next">Continue without ${mode === "drive" ? "saving" : "sending"}</button>`}
      ${url ? `<a class="ghost link" href="${esc(url)}" target="_blank" rel="noopener">Open the Google Doc</a>` : ""}${s && mode ? '<button class="ghost" id="submit">Send an updated copy</button>' : ""}${canSave() ? '<button class="ghost" id="mdown">Download my answers</button>' : ""}<button class="ghost" id="back">Back</button></div><p id="said" role="status"></p>`;
  $("#mdown")?.addEventListener("click", () => saveFile(docName().replace(/[^\p{L}\p{N}._-]+/gu, "_") + ".md", new Blob([answersMD()], { type: "text/markdown" }), "#said"));
  $("#submit")?.addEventListener("click", async e => {
    const b = e.currentTarget, md = answersMD();
    if (S.try?.for !== md) S.try = { for: md, id: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12) }; // a retry finishes the same submission instead of starting another
    if (S.try.ok) { $("#said").textContent = "Nothing has changed since you last sent it."; return; }
    const t = S.try; b.disabled = true; $("#said").innerHTML = '<span class="busy">Stitching your document</span>';
    try {
      if (mode === "drive") await toDrive(md, t); else await toOwner(md);
      t.ok = true; S.sent = { mode, url: t.url || "" }; save(); if (S.at === "send") draw();
    } catch (err) {
      console.error(err); save();
      if (S.at === "send") { b.disabled = false; $("#said").textContent = err?.code === "server_not_connected" ? "Google Drive isn't connected to your Claude account. Connect it in Claude's settings, or download your answers." : err?.code === "not_granted" ? "Google Drive access wasn't allowed. Try again to see the request, or download your answers." : "Your answers didn't save there. They're still on this device, so try again or download them."; }
    }
  });
}

/* ---------- phase 6: strategic review ---------- */
const arr = x => (Array.isArray(x) ? x : x ? [x] : []).map(i => typeof i === "string" ? i : Object.values(i || {}).join(": ")).filter(Boolean);
const REVIEW_SHAPE = `{"differentiators":["2-4 strongest"],"opportunities":["2-4 biggest messaging opportunities"],"gaps":["2-4 gaps, inconsistencies or unsupported claims"],"positions":[{"name":"2-4 words","line":"positioning in one sentence","pros":"one sentence","cons":"one sentence"} x3],"content":"recommended content strategy, 60 words max","search":"recommended search or local SEO strategy, 60 words max, unverified keywords called hypotheses","confidence":"what this rests on and what would make it stronger, 45 words max, no score","tagline":"short, clear, obvious value","pitch":"elevator pitch: the offer tied to the customer's survival, 45 words max","story":"brand story: why the brand is obsessed with this problem, the customer wins, 90 words max","soundbites":{"problem":"","empathy":"","answer":"","change":"","result":""}}`;
const BITES = [["problem", "Problem"], ["empathy", "Empathy"], ["answer", "Answer"], ["change", "Change"], ["result", "End result"]];
function cleanReview(r) {
  const pos = (Array.isArray(r?.positions) ? r.positions : []).slice(0, 3).map(p => ({ name: String(p?.name || ""), line: String(p?.line || ""), pros: arr(p?.pros).join(" "), cons: arr(p?.cons).join(" ") }));
  if (pos.length < 3 || !r.tagline || !r.pitch || !r.story) throw new Error("incomplete review");
  return { differentiators: arr(r.differentiators), opportunities: arr(r.opportunities), gaps: arr(r.gaps), positions: pos, content: arr(r.content).join(" "), search: arr(r.search).join(" "), confidence: arr(r.confidence).join(" "),
    tagline: String(r.tagline), pitch: String(r.pitch), story: String(r.story), soundbites: Object.fromEntries(BITES.map(([k]) => [k, String(r.soundbites?.[k] || "")])) };
}
async function getReview(change) {
  const c = ctl = new AbortController();
  const slot = change ? $("#revising") : stage;
  if (change) { slot.innerHTML = `<span class="busy" role="status">Taking it in</span>`; $$("#revise,#approve").forEach(b => b.disabled = true); }
  else stage.innerHTML = `<div class="band mag"><h1>I've completed your discovery session.</h1><p class="busy" role="status">Writing your strategic assessment. This usually takes a minute or two.</p></div>`;
  try {
    const r = await ask(`Discovery answers:\n${brief()}\n\n${change ? `Your current assessment:\n${JSON.stringify(S.rev)}\nThey prefer position "${S.rev.positions[S.pick].name}".\nThey asked for these changes:\n"""${change}"""\nRevise what they asked for and keep the rest.` : "Write the strategic assessment that comes before the playbook. The 3 positions must be genuinely different choices."}\n\nJSON: ${REVIEW_SHAPE}`, { signal: c.signal, tier: "complex" });
    if (c.signal.aborted) return;
    S.rev = cleanReview(r); if (!change) S.pick = 0; save(); draw(); scrollTo(0, 0);
  } catch (e) {
    if (c.signal.aborted) return;
    if (change) { slot.innerHTML = `<p class="err" role="alert">${why(e)}</p>`; $$("#revise,#approve").forEach(b => b.disabled = false); }
    else noReview(why(e));
  }
}
function noReview(msg) {
  const ai = canAsk();
  stage.innerHTML = `<div class="band mag"><h1>${ai ? "Your assessment isn't finished yet." : "Every piece is cut."}</h1>
    <p>${msg || "Your discovery session is complete. This is your brand brief: everything a strategist needs to write your playbook."}</p>
    <div class="row">${ai ? '<button class="go" id="retry">Write my assessment</button>' : `<a class="go" href="${BOOKING}" target="_blank" rel="noopener">Book a strategy call</a>`}<button class="ghost" id="copy">Copy my brief</button>${canSave() ? '<button class="ghost" id="txt">Download my brief</button>' : ""}<button class="ghost" id="back2">Back to my answers</button></div><p id="said" role="status"></p></div>
    <div class="band"><h2>Your brand brief</h2><div class="brief" tabindex="0"></div></div>`;
  $(".brief").textContent = brief();
  $("#retry")?.addEventListener("click", () => getReview());
  $("#copy").onclick = () => copy(brief(), "#said"); $("#back2").onclick = () => go(steps().at(-4));
  $("#txt")?.addEventListener("click", () => saveFile("Werkroom_Brand_Brief.txt", new Blob([`THE WERKROOM\nBrand brief for ${S.who.first} ${S.who.last}\n\n${brief()}`], { type: "text/plain" }), "#said"));
}
function review() {
  if (!S.rev) return noReview(canAsk() ? "Before I build your Brand OS playbook, Claude will write a strategic assessment for you to approve or correct." : "");
  const r = S.rev, ul = x => `<ul>${x.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`;
  stage.innerHTML = `<div class="band mag"><h1>I've completed your discovery session. Before I build your Brand OS Playbook, here's my strategic assessment.</h1><p>${esc(r.confidence)}</p></div>
  <div class="band cols"><section><h2>What sets you apart</h2>${ul(r.differentiators)}</section><section><h2>Where your message can grow</h2>${ul(r.opportunities)}</section><section><h2>What's missing or doesn't match</h2>${ul(r.gaps)}</section></div>
  <div class="band plum"><h2>Pick your position</h2><p>Your playbook is built on the one you choose.</p><div class="pos">${r.positions.map((p, i) => `<button class="opt" data-i="${i}" aria-pressed="${S.pick === i}"><h3>${esc(p.name)}</h3><p>${esc(p.line)}</p><p><strong>For:</strong> ${esc(p.pros)}</p><p><strong>Against:</strong> ${esc(p.cons)}</p></button>`).join("")}</div></div>
  <div class="band"><h2>Your words</h2><p>Edit anything here. What you leave is what gets printed.</p><div class="fields">
    <div><label for="r-tagline">Tagline</label><textarea id="r-tagline" class="big" rows="2">${esc(r.tagline)}</textarea></div>
    <div><label for="r-pitch">Elevator pitch</label><textarea id="r-pitch" rows="3">${esc(r.pitch)}</textarea></div>
    <div><label for="r-story">Brand story</label><textarea id="r-story" rows="6">${esc(r.story)}</textarea></div>
    <div class="cols">${BITES.map(([k, l]) => `<div><label for="b-${k}">${l} soundbite</label><textarea id="b-${k}" rows="3" style="min-height:96px">${esc(r.soundbites[k])}</textarea></div>`).join("")}</div></div></div>
  <div class="band green cols"><section><h2>Content strategy</h2><p>${esc(r.content)}</p></section><section><h2>Search strategy</h2><p>${esc(r.search)}</p></section></div>
  <div class="band"><h2>Does it fit?</h2><p>Approve it and I'll build the playbook. Or tell me what to take in, let out, or cut.</p><label for="change">Changes</label><textarea id="change" placeholder="The tagline is too stiff, and I don't work with brides anymore."></textarea><div id="revising"></div>
    <div class="row"><button class="go" id="approve">Approve and build my playbook</button><button class="ghost" id="revise">Send changes</button><button class="ghost" id="back3">Back to my answers</button></div></div>`;
  $$(".pos .opt").forEach(b => b.onclick = () => { S.pick = +b.dataset.i; $$(".pos .opt").forEach(x => x.setAttribute("aria-pressed", x === b)); stale(); });
  for (const k of ["tagline", "pitch", "story"]) $("#r-" + k).oninput = e => { r[k] = e.target.value; stale(); };
  for (const [k] of BITES) $("#b-" + k).oninput = e => { r.soundbites[k] = e.target.value; stale(); };
  $("#revise").onclick = () => { const c = $("#change").value.trim(); if (!c) { $("#change").focus(); $("#revising").innerHTML = '<p class="err" role="alert">Write what you want changed first.</p>'; return; } stale(); getReview(c); };
  $("#approve").onclick = () => { S.ok = true; S.view = 0; go("book"); };
  $("#back3").onclick = () => go(steps().at(-4));
}
const stale = () => { S.pages = {}; S.ok = false; failed.clear(); save(); }; // a changed review means the playbook must be rebuilt

/* ---------- phase 7: playbook ---------- */
const canvas = () => ({ title: "Messaging Canvas", sub: S.rev.tagline, blocks: [{ h: "Tagline", t: S.rev.tagline }, { h: "Elevator pitch", t: S.rev.pitch }, { h: "Brand story", t: S.rev.story }, ...BITES.map(([k, l]) => ({ h: l, t: S.rev.soundbites[k] }))] });
const page = i => i === 16 ? canvas() : S.pages[i];
const ready = () => PAGES.every((_, i) => page(i));
function cleanPages(r, idx) {
  const ps = Array.isArray(r) ? r : r?.pages;
  if (!Array.isArray(ps) || ps.length !== idx.length) throw new Error("wrong page count");
  return ps.map((p, n) => {
    const blocks = (p?.blocks || []).map(b => ({ h: String(b?.h || ""), t: b?.t ? String(b.t) : "", items: arr(b?.items) })).filter(b => b.t || b.items.length);
    if (!blocks.length || (idx[n] === 8 && blocks.length !== 10)) throw new Error("incomplete page");
    return { title: PAGES[idx[n]][0], sub: String(p.sub || ""), blocks };
  });
}
async function writeBatch(b) {
  const idx = BATCHES[b], pos = S.rev.positions[S.pick], stamp = S.pages;
  if (busyBatches.has(b)) return;
  busyBatches.add(b); failed.delete(b);
  try {
    for (let tries = 0; ; tries++) {
      try {
        const r = await ask(`Discovery answers:\n${brief()}\n\nApproved strategy:\n${JSON.stringify({ position: pos, tagline: S.rev.tagline, pitch: S.rev.pitch, story: S.rev.story, soundbites: S.rev.soundbites, differentiators: S.rev.differentiators, gaps: S.rev.gaps, content: S.rev.content, search: S.rev.search })}\n\nWrite these ${idx.length} pages of their Brand Playbook, in order:\n${idx.map(i => `- ${PAGES[i][0]}: ${PAGES[i][1]}`).join("\n")}\n\nEach page fills one printed page: 220 to 300 words, 5 to 8 blocks (unless told otherwise). Write to the brand owner as "you". Match their house style in example lines. Favor hook types they picked. Plan for their real publishing capacity. Plain text only: no markdown, no emoji.\nJSON: {"pages":[{"sub":"one line, max 12 words, that states the page's main point","blocks":[{"h":"short heading","t":"paragraph, or empty","items":["bullet, or leave the array empty"]}]}]}`);
        const ps = cleanPages(r, idx);
        if (S.pages !== stamp) return;
        ps.forEach((p, n) => S.pages[idx[n]] = p); save(); break;
      } catch (e) { if (e?.code || tries) { if (S.pages === stamp) { failed.add(b); S.err = why(e); } break; } }
    }
  } finally { busyBatches.delete(b); if (S.at === "book") book(); }
}
async function build() {
  if (!canAsk()) return;
  const todo = BATCHES.map((_, b) => b).filter(b => BATCHES[b].some(i => !page(i)) && !failed.has(b) && !busyBatches.has(b));
  const lane = async () => { while (todo.length && S.at === "book") { await writeBatch(todo.shift()); } };
  await Promise.all([lane(), lane()]);
}
function pageHTML(i) {
  if (i === 0) return `<div class="cover"><div class="mark"><i style="color:#f3a6d6">the</i> <b>WERKROOM</b></div><div><h1>Brand OS Playbook</h1><p style="font-size:20px">${esc(S.rev.tagline)}</p></div><div>Prepared for: ${esc(S.who.first)} ${esc(S.who.last)}<br>Email: ${esc(S.who.email)}</div></div>`;
  const p = page(i - 1), b = BATCHES.findIndex(x => x.includes(i - 1));
  if (!p) return `<div class="pg"><h1>${esc(PAGES[i - 1][0])}</h1>${failed.has(b) ? `<p class="err" role="alert">${S.err}</p>` : canAsk() ? `<p class="busy">Still being sewn</p>` : `<p>This page needs Claude to finish. Open the quiz where Claude is available.</p>`}</div>`;
  return `<article class="pg"><h1>${esc(p.title)}</h1><p class="sub">${esc(p.sub)}</p><div class="cols">${p.blocks.map(k => `<section><h3>${esc(k.h)}</h3>${k.t ? `<p>${esc(k.t)}</p>` : ""}${k.items?.length ? `<ul>${k.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</section>`).join("")}</div></article>`;
}
function book() {
  if (!S.rev || !S.ok) return go("review");
  const n = PAGES.filter((_, i) => page(i)).length + 1, all = ready();
  stage.innerHTML = `<div class="book"><nav class="toc" aria-label="Playbook pages">${["Cover", ...PAGES.map(p => p[0])].map((t, i) => `<button data-i="${i}" class="${i && !page(i - 1) ? "wait" : ""}" ${S.view === i ? 'aria-current="page"' : ""}>${esc(t)}</button>`).join("")}</nav>
    <div class="pages"><div class="bar">${all ? `${canSave() ? '<button class="go" id="pdf">Download the PDF</button><button class="ghost" id="md">Download Markdown</button>' : ""}<button class="${canSave() ? "ghost" : "go"}" id="copymd">Copy the full text</button>` : failed.size ? '<button class="go" id="again2">Finish the missing pages</button>' : `<span class="busy">Sewing your playbook: ${n} of 20 pages done</span>`}<button class="ghost" id="edit">Change the strategy</button><span id="said" role="status">${all && !canSave() ? "PDF download isn't available in this view." : ""}</span></div>
    ${pageHTML(S.view)}<div class="pager"><button class="ghost" id="prev" ${S.view ? "" : "disabled"}>Previous page</button><button class="ghost" id="nxt" ${S.view < 19 ? "" : "disabled"}>Next page</button></div></div></div>`;
  const view = i => { S.view = Math.max(0, Math.min(19, i)); save(); const x = $(".toc").scrollLeft; book(); $(".toc").scrollLeft = x; scrollTo(0, 0); };
  $$(".toc button").forEach(b => b.onclick = () => view(+b.dataset.i));
  $("#prev").onclick = () => view(S.view - 1); $("#nxt").onclick = () => view(S.view + 1);
  $("#edit").onclick = () => go("review");
  $("#again2")?.addEventListener("click", () => { failed.clear(); book(); });
  $("#copymd")?.addEventListener("click", () => copy(markdown(), "#said"));
  $("#md")?.addEventListener("click", () => saveFile(fileName("md"), new Blob([markdown()], { type: "text/markdown" }), "#said"));
  $("#pdf")?.addEventListener("click", makePDF);
  if (!all) build();
}
function markdown() {
  return `# Brand OS Playbook\n\n${S.rev.tagline}\n\nPrepared for: ${S.who.first} ${S.who.last}\nEmail: ${S.who.email}\n\n` + PAGES.map((_, i) => { const p = page(i); return `## ${p.title}\n\n*${p.sub}*\n\n` + p.blocks.map(b => `### ${b.h}\n\n${b.t ? b.t + "\n\n" : ""}${(b.items || []).map(x => `- ${x}`).join("\n")}`).join("\n\n"); }).join("\n\n");
}

/* ---------- files ---------- */
const inClaude = () => !!window.claude?.use;
const canSave = () => !!downloads || !inClaude();
const fileName = ext => `Brand_OS_Playbook_${[S.who.first, S.who.last, S.who.email].map(x => x.replace(/[^\p{L}\p{N}@._+-]+/gu, "-")).join("_")}.${ext}`;
async function saveFile(filename, blob, said) {
  try {
    if (downloads) await downloads.save({ filename, data: blob });
    else { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); }
    if ($(said)) $(said).textContent = "Saved.";
  } catch { if ($(said)) $(said).textContent = "The download was cancelled. You can try again."; }
}
async function copy(text, said) {
  try { await navigator.clipboard.writeText(text); $(said).textContent = "Copied."; } catch { $(said).textContent = "Your browser blocked copying. Select the text and copy it yourself."; }
}
const load = (src, integrity) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; if (integrity) { s.integrity = integrity; s.crossOrigin = "anonymous"; } s.onload = ok; s.onerror = no; document.head.append(s); });

async function makePDF() {
  const b = $("#pdf"); b.disabled = true; $("#said").textContent = "Pressing your PDF";
  try {
    if (!window.jspdf) await load("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    if (!window.WERK_FONTS) await load("pdf-fonts.js");
    await saveFile(fileName("pdf"), pdf().output("blob"), "#said");
  } catch (e) { console.error(e); $("#said").textContent = "The PDF didn't build. Try again, or copy the full text."; }
  if ($("#pdf")) $("#pdf").disabled = false;
}
function pdf() {
  const d = new window.jspdf.jsPDF({ unit: "pt", format: "letter", compress: true }), W = 612, H = 792, M = 54;
  for (const k of ["serif", "ital", "sans", "bold"]) { d.addFileToVFS(k + ".ttf", WERK_FONTS[k]); d.addFont(k + ".ttf", k, "normal"); }
  const PAPER = "#fcfbed", INK = "#181d16", MAG = "#9c1b72", BAND = [INK, "#2b073d", MAG, "#234b3a", "#8a0009"];
  const T = s => String(s).normalize("NFC").replace(/[^\n\u0020-\u017e\u2010-\u2026\u2122\u20ac]/g, "");
  const set = (f, s, c) => { d.setFont(f, "normal"); d.setFontSize(s); d.setTextColor(c); };
  const mark = (x, y, a, c) => { set("ital", 13, a); d.text("the", x, y); const w = d.getTextWidth("the "); set("bold", 12, c); d.text("WERKROOM", x + w, y); };
  // cover
  d.setFillColor(INK); d.rect(0, 0, W, H, "F");
  BAND.slice(1).forEach((c, i) => { d.setFillColor(c); d.rect(0, H - 34 - i * 34, W, 34, "F"); });
  set("serif", 560, MAG); d.text("W", W - 330, 560);
  mark(M, 70, "#f3a6d6", PAPER);
  set("serif", 58, PAPER); d.text(["Brand OS", "Playbook"], M, 250, { lineHeightFactor: 1.05 });
  set("sans", 16, PAPER); d.text(d.splitTextToSize(T(S.rev.tagline), 300), M, 350, { lineHeightFactor: 1.4 });
  set("sans", 11.5, PAPER); d.text([`Prepared for: ${T(S.who.first)} ${T(S.who.last)}`, `Email: ${T(S.who.email)}`, new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })], M, 584, { lineHeightFactor: 1.55 });
  // inside pages: two columns, sized down only as far as needed to fit
  const CW = (W - 2 * M - 28) / 2;
  const blockH = (b, z, paint, x, y) => {
    let h = 0;
    const put = (txt, f, s, c, dx, lh) => { set(f, s, c); const L = d.splitTextToSize(T(txt), CW - dx); if (paint) d.text(L, x + dx, y + h + s, { lineHeightFactor: lh }); h += L.length * s * lh; };
    if (b.h) { put(b.h, "bold", 11 * z, paint || INK, 0, 1.3); h += 2 * z; }
    if (b.t) put(b.t, "sans", 10.4 * z, INK, 0, 1.45);
    for (const it of b.items || []) { h += 2 * z; if (paint) { d.setFillColor(paint); d.circle(x + 3, y + h + 7 * z, 1.7, "F"); } put(it, "sans", 10.4 * z, INK, 12, 1.42); }
    return h + 13 * z;
  };
  PAGES.forEach((_, i) => {
    const p = page(i), c = BAND[i % 5];
    d.addPage(); d.setFillColor(PAPER); d.rect(0, 0, W, H, "F"); d.setFillColor(c); d.rect(0, 0, W, 16, "F");
    mark(M, 50, MAG, INK);
    set("serif", 31, INK); const tl = d.splitTextToSize(T(p.title), W - 2 * M); d.text(tl, M, 98, { lineHeightFactor: 1.08 });
    let top = 98 + (tl.length - 1) * 33 + 22;
    set("sans", 13, c); const sl = d.splitTextToSize(T(p.sub), W - 2 * M); d.text(sl, M, top, { lineHeightFactor: 1.35 }); top += sl.length * 17.5 + 14;
    const room = H - 62 - top;
    let z = 1.18, cut = 1, hs;
    for (; z > .5; z -= .03) {
      hs = p.blocks.map(b => blockH(b, z)); let best = 1e9;
      for (let k = 1; k <= hs.length; k++) { const m = Math.max(hs.slice(0, k).reduce((a, b) => a + b, 0), hs.slice(k).reduce((a, b) => a + b, 0)); if (m < best) { best = m; cut = k; } }
      if (best <= room) break;
    }
    let y = [top, top]; p.blocks.forEach((b, k) => { const col = k < cut ? 0 : 1; blockH(b, z, c, M + col * (CW + 28), y[col]); y[col] += hs[k]; });
    set("sans", 9.5, INK); d.text(T(`${S.who.first} ${S.who.last}`), M, H - 30); d.text(`${i + 2} of 20`, W - M, H - 30, { align: "right" });
  });
  return d;
}

/* ---------- start ---------- */
function reset() {
  const b = $("#restart");
  if (b.dataset.sure !== "1") { b.hidden = false; b.dataset.sure = "1"; b.textContent = "Erase everything?"; b.focus(); setTimeout(() => { b.dataset.sure = ""; b.textContent = "Start over"; if (S.at === "welcome") b.hidden = true; }, 5000); return; }
  b.dataset.sure = ""; b.textContent = "Start over"; failed.clear(); ctl?.abort(); S = fresh(); save(); go("welcome");
}
$("#restart").onclick = reset;
$("#home").onclick = e => { e.preventDefault(); if (S.at !== "welcome") { S.last = S.at; go("welcome"); } };
$("#swatches").onclick = e => { const b = e.target.closest("[data-go]"); if (b && !b.disabled) go(b.dataset.go); };
addEventListener("keydown", e => {
  const typing = /TEXTAREA|INPUT/.test(e.target.tagName);
  if (e.key === "Enter" && ((e.target.tagName === "TEXTAREA" && (e.metaKey || e.ctrlKey)) || (e.target.tagName === "INPUT" && e.target.type !== "checkbox"))) { e.preventDefault(); if (!$("#next")?.disabled) $("#next")?.click(); }
  if (!typing && S.at === "book" && (e.key === "ArrowRight" || e.key === "ArrowLeft")) $(e.key === "ArrowRight" ? "#nxt" : "#prev")?.click();
});
function boot(d) {
  try { const s = d?.at ? d : JSON.parse(localStorage.getItem(KEY)); if (s?.at) S = { ...fresh(), ...s }; } catch {}
  if (!inClaude()) voice = browserVoice();
  if (!steps().includes(S.at)) S.at = "welcome";
  draw();
  if (inClaude()) {
    claude.use("sample").then(x => { claudeAsk = x; if (S.at === "who" || S.at === "review" && !S.rev || S.at === "book") { if (S.at === "who") { S.who = { first: $("#first").value, last: $("#last").value, email: $("#email").value }; } draw(); } });
    claude.use("downloads").then(x => { downloads = x; if (S.at === "book" || S.at === "send") draw(); });
    claude.use("mcp").then(x => { drive = x; if (S.at === "send") draw(); });
    claude.use("dictation").then(x => { voice = x ? claudeVoice(x) : false; $$("#stage [data-mic]").forEach(micBar); });
  }
}
window.claude?.hot?.snapshot(() => S);
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
}
