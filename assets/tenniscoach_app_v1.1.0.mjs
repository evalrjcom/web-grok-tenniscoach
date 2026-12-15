import {
  CAM_PRESET,
  drawScene,
  phaseIndexAt,
  solve,
  solveSample,
  strokePath,
} from "./tenniscoach_engine_v1.1.0.mjs";
import {
  DRILLS,
  FAULTS,
  GRIPS,
  LEVELS,
  PLAN,
  PROS,
  QUIZ,
  SPECS,
  STROKES,
  strokeById,
} from "./tenniscoach_content_v1.1.0.mjs";
import {
  GRIP_FOR,
  PATTERNS,
  liveRows,
  phaseAt,
  practiceCardHtml,
  proNotes,
  tasksForFocus,
} from "./tenniscoach_studio_v1.1.0.mjs";

const KEY = "baseline-pages-v1";
const TABS = [
  ["strokes", "01", "Strokes"],
  ["setup", "02", "Setup"],
  ["drills", "03", "Drills"],
  ["rhythm", "04", "Rhythm"],
  ["faults", "05", "Faults"],
  ["plan", "06", "Plan"],
  ["challenge", "07", "Challenge"],
];

const state = {
  tab: "strokes",
  stroke: "forehand",
  t: 0,
  playing: false,
  speed: 0.5,
  loop: true,
  hand: "r",
  cam: "side",
  yaw: CAM_PRESET.side.yaw,
  pitch: CAM_PRESET.side.pitch,
  dist: CAM_PRESET.side.dist,
  level: "beginner",
  overlays: { path: true, plane: false, stance: true, contact: true, ghost: false },
  checks: {},
  log: [],
  reps: {},
  streak: 0,
  best: 0,
  quizBest: 0,
  bpm: 56,
  tempoMode: "rally",
  tempoOn: false,
  timerOn: false,
  timerLeft: 60,
  timerDrill: "",
  drillId: DRILLS[0].id,
  faultId: FAULTS[0].id,
  gripId: GRIP_FOR.forehand,
  gripStroke: "forehand",
  openWeek: 1,
  challenge: null,
  quizI: 0,
  quizScore: 0,
  quizDone: false,
  quizPick: null,
  mode: "phase",
  hint: "",
  callDir: null,
  callAnswer: null,
  windowAnswer: null,
  pat: 0,
  step: 0,
  patOn: false,
  patOptions: [],
  locked: false,
  flash: null,
  who: "all",
  offer: [],
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw || raw.length > 600_000) return;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return;
    for (const k of ["tab", "stroke", "level", "hand", "cam", "tempoMode", "drillId", "faultId"]) {
      if (typeof data[k] === "string") state[k] = data[k];
    }
    if (data.overlays && typeof data.overlays === "object") {
      for (const key of Object.keys(state.overlays)) {
        if (typeof data.overlays[key] === "boolean") state.overlays[key] = data.overlays[key];
      }
    }
    if (data.checks && typeof data.checks === "object") state.checks = data.checks;
    if (data.reps && typeof data.reps === "object") state.reps = data.reps;
    if (Array.isArray(data.log)) state.log = data.log.slice(0, 200);
    state.best = Number(data.best) || 0;
    state.streak = Number(data.streak) || 0;
    state.quizBest = Number(data.quizBest) || 0;
    state.bpm = Math.max(40, Math.min(90, Number(data.bpm) || 56));
    state.speed = [0.25, 0.5, 1].includes(Number(data.speed)) ? Number(data.speed) : 0.5;
  } catch {
    /* ignore broken storage */
  }
}

let saveTimer = 0;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const snap = {
      tab: state.tab,
      stroke: state.stroke,
      level: state.level,
      hand: state.hand,
      cam: state.cam,
      tempoMode: state.tempoMode,
      drillId: state.drillId,
      faultId: state.faultId,
      overlays: state.overlays,
      checks: state.checks,
      reps: state.reps,
      log: state.log,
      best: state.best,
      streak: state.streak,
      quizBest: state.quizBest,
      bpm: state.bpm,
      speed: state.speed,
    };
    try {
      localStorage.setItem(KEY, JSON.stringify(snap));
    } catch {
      /* quota */
    }
  }, 200);
}

function h(tag, attrs, kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "class") el.className = v;
    else if (k === "on" && v && typeof v === "object") {
      for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    } else if (v === true) {
      if (k === "checked") el.checked = true;
      else el.setAttribute(k, "true");
    } else if (v === false) {
      if (k === "checked") el.checked = false;
    } else if (v != null) el.setAttribute(k, String(v));
  }
  for (const kid of kids || []) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

function stroke() {
  return STROKES.find((s) => s.id === state.stroke) || STROKES[0];
}
function phase() {
  return stroke().phases[phaseIndexAt(stroke().phases, state.t)] || stroke().phases[0];
}

