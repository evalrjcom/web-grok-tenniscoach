import {
  CAM_PRESET,
  drawScene,
  phaseIndexAt,
  sampleChannels,
  solve,
  strokePath,
} from "./tenniscoach_engine_v1.0.0.mjs";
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
} from "./tenniscoach_content_v1.0.0.mjs";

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
  gripId: "continental",
  openWeek: 1,
  challenge: null,
  quizI: 0,
  quizScore: 0,
  quizDone: false,
  quizPick: null,
  mode: "phase",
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
    } else if (v === true) el.setAttribute(k, "");
    else if (v !== false && v != null) el.setAttribute(k, String(v));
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
  const solved = solve(sampleChannels(phases, state.t), state.hand === "l", pulse);
  drawScene(ctx, w, hgt, solved, { yaw: state.yaw, pitch: state.pitch, dist: state.dist }, {
    overlays: state.overlays,
    path,
    plane,
    ghost: state.overlays.ghost ? solve(phases[0].pose, state.hand === "l") : null,
    pulse,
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
      h("button", { type: "button", "aria-pressed": state.level === lv.id, on: { click: () => { state.level = lv.id; save(); paint(); } } }, [lv.label]),
    ),
  );
  document.getElementById("levelLine").textContent = (LEVELS.find((l) => l.id === state.level) || LEVELS[0]).line;
  document.getElementById("tabs").replaceChildren(
    ...TABS.map(([id, n, label]) =>
      h("button", { type: "button", role: "tab", "aria-selected": state.tab === id, on: { click: () => { state.tab = id; if (id === "challenge") state.playing = false; save(); paint(); } } }, [
        h("b", {}, [n]),
        label,
      ]),
    ),
  );
  const ph = phase();
  document.getElementById("hudName").textContent = state.tab === "challenge" ? "Name this shape" : ph.name;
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
    );
  } else if (state.tab === "setup") {
    const spec = SPECS[s.id];
    const metrics = solve(sampleChannels(s.phases, state.t), state.hand === "l").metrics;
    const g = GRIPS.find((item) => item.id === state.gripId) || GRIPS[0];
    const table = h("table", {}, [
      h("thead", {}, [h("tr", {}, [h("th", {}, ["Check"]), h("th", {}, ["Target"]), h("th", {}, ["Model"])])]),
      h("tbody", {}, [
        row("Stance", spec.stance, `${metrics.stance} m`),
        row("Grip", spec.grip, "—"),
        row("Contact", spec.contact, "—"),
        row("Path", spec.path, "—"),
        row("Weight", spec.weight, `${metrics.weight}% front`),
        row("Knee", "Soft, deeper in the load", `${metrics.knee}°`),
        row("Turn", "Chest leaves the net on the takeback", `${metrics.turn}°`),
      ]),
    ]);
    panel.replaceChildren(
      h("p", { class: "muted" }, [`Targets for the ${s.name.toLowerCase()}. The model column is the figure right now.`]),
      h("div", { class: "card" }, [table]),
      h("p", {}, [spec.thought]),
      h("div", { class: "chips" }, GRIPS.map((item) => h("button", { type: "button", "aria-pressed": item.id === g.id, on: { click: () => { state.gripId = item.id; paintPanel(); } } }, [item.name]))),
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
          ? `One beat, one hop. Land on the tone. ${state.bpm} beats a minute leaves room to prepare.`
          : "Four tones: bounce, bounce, toss, contact. The last tone is the extension."]),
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
      const note = String(data.get("note") || "").slice(0, 500);
      const mins = Math.max(1, Math.min(240, Number(data.get("mins")) || 1));
      state.log.unshift({ id: String(Date.now()), date: String(data.get("date") || "").slice(0, 10), mins, focus: String(data.get("focus") || "forehand").slice(0, 40), note });
      state.log = state.log.slice(0, 200);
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
    panel.replaceChildren(...blocks, card("Practice log", [form, ...state.log.slice(0, 12).map((row) => h("p", {}, [`${row.date} · ${row.mins} min · ${row.focus}${row.note ? ` — ${row.note}` : ""}`]))]));
  } else {
    panel.replaceChildren(challengePanel());
  }
}

function row(k, target, model) {
  return h("tr", {}, [h("th", {}, [k]), h("td", {}, [target]), h("td", {}, [model])]);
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
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  const ph = chosen.phases[Math.floor(Math.random() * chosen.phases.length)];
  const names = new Set([ph.name]);
  const all = STROKES.flatMap((s) => s.phases.map((p) => p.name));
  while (names.size < 4) names.add(all[Math.floor(Math.random() * all.length)]);
  state.challenge = { answer: ph.name, options: [...names].sort(() => Math.random() - 0.5) };
  state.stroke = chosen.id;
  state.t = ph.at;
  state.playing = false;
  rebuildPath();
}

function quizBank() {
  if (state.level === "beginner") return QUIZ.filter((q) => q.level === "beginner");
  if (state.level === "intermediate") return QUIZ.filter((q) => q.level !== "advanced");
  return QUIZ;
}

function challengePanel() {
  const bank = quizBank();
  const bits = [
    h("div", { class: "row" }, [
      h("button", { type: "button", "aria-pressed": state.mode === "phase", on: { click: () => { state.mode = "phase"; paintPanel(); } } }, ["Name the shape"]),
      h("button", { type: "button", "aria-pressed": state.mode === "quiz", on: { click: () => { state.mode = "quiz"; paintPanel(); } } }, ["Quiz"]),
    ]),
    h("p", { class: "muted" }, [`Streak ${state.streak} · best ${state.best} · quiz best ${state.quizBest}`]),
  ];
  if (state.mode === "phase") {
    const kids = [h("p", {}, ["The court is frozen. Pick the position."])];
    if (!state.challenge) {
      kids.push(h("button", { type: "button", on: { click: () => { deal(); paint(); } } }, ["Start"]));
    } else {
      for (const opt of state.challenge.options) {
        kids.push(h("button", { type: "button", on: { click: () => {
          const ok = opt === state.challenge.answer;
          state.streak = ok ? state.streak + 1 : 0;
          state.best = Math.max(state.best, state.streak);
          save();
          deal();
          paint();
        } } }, [opt]));
      }
    }
    bits.push(card("What position is this?", kids));
  } else if (state.quizDone) {
    bits.push(card("Quiz done", [
      h("p", {}, [`${state.quizScore} of ${bank.length}.`]),
      h("button", { type: "button", on: { click: () => { state.quizDone = false; state.quizI = 0; state.quizScore = 0; state.quizPick = null; paintPanel(); } } }, ["Try again"]),
    ]));
  } else {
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
    state.t = state.tempoMode === "serve" ? local / period : 0.12;
    pulse = Math.exp(-(local % beat) * 14);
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