const canvas = document.getElementById("stage");
let path = [];
let plane = [];
let drag = null;
let trail = [];
let prevTip = null;
let wait = 0;

function currentSolved(pulse = 0) {
  return solveSample(stroke().phases, state.t, state.hand === "l", pulse);
}

function rebuildPath() {
  const lefty = state.hand === "l";
  const phases = stroke().phases;
  path = strokePath(phases, lefty, 36);
  const load = phases.find((p) => /drop|load|takeback|trophy/i.test(p.name)) || phases[0];
  const hit = phases.find((p) => /contact|punch|carve/i.test(p.name)) || phases[Math.floor(phases.length / 2)];
  plane = [solve(load.pose, lefty).tip, solve(hit.pose, lefty).tip, solve(phases.at(-1).pose, lefty).tip];
}

function draw(pulse = 0) {
  const ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, rect.width);
  const hgt = Math.max(1, rect.height);
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(hgt * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(hgt * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const phases = stroke().phases;
  const lefty = state.hand === "l";
  const solved = currentSolved(pulse);
  const jump = prevTip
    ? Math.hypot(solved.tip.x - prevTip.x, solved.tip.y - prevTip.y, solved.tip.z - prevTip.z)
    : 0;
  if (!state.playing || jump > 0.9) trail = [];
  else trail = [...trail, { hand: solved.grip, tip: solved.tip }].slice(-28);
  prevTip = solved.tip;
  drawScene(ctx, w, hgt, solved, { yaw: state.yaw, pitch: state.pitch, dist: state.dist }, {
    overlays: state.overlays,
    path,
    plane,
    ghost: state.overlays.ghost ? solve(phases[0].pose, lefty) : null,
    pulse,
    trail,
    call: state.callDir,
    lefty,
  });
  const m = solved.metrics;
  const box = document.getElementById("metrics");
  box.replaceChildren();
  for (const [k, v] of [["Knee", `${m.knee}°`], ["Turn", `${m.turn}°`], ["Front foot", `${m.weight}%`], ["Hand", `${m.handH} m`]]) {
    box.append(h("dt", {}, [k]), h("dd", {}, [h("b", {}, [v])]));
  }
}

function seek(t) {
  state.t = Math.max(0, Math.min(1, t));
  state.playing = false;
  state.tempoOn = false;
  paint();
}

function setStroke(id) {
  state.stroke = id;
  state.t = 0;
  state.playing = false;
  state.gripStroke = "";
  rebuildPath();
  paint();
}

function preset(id) {
  const cam = { ...CAM_PRESET[id] };
  if (state.hand === "l" && (id === "side" || id === "above")) cam.yaw = -cam.yaw;
  state.cam = id;
  state.yaw = cam.yaw;
  state.pitch = cam.pitch;
  state.dist = cam.dist;
  paintShell();
}

let audio = null;
function unlock() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audio) audio = new Ctx();
  void audio.resume();
  return audio;
}
function tone(when, freq, dur) {
  if (!audio) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.frequency.setValueAtTime(freq, when);
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.exponentialRampToValueAtTime(0.06, when + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(amp);
  amp.connect(audio.destination);
  osc.start(when);
  osc.stop(when + dur);
}

function paintShell() {
  const levels = document.getElementById("levels");
  levels.replaceChildren(
    ...LEVELS.map((lv) =>
      h("button", { type: "button", "aria-pressed": state.level === lv.id, on: { click: () => {
        state.level = lv.id;
        state.challenge = null;
        state.callAnswer = null;
        state.windowAnswer = null;
        state.pat = 0;
        state.step = 0;
        state.patOn = false;
        state.flash = null;
        state.locked = false;
        state.callDir = null;
        state.hint = "";
        clearTimeout(wait);
        save();
        paint();
      } } }, [lv.label]),
    ),
  );
  document.getElementById("levelLine").textContent = (LEVELS.find((l) => l.id === state.level) || LEVELS[0]).line;
  document.getElementById("tabs").replaceChildren(
    ...TABS.map(([id, n, label]) =>
      h("button", { type: "button", role: "tab", "aria-selected": state.tab === id, on: { click: () => {
        state.tab = id;
        if (id !== "challenge") {
          state.callDir = null;
          state.hint = "";
        } else {
          state.playing = false;
          state.tempoOn = false;
        }
        save();
        paint();
      } } }, [
        h("b", {}, [n]),
        label,
      ]),
    ),
  );
  const ph = phase();
  document.getElementById("hudName").textContent = state.tab === "challenge" ? state.hint || "Name this shape" : ph.name;
  document.getElementById("hudMeta").textContent = state.tab === "challenge" ? "Challenge" : `${stroke().name}`;
  const scrub = document.getElementById("scrub");
  scrub.value = String(Math.round(state.t * 1000));
  scrub.disabled = state.tab === "challenge";
  document.getElementById("phases").replaceChildren(
    ...(state.tab === "challenge"
      ? []
      : stroke().phases.map((p) =>
          h("button", { type: "button", "aria-pressed": p.id === ph.id, on: { click: () => seek(p.at) } }, [p.name]),
        )),
  );
  const step = (dir) => {
    const i = phaseIndexAt(stroke().phases, state.t);
    const n = Math.max(0, Math.min(stroke().phases.length - 1, i + dir));
    seek(stroke().phases[n].at);
  };
  document.getElementById("transport").replaceChildren(
    h("button", { type: "button", "aria-label": "Previous position", on: { click: () => step(-1) } }, ["Prev"]),
    h("button", { type: "button", "aria-pressed": state.playing, on: { click: () => { state.playing = !state.playing; state.tempoOn = false; paintShell(); } } }, [state.playing ? "Pause" : "Play"]),
    h("button", { type: "button", "aria-label": "Next position", on: { click: () => step(1) } }, ["Next"]),
    h("button", { type: "button", "aria-pressed": state.loop, on: { click: () => { state.loop = !state.loop; paintShell(); } } }, ["Loop"]),
    h("label", {}, [
      "Speed ",
      h("select", { class: "field", on: { change: (e) => { state.speed = Number(e.target.value); save(); } } }, [
        h("option", { value: "0.25", ...(state.speed === 0.25 ? { selected: true } : {}) }, ["0.25×"]),
        h("option", { value: "0.5", ...(state.speed === 0.5 ? { selected: true } : {}) }, ["0.5×"]),
        h("option", { value: "1", ...(state.speed === 1 ? { selected: true } : {}) }, ["1×"]),
      ]),
    ]),
  );
  document.getElementById("cams").replaceChildren(
    ...[["side", "Side"], ["face", "Face"], ["behind", "Behind"], ["above", "Above"]].map(([id, label]) =>
      h("button", { type: "button", "aria-pressed": state.cam === id, on: { click: () => preset(id) } }, [label]),
    ),
  );
  const opt = document.getElementById("options");
  opt.replaceChildren(
    h("label", { class: "opt" }, [
      "Player ",
      h("select", { class: "field", on: { change: (e) => { state.hand = e.target.value; rebuildPath(); preset(state.cam); save(); } } }, [
        h("option", { value: "r", ...(state.hand === "r" ? { selected: true } : {}) }, ["Right-handed"]),
        h("option", { value: "l", ...(state.hand === "l" ? { selected: true } : {}) }, ["Left-handed"]),
      ]),
    ]),
    ...Object.entries({ path: "Racquet path", plane: "Swing plane", stance: "Stance line", contact: "Contact ring", ghost: "Ready ghost" }).map(([key, label]) =>
      h("label", { class: "opt" }, [
        h("input", { type: "checkbox", ...(state.overlays[key] ? { checked: true } : {}), on: { change: () => { state.overlays[key] = !state.overlays[key]; save(); } } }),
        label,
      ]),
    ),
  );
}

function card(title, kids) {
  return h("article", { class: "card" }, [h("h2", {}, [title]), ...kids]);
}

function drillsForLevel() {
  if (state.level === "beginner") return DRILLS.filter((d) => d.level === "beginner");
  if (state.level === "intermediate") return DRILLS.filter((d) => d.level !== "advanced");
  return DRILLS;
}

function paintPanel() {
  const panel = document.getElementById("panel");
  const s = stroke();
  const ph = phase();
  if (state.tab === "strokes") {
    const pro = PROS[ph.pro];
    panel.replaceChildren(
      h("div", { class: "chips" }, STROKES.map((item) => h("button", { type: "button", "aria-pressed": item.id === s.id, on: { click: () => setStroke(item.id) } }, [item.short]))),
      h("p", { class: "muted" }, [s.blurb]),
      card(ph.cue, [
        h("p", { class: "kicker" }, [`${ph.name} · ${state.level}`]),
        h("p", {}, [ph.levels[state.level]]),
        h("ul", {}, ph.checks.map((c) => h("li", {}, [c]))),
        h("p", {}, ["Keep: ", ph.tip]),
        h("p", {}, ["Miss: ", ph.mistake]),
      ]),
      pro ? card(pro.name, [h("p", {}, [pro.idea]), h("p", {}, [pro.apply]), h("p", { class: "muted" }, ["Paraphrased teaching idea, not a quotation."])]) : null,
      playerIndex(),
    );
  } else if (state.tab === "setup") {
    const spec = SPECS[s.id];
    const metrics = currentSolved().metrics;
    if (state.gripStroke !== s.id) {
      state.gripId = GRIP_FOR[s.id] || "continental";
      state.gripStroke = s.id;
    }
    const g = GRIPS.find((item) => item.id === state.gripId) || GRIPS[0];
    const rows = liveRows(s.id, ph.name, spec, metrics, g.id, g.name);
    const table = h("table", {}, [
      h("thead", {}, [h("tr", {}, [h("th", {}, ["Check"]), h("th", {}, ["Target"]), h("th", {}, ["Model"])])]),
      h("tbody", {}, rows.map((item) => row(item.key, item.target, item.model, item.mark))),
    ]);
    panel.replaceChildren(
      h("p", { class: "muted" }, [`Targets for the ${s.name.toLowerCase()}. In, out, or watch is the figure right now.`]),
      h("div", { class: "card" }, [table]),
      h("p", {}, [spec.thought]),
      h("div", { class: "chips" }, GRIPS.map((item) => h("button", { type: "button", "aria-pressed": item.id === g.id, on: { click: () => { state.gripId = item.id; state.gripStroke = s.id; paintPanel(); } } }, [item.name]))),
      card(g.name, [h("p", {}, [g.bevel]), h("p", {}, [g.feel]), h("p", {}, ["Use it for: ", g.use])]),
    );
  } else if (state.tab === "drills") {
    const list = drillsForLevel();
    const d = list.find((item) => item.id === state.drillId) || list[0];
    state.drillId = d.id;
    panel.replaceChildren(
      h("div", { class: "chips" }, list.map((item) => h("button", { type: "button", "aria-pressed": item.id === d.id, on: { click: () => { state.drillId = item.id; paintPanel(); } } }, [item.name]))),
      card(d.name, [
        h("p", { class: "kicker" }, [`${d.level} · ${d.mins} min · ${d.reps}`]),
        h("p", {}, [d.goal]),
        h("ol", {}, d.steps.map((step) => h("li", {}, [step]))),
        h("p", {}, [d.cue]),
        h("div", { class: "row" }, [
          h("button", { type: "button", on: { click: () => { state.stroke = d.stroke; state.t = d.at; state.playing = false; rebuildPath(); paint(); } } }, ["Show on court"]),
          h("button", { type: "button", on: { click: () => { state.reps[d.id] = Math.max(0, (state.reps[d.id] || 0) - 1); save(); paintPanel(); } } }, ["−"]),
          h("span", {}, [String(state.reps[d.id] || 0)]),
          h("button", { type: "button", on: { click: () => { state.reps[d.id] = (state.reps[d.id] || 0) + 1; save(); paintPanel(); } } }, ["+"]),
          h("button", { type: "button", on: { click: () => { state.timerOn = !(state.timerOn && state.timerDrill === d.id); state.timerLeft = 60; state.timerDrill = d.id; paintPanel(); } } }, [
            state.timerOn && state.timerDrill === d.id ? clock(state.timerLeft) : "1:00 focus",
          ]),
        ]),
      ]),
    );
  } else if (state.tab === "rhythm") {
    panel.replaceChildren(
      card(state.tempoMode === "rally" ? "Split-step clock" : "Serve ritual", [
        h("p", {}, [state.tempoMode === "rally"
          ? "Rally: the figure hops from ready on every tone. If the next tone arrives before you have landed, the takeback is too long."
          : "Serve: the third tone is the toss leaving the hand. The fourth is contact."]),
        h("div", { class: "row" }, [
          h("button", { type: "button", "aria-pressed": state.tempoMode === "rally", on: { click: () => { state.tempoMode = "rally"; paintPanel(); } } }, ["Rally hop"]),
          h("button", { type: "button", "aria-pressed": state.tempoMode === "serve", on: { click: () => { state.tempoMode = "serve"; paintPanel(); } } }, ["Serve ritual"]),
        ]),
        h("label", {}, ["Tempo ", String(state.bpm), h("input", { type: "range", min: "40", max: "90", value: String(state.bpm), on: { input: (e) => { state.bpm = Number(e.target.value); save(); paintPanel(); } } })]),
        h("button", { type: "button", on: { click: () => { if (!state.tempoOn) { unlock(); if (state.tempoMode === "serve") state.stroke = "serve"; } state.tempoOn = !state.tempoOn; state.playing = false; rebuildPath(); paint(); } } }, [state.tempoOn ? "Stop rhythm" : "Start rhythm"]),
      ]),
    );
  } else if (state.tab === "faults") {
    const f = FAULTS.find((item) => item.id === state.faultId) || FAULTS[0];
    panel.replaceChildren(
      h("div", { class: "chips" }, FAULTS.map((item) => h("button", { type: "button", "aria-pressed": item.id === f.id, on: { click: () => { state.faultId = item.id; paintPanel(); } } }, [item.name]))),
      card(f.name, [
        h("p", {}, [f.see]),
        h("p", { class: "kicker" }, ["Why it happens"]),
        h("ul", {}, f.causes.map((c) => h("li", {}, [c]))),
        h("p", { class: "kicker" }, ["Fix"]),
        h("ul", {}, f.fixes.map((c) => h("li", {}, [c]))),
        h("button", { type: "button", on: { click: () => { state.stroke = f.stroke; state.t = f.at; state.playing = false; rebuildPath(); paint(); } } }, ["Show on court"]),
      ]),
    );
  } else if (state.tab === "plan") {
    const blocks = PLAN.map((week) => {
      const head = h("button", { type: "button", on: { click: () => { state.openWeek = state.openWeek === week.week ? 0 : week.week; paintPanel(); } } }, [`Week ${week.week} — ${week.theme}`]);
      const body = state.openWeek === week.week
        ? week.sessions.map((session) => h("div", {}, [
            h("h3", {}, [session.name]),
            h("ul", {}, session.tasks.map((task) => h("li", {}, [
              h("label", { class: "opt" }, [
                h("input", { type: "checkbox", ...(state.checks[task.id] ? { checked: true } : {}), on: { change: () => { state.checks[task.id] = !state.checks[task.id]; save(); } } }),
                task.text,
              ]),
            ]))),
          ]))
        : [];
      return h("div", { class: "card" }, [head, ...body]);
    });
    const form = h("form", { on: { submit: (e) => {
      e.preventDefault();
      const data = new FormData(e.target);
      const focus = String(data.get("focus") || "forehand");
      const note = String(data.get("note") || "").slice(0, 500);
      const mins = Math.max(1, Math.min(240, Number(data.get("mins")) || 1));
      state.log.unshift({ id: String(Date.now()), date: String(data.get("date") || "").slice(0, 10), mins, focus, note });
      state.log = state.log.slice(0, 200);
      state.offer = tasksForFocus(focus).filter((task) => !state.checks[task.id]).slice(0, 8).map((task) => task.id);
      save();
      e.target.reset();
      paintPanel();
    } } }, [
      h("label", {}, ["Date", h("input", { type: "date", name: "date", required: true, value: new Date().toISOString().slice(0, 10) })]),
      h("label", {}, ["Minutes", h("input", { type: "number", name: "mins", min: "1", max: "240", value: "30" })]),
      h("label", {}, ["Focus", h("select", { class: "field", name: "focus" }, STROKES.map((item) => h("option", { value: item.id }, [item.name])))]),
      h("label", {}, ["Note", h("textarea", { name: "note", maxlength: "500" })]),
      h("button", { type: "submit" }, ["Save session"]),
    ]);
    panel.replaceChildren(...blocks, card("Practice log", [
      form,
      state.offer.length
        ? h("div", { class: "row" }, [
            h("p", {}, [`${state.offer.length} open plan lines match this focus.`]),
            h("button", { type: "button", on: { click: () => { for (const id of state.offer) state.checks[id] = true; state.offer = []; save(); paint(); } } }, ["Check them"]),
            h("button", { type: "button", on: { click: () => { state.offer = []; paintPanel(); } } }, ["Leave them"]),
          ])
        : null,
      h("div", { class: "row" }, [
        h("button", { type: "button", on: { click: () => download("baseline-practice.json", JSON.stringify({ version: 1, checks: state.checks, log: state.log }, null, 2), "application/json") } }, ["Export"]),
        h("button", { type: "button", on: { click: () => {
          const live = stroke();
          const now = phase();
          download("baseline-card.html", practiceCardHtml({
            level: state.level,
            cue: now.cue,
            stroke: live.name,
            phase: now.name,
            logs: state.log,
            checks: state.checks,
          }), "text/html");
        } } }, ["Practice card"]),
      ]),
      ...state.log.slice(0, 12).map((row) => h("p", {}, [`${row.date} · ${row.mins} min · ${row.focus}${row.note ? ` — ${row.note}` : ""}`])),
    ]));
  } else {
    panel.replaceChildren(challengePanel());
  }
}

function row(k, target, model, mark) {
  const label = mark === "in" ? "In" : mark === "out" ? "Out" : mark === "watch" ? "Watch" : "";
  return h("tr", {}, [
    h("th", {}, [k]),
    h("td", {}, [target]),
    h("td", {}, [String(model), label ? h("span", { class: `mark ${mark}` }, [label]) : ""]),
  ]);
}
function clock(s) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function deal() {
  const pool = state.level === "beginner"
    ? STROKES.filter((s) => s.id === "forehand" || s.id === "backhand2")
    : state.level === "intermediate"
      ? STROKES.filter((s) => s.id !== "overhead" && s.id !== "backhand1")
      : STROKES;
  const chosen = pool[Math.floor(Math.random() * pool.length)] || STROKES[0];
  const ph = chosen.phases[Math.floor(Math.random() * chosen.phases.length)] || chosen.phases[0];
  const answer = `${chosen.short} · ${ph.name}`;
  const names = new Set([answer]);
  const all = STROKES.flatMap((s) => s.phases.filter((p) => p.id !== ph.id).map((p) => `${s.short} · ${p.name}`));
  let guard = 0;
  while (names.size < 4 && guard < 48) {
    names.add(all[Math.floor(Math.random() * all.length)] || answer);
    guard += 1;
  }
  state.challenge = { answer, options: [...names].sort(() => Math.random() - 0.5) };
  state.flash = null;
  state.locked = false;
  state.hint = "Name this shape";
  state.callDir = null;
  state.stroke = chosen.id;
  state.t = ph.at;
  state.playing = false;
  state.tempoOn = false;
  rebuildPath();
}

function quizBank() {
  if (state.level === "beginner") return QUIZ.filter((q) => q.level === "beginner");
  if (state.level === "intermediate") return QUIZ.filter((q) => q.level !== "advanced");
  return QUIZ;
}

const CALLS = [
  { id: "fh", label: "Forehand", stroke: "forehand", phase: "fh-contact" },
  { id: "bh", label: "Backhand", stroke: "backhand2", phase: "bh2-contact" },
  { id: "in", label: "Come in", stroke: "volley", phase: "vo-contact" },
];
const WINDOW_SHOTS = [
  { stroke: "forehand", phase: "fh-contact" },
  { stroke: "backhand2", phase: "bh2-contact" },
  { stroke: "slice", phase: "sl-contact" },
];

function windowLabel(kind) {
  if (kind === "early") return "Early";
  if (kind === "late") return "Late";
  return "On time";
}

function score(ok) {
  state.streak = ok ? state.streak + 1 : 0;
  state.best = Math.max(state.best, state.streak);
  state.flash = ok ? "ok" : "no";
  state.locked = true;
  save();
}

function freezeAt(id, t) {
  state.stroke = id;
  state.t = Math.max(0, Math.min(1, t));
  state.playing = false;
  state.tempoOn = false;
  rebuildPath();
}

function showCall() {
  const next = CALLS[Math.floor(Math.random() * CALLS.length)];
  state.callAnswer = next.id;
  state.flash = null;
  state.locked = false;
  state.hint = "Call the ball";
  state.callDir = next.id;
  freezeAt("forehand", 0);
}

function showWindow() {
  const shot = WINDOW_SHOTS[Math.floor(Math.random() * WINDOW_SHOTS.length)];
  const kinds = ["early", "on time", "late"];
  const kind = kinds[Math.floor(Math.random() * kinds.length)];
  const delta = kind === "early" ? -0.1 : kind === "late" ? 0.1 : 0;
  state.windowAnswer = kind;
  state.flash = null;
  state.locked = false;
  state.callDir = null;
  state.hint = "Early, on time, or late?";
  freezeAt(shot.stroke, phaseAt(shot.stroke, shot.phase) + delta);
}

function showPattern(advance) {
  let p = state.pat;
  let s = state.step;
  if (advance) {
    const current = PATTERNS[p] || PATTERNS[0];
    if (s + 1 < current.steps.length) s += 1;
    else {
      p = (p + 1) % PATTERNS.length;
      s = 0;
    }
  }
  const pattern = PATTERNS[p] || PATTERNS[0];
  const item = pattern.steps[s] || pattern.steps[0];
  state.pat = p;
  state.step = s;
  state.patOn = true;
  const names = new Set([strokeById(item.stroke).name]);
  const rest = STROKES.map((stroke) => stroke.name).filter((name) => !names.has(name));
  while (names.size < 4 && rest.length) names.add(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]);
  state.patOptions = [...names].sort(() => Math.random() - 0.5);
  state.flash = null;
  state.locked = false;
  state.callDir = null;
  state.hint = pattern.name;
  freezeAt(item.stroke, phaseAt(item.stroke, item.phase));
}

function pickMode(mode) {
  clearTimeout(wait);
  state.mode = mode;
  state.challenge = null;
  state.flash = null;
  state.locked = false;
  state.callAnswer = null;
  state.windowAnswer = null;
  state.patOn = false;
  state.callDir = null;
  state.hint = mode === "call" ? "Call the ball" : mode === "window" ? "Early, on time, or late?" : mode === "pattern" ? "Pattern" : mode === "quiz" ? "Quiz" : "Name this shape";
  paint();
}

function playerIndex() {
  const notes = proNotes();
  const seen = new Map();
  for (const note of notes) if (!seen.has(note.id)) seen.set(note.id, note.name);
  const shown = state.who === "all" ? notes.slice(0, 8) : notes.filter((note) => note.id === state.who).slice(0, 12);
  return h("details", { class: "card" }, [
    h("summary", {}, ["Player index"]),
    h("div", { class: "chips" }, [
      h("button", { type: "button", "aria-pressed": state.who === "all", on: { click: () => { state.who = "all"; paintPanel(); } } }, ["All"]),
      ...[...seen].map(([id, name]) => h("button", { type: "button", "aria-pressed": state.who === id, on: { click: () => { state.who = id; paintPanel(); } } }, [name.split(" ").slice(-1)[0]])),
    ]),
    ...shown.map((note) => h("div", { class: "row" }, [
      h("p", {}, [`${note.name} · ${note.short} ${note.phaseName}`]),
      h("button", { type: "button", on: { click: () => { state.stroke = note.stroke; state.t = note.at; state.playing = false; rebuildPath(); paint(); } } }, ["Show"]),
    ])),
  ]);
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}

function challengePanel() {
  const bank = quizBank();
  const modes = [
    ["phase", "Name the shape"],
    ["quiz", "Quiz"],
    ["call", "Call"],
    ["window", "Window"],
    ["pattern", "Pattern"],
  ];
  const bits = [
    h("div", { class: "chips" }, modes.map(([id, label]) => h("button", { type: "button", "aria-pressed": state.mode === id, on: { click: () => pickMode(id) } }, [label]))),
    h("p", { class: "muted" }, [`Streak ${state.streak} · best ${state.best} · quiz best ${state.quizBest}`]),
  ];
  if (state.mode === "phase") {
    const kids = [h("p", {}, ["The court is frozen. Pick the position."])];
    if (!state.challenge) kids.push(h("button", { type: "button", on: { click: () => { deal(); paint(); } } }, ["Start"]));
    else {
      for (const opt of state.challenge.options) {
        kids.push(h("button", { type: "button", disabled: state.locked, on: { click: () => {
          if (state.locked) return;
          score(opt === state.challenge.answer);
          paint();
          wait = setTimeout(() => { deal(); paint(); }, 700);
        } } }, [opt]));
      }
      if (state.flash) kids.push(h("p", {}, [state.flash === "ok" ? "Yes." : `It was ${state.challenge.answer}.`]));
    }
    bits.push(card("What position is this?", kids));
  } else if (state.mode === "call") {
    const kids = [h("p", {}, ["Ready position. The arrow is the ball. Call the shot."])];
    if (!state.callAnswer) kids.push(h("button", { type: "button", on: { click: () => { showCall(); paint(); } } }, ["Start"]));
    else {
      for (const item of CALLS) {
        kids.push(h("button", { type: "button", disabled: state.locked, on: { click: () => {
          if (state.locked) return;
          const ok = item.id === state.callAnswer;
          const match = CALLS.find((call) => call.id === state.callAnswer) || CALLS[0];
          score(ok);
          state.callDir = null;
          state.hint = ok ? "Yes." : match.label;
          freezeAt(match.stroke, phaseAt(match.stroke, match.phase));
          paint();
          wait = setTimeout(() => { showCall(); paint(); }, 1100);
        } } }, [item.label]));
      }
      if (state.flash) {
        const match = CALLS.find((call) => call.id === state.callAnswer) || CALLS[0];
        kids.push(h("p", {}, [state.flash === "ok" ? "Yes." : `It was ${match.label}.`]));
      }
    }
    bits.push(card("Call the ball", kids));
  } else if (state.mode === "window") {
    const kids = [h("p", {}, ["This frame is early, on time, or late."])];
    if (!state.windowAnswer) kids.push(h("button", { type: "button", on: { click: () => { showWindow(); paint(); } } }, ["Start"]));
    else {
      for (const kind of ["early", "on time", "late"]) {
        kids.push(h("button", { type: "button", disabled: state.locked, on: { click: () => {
          if (state.locked) return;
          score(kind === state.windowAnswer);
          state.hint = state.flash === "ok" ? "Yes." : windowLabel(state.windowAnswer);
          paint();
          wait = setTimeout(() => { showWindow(); paint(); }, 900);
        } } }, [windowLabel(kind)]));
      }
      if (state.flash) kids.push(h("p", {}, [state.flash === "ok" ? "Yes." : `It was ${windowLabel(state.windowAnswer)}.`]));
    }
    bits.push(card("Contact window", kids));
  } else if (state.mode === "pattern") {
    const pattern = PATTERNS[state.pat] || PATTERNS[0];
    const item = pattern.steps[state.step] || pattern.steps[0];
    const kids = [];
    if (!state.patOn) {
      kids.push(h("p", {}, ["A point is a sequence. Name each contact."]));
      kids.push(h("button", { type: "button", on: { click: () => { showPattern(false); paint(); } } }, ["Start"]));
    } else {
      kids.push(h("p", {}, [`Shot ${state.step + 1} of ${pattern.steps.length}`]));
      kids.push(h("p", {}, [state.flash ? item.prompt : "Which shot is this?"]));
      for (const opt of state.patOptions) {
        kids.push(h("button", { type: "button", disabled: state.locked, on: { click: () => {
          if (state.locked) return;
          const name = strokeById(item.stroke).name;
          score(opt === name);
          state.hint = state.flash === "ok" ? "Yes." : name;
          paint();
          wait = setTimeout(() => { showPattern(true); paint(); }, 900);
        } } }, [opt]));
      }
      if (state.flash) kids.push(h("p", {}, [state.flash === "ok" ? "Yes." : `It was ${strokeById(item.stroke).name}.`]));
    }
    bits.push(card(state.patOn ? pattern.name : "Point pattern", kids));
  } else if (state.quizDone) {
    bits.push(card("Quiz done", [
      h("p", {}, [`${state.quizScore} of ${bank.length}.`]),
      h("button", { type: "button", on: { click: () => { state.quizDone = false; state.quizI = 0; state.quizScore = 0; state.quizPick = null; paintPanel(); } } }, ["Try again"]),
    ]));
  } else if (bank[state.quizI]) {
    const q = bank[state.quizI];
    bits.push(card(`Question ${state.quizI + 1}`, [
      h("p", {}, [q.q]),
      ...q.a.map((ans, i) => h("button", { type: "button", disabled: state.quizPick != null, on: { click: () => {
        state.quizPick = i;
        const next = state.quizScore + (i === q.c ? 1 : 0);
        if (i === q.c) state.quizScore = next;
        paintPanel();
        setTimeout(() => {
          if (state.quizI + 1 >= bank.length) {
            state.quizBest = Math.max(state.quizBest, next);
            state.quizDone = true;
            save();
          } else {
            state.quizI += 1;
            state.quizPick = null;
          }
          paintPanel();
        }, 500);
      } } }, [ans])),
    ]));
  }
  return h("div", {}, bits);
}

function paint() {
  paintShell();
  paintPanel();
  draw();
  save();
}

canvas.addEventListener("pointerdown", (e) => {
  canvas.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, yaw: state.yaw, pitch: state.pitch };
});
canvas.addEventListener("pointermove", (e) => {
  if (!drag) return;
  state.yaw = drag.yaw + (e.clientX - drag.x) * 0.008;
  state.pitch = Math.max(-0.15, Math.min(1.35, drag.pitch - (e.clientY - drag.y) * 0.006));
});
canvas.addEventListener("pointerup", () => { drag = null; });
document.getElementById("scrub").addEventListener("input", (e) => seek(Number(e.target.value) / 1000));
window.addEventListener("keydown", (e) => {
  const tag = document.activeElement && document.activeElement.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
  if (e.code === "Space") {
    e.preventDefault();
    if (state.tab !== "challenge") {
      state.playing = !state.playing;
      state.tempoOn = false;
      paintShell();
    }
  } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    const i = phaseIndexAt(stroke().phases, state.t);
    const n = Math.max(0, Math.min(stroke().phases.length - 1, i + (e.key === "ArrowRight" ? 1 : -1)));
    seek(stroke().phases[n].at);
  }
});

let lastPhase = -1;
let nextNote = 0;
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  let pulse = 0;
  const phases = stroke().phases;
  if (state.tempoOn && audio) {
    const beat = 60 / state.bpm;
    const cycle = state.tempoMode === "serve" ? 4 : 1;
    const period = beat * cycle;
    const local = ((audio.currentTime % period) + period) % period;
    const beatPhase = (local % beat) / beat;
    state.t = state.tempoMode === "serve" ? local / period : 0.12 * Math.sin(Math.PI * beatPhase);
    pulse = Math.exp(-(local % beat) * 14);
    if (nextNote < audio.currentTime - 0.05) nextNote = audio.currentTime + 0.02;
    while (nextNote < audio.currentTime + 0.25) {
      const slot = Math.round(nextNote / beat) % cycle;
      tone(nextNote, state.tempoMode === "serve" ? [220, 220, 330, 440][slot] : 247, 0.09);
      nextNote += beat;
    }
  } else if (state.playing && state.tab !== "challenge") {
    state.t += (dt * state.speed) / stroke().seconds;
    if (state.t >= 1) {
      state.t = state.loop ? 0 : 1;
      if (!state.loop) state.playing = false;
    }
  }
  const pi = phaseIndexAt(phases, state.t);
  if (pi !== lastPhase) {
    lastPhase = pi;
    paintShell();
    if (state.tab === "strokes") paintPanel();
  }
  const scrub = document.getElementById("scrub");
  if (document.activeElement !== scrub) scrub.value = String(Math.round(state.t * 1000));
  draw(pulse);
  requestAnimationFrame(frame);
}

setInterval(() => {
  if (!state.timerOn) return;
  state.timerLeft -= 1;
  if (state.timerLeft <= 0) {
    state.timerLeft = 0;
    state.timerOn = false;
  }
  if (state.tab === "drills") paintPanel();
}, 1000);

load();
if (!STROKES.some((s) => s.id === state.stroke)) state.stroke = "forehand";
rebuildPath();
paint();
requestAnimationFrame(frame);
