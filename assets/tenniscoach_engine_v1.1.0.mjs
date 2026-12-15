// src/lib/tennis/engine.ts
var DEG = Math.PI / 180;
var CAM_PRESET = {
  face: { yaw: 0.15, pitch: 0.22, dist: 4.15 },
  side: { yaw: Math.PI / 2, pitch: 0.28, dist: 3.85 },
  behind: { yaw: Math.PI, pitch: 0.34, dist: 4.35 },
  above: { yaw: Math.PI / 2 + 0.2, pitch: 1.22, dist: 5.1 }
};
var INK = "#101614";
var FELT = "#1a3a2e";
var FELT_FAR = "#142e25";
var CHALK = "rgba(215,207,192,0.72)";
var SHIRT = "#e7dccb";
var COLLAR = "#c4622d";
var SHORTS = "#24382f";
var SKIN = "#d7b497";
var HAIR = "#1c1816";
var SHOE = "#f3eee6";
var BALL_SEAM = "#f7f1c8";
function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}
function lerp(a, b, u) {
  return a + (b - a) * u;
}
function smooth(u) {
  const t = clamp(u, 0, 1);
  return t * t * (3 - 2 * t);
}
function v(x, y, z) {
  return { x, y, z };
}
function add(a, b) {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}
function sub(a, b) {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}
function mul(a, s) {
  return { x: a.x * s, y: a.y * s, z: a.z * s };
}
function dot(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}
function cross(a, b) {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x
  };
}
function len(a) {
  return Math.hypot(a.x, a.y, a.z);
}
function norm(a) {
  const l = len(a) || 1;
  return { x: a.x / l, y: a.y / l, z: a.z / l };
}
function lerpV(a, b, u) {
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u) };
}
function rotY(p, a) {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
}
function rotX(p, a) {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
}
function rotZ(p, a) {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c, z: p.z };
}
function mirrorX(p) {
  return { x: -p.x, y: p.y, z: p.z };
}
function lerpChannels(a, b, u) {
  const keys = Object.keys(a);
  const out = { ...a };
  for (const k of keys) {
    out[k] = lerp(a[k], b[k], u);
  }
  return out;
}
function cardinal(p0, p1, p2, p3, u, tension) {
  const s = (1 - tension) * 0.5;
  const m1 = (p2 - p0) * s;
  const m2 = (p3 - p1) * s;
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
}
var BODY_ANGLE = ["hipYaw", "shYaw", "bend", "tilt", "knee", "oElev", "oOut", "oElbow"];
var BODY_UNIT = ["weight", "stance", "stepZ"];
var WHIP = ["rElev", "rOut", "rElbow", "rLag"];
var NEUTRAL = {
  hipYaw: 0,
  shYaw: 0,
  bend: 14,
  tilt: 0,
  knee: 22,
  weight: 0.5,
  stance: 0.46,
  stepZ: 0,
  front: 1,
  rElev: 100,
  rOut: 24,
  rElbow: 16,
  rLag: 0,
  oElev: 90,
  oOut: 18,
  oElbow: 16,
  ball: 0,
  ballX: 0,
  ballY: 1.2,
  ballZ: 0.6,
  pair: 0
};
function swingEase(u, toName) {
  const x = clamp(u, 0, 1);
  if (/contact|punch|carve/i.test(toName)) return x * x;
  const inv = 1 - x;
  return 1 - inv * inv;
}
function sampleChannels(phases, t) {
  const tt = clamp(t, 0, 1);
  if (phases.length === 0) return { ...NEUTRAL };
  let i = 0;
  while (i < phases.length - 2 && (phases[i + 1]?.at ?? 1) < tt) i += 1;
  const a = phases[i];
  const b = phases[Math.min(i + 1, phases.length - 1)];
  if (a === b) return { ...NEUTRAL, ...a.pose };
  const span = Math.max(1e-4, b.at - a.at);
  const u = clamp((tt - a.at) / span, 0, 1);
  const eu = swingEase(u, b.name);
  const at = (idx, key) => phases[Math.max(0, Math.min(phases.length - 1, idx))].pose[key];
  const take = (key, tension, pad) => {
    const p1 = at(i, key);
    const p2 = at(i + 1, key);
    const raw = cardinal(at(i - 1, key), p1, p2, at(i + 2, key), eu, tension);
    return clamp(raw, Math.min(p1, p2) - pad, Math.max(p1, p2) + pad);
  };
  const out = { ...NEUTRAL, ...a.pose };
  for (const k of BODY_ANGLE) out[k] = take(k, 0.5, 4);
  for (const k of BODY_UNIT) out[k] = take(k, 0.5, 0.05);
  for (const k of WHIP) out[k] = take(k, 0.08, 9);
  out.front = lerp(a.pose.front, b.pose.front, eu);
  out.ballX = lerp(a.pose.ballX, b.pose.ballX, smooth(u));
  out.ballY = lerp(a.pose.ballY, b.pose.ballY, smooth(u));
  out.ballZ = lerp(a.pose.ballZ, b.pose.ballZ, smooth(u));
  const aOn = a.pose.ball >= 1.5;
  const bOn = b.pose.ball >= 1.5;
  if (aOn !== bOn) {
    out.ball = aOn ? u < 0.22 ? 2 : 0 : u > 0.72 ? 2 : 0;
  } else {
    out.ball = lerp(a.pose.ball, b.pose.ball, smooth(u));
  }
  out.pair = lerp(a.pose.pair ?? 0, b.pose.pair ?? 0, eu);
  return out;
}
function phaseIndexAt(phases, t) {
  let i = 0;
  const tt = clamp(t, 0, 1);
  for (let k = 0; k < phases.length; k += 1) {
    if ((phases[k]?.at ?? 0) <= tt + 1e-3) i = k;
  }
  return i;
}
function armDir(elev, out, side) {
  const e = elev * DEG;
  const o = out * DEG;
  return norm(
    v(Math.sin(o) * side * Math.sin(e), -Math.cos(e), Math.cos(o) * Math.sin(e))
  );
}
function rotAround(p, axis, ang) {
  const k = norm(axis);
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const cr = cross(k, p);
  const d = dot(k, p);
  return {
    x: p.x * c + cr.x * s + k.x * d * (1 - c),
    y: p.y * c + cr.y * s + k.y * d * (1 - c),
    z: p.z * c + cr.z * s + k.z * d * (1 - c)
  };
}
function hinge(dir, side) {
  let axis = cross(dir, v(side * 0.15, -1, 0));
  if (len(axis) < 0.2) axis = v(0, 0, 1);
  return norm(axis);
}
function forearmDir(upper, elbowDeg, side) {
  return norm(rotAround(upper, hinge(upper, side), elbowDeg * DEG * 0.55));
}
function racquetDir(fore, lagDeg) {
  return norm(rotAround(fore, hinge(fore, 1), (lagDeg - 34) * DEG * 0.7));
}
function presentStrings(dir) {
  if (dir.z <= 0.62) return dir;
  const u = clamp((dir.z - 0.62) / 0.38, 0, 1);
  const side = dir.x < -0.12 ? -1 : 1;
  return norm(rotY(dir, side * 72 * DEG * u));
}
function racquetFrame(hand, tip) {
  const shaft = norm(sub(tip, hand));
  let normal = sub(v(0, 0, 1), mul(shaft, shaft.z));
  if (len(normal) < 0.28) normal = sub(v(0, 1, 0), mul(shaft, shaft.y));
  if (len(normal) < 0.2) normal = v(1, 0, 0);
  normal = norm(normal);
  let wide = cross(normal, shaft);
  if (len(wide) < 0.2) wide = cross(v(0, 1, 0), shaft);
  wide = norm(wide);
  if (normal.z < 0) {
    normal = mul(normal, -1);
    wide = mul(wide, -1);
  }
  return { shaft, wide, normal, sweet: add(hand, mul(shaft, 0.5)) };
}
function legKnee(hip, foot, flex) {
  const mid = lerpV(hip, foot, 0.5);
  const push = Math.sin(clamp(flex, 0, 85) * DEG) * 0.2;
  return {
    x: mid.x,
    y: Math.max(0.1, mid.y),
    z: mid.z + push
  };
}
function supportArm(shoulder, grip, dir) {
  const hand = add(grip, mul(dir, 0.1));
  const mid = lerpV(shoulder, hand, 0.55);
  let side = cross(norm(sub(hand, shoulder)), v(0, 1, 0));
  if (len(side) < 0.08) side = v(0, 0, 1);
  return { hand, elbow: add(mid, mul(norm(side), 0.07)) };
}
function solve(ch, lefty, pulse = 0) {
  const knee = clamp(ch.knee + pulse * 14, 0, 88);
  const hop = pulse * 0.045;
  const drop = Math.sin(knee * DEG) * 0.3;
  const hipY = 0.96 - drop + hop;
  const stance = clamp(ch.stance, 0.12, 0.9);
  const leadZ = clamp(ch.stepZ, -0.1, 0.85);
  const frontLeft = ch.front >= 0;
  let ftL = v(-stance / 2, 0.02, frontLeft ? leadZ : 0);
  let ftR = v(stance / 2, 0.02, frontLeft ? 0 : leadZ);
  const back = frontLeft ? ftR : ftL;
  const lead = frontLeft ? ftL : ftR;
  const w = clamp(ch.weight, 0, 1);
  const hipXZ = lerpV(back, lead, w);
  let hip = v(hipXZ.x, hipY, hipXZ.z);
  const yaw = ch.hipYaw * DEG;
  const shYaw = yaw + ch.shYaw * DEG;
  let spine = rotZ(rotX(v(0, 1, 0), ch.bend * DEG), ch.tilt * DEG);
  spine = rotY(spine, yaw);
  let shC = add(hip, mul(spine, 0.52));
  const shoulderRight = rotY(v(0.2, 0, 0), shYaw);
  let shR = add(shC, shoulderRight);
  let shL = add(shC, mul(shoulderRight, -1));
  const upperR = rotY(armDir(ch.rElev, ch.rOut, 1), shYaw);
  const foreR = rotY(forearmDir(armDir(ch.rElev, ch.rOut, 1), ch.rElbow, 1), shYaw);
  let elR = add(shR, mul(upperR, 0.3));
  let haR = add(elR, mul(foreR, 0.28));
  const upperL = rotY(armDir(ch.oElev, ch.oOut, -1), shYaw);
  const foreL = rotY(forearmDir(armDir(ch.oElev, ch.oOut, -1), ch.oElbow, -1), shYaw);
  let elL = add(shL, mul(upperL, 0.3));
  let haL = add(elL, mul(foreL, 0.28));
  const rDir = presentStrings(
    rotY(racquetDir(forearmDir(armDir(ch.rElev, ch.rOut, 1), ch.rElbow, 1), ch.rLag), shYaw)
  );
  let throat = add(haR, mul(rDir, 0.22));
  let tip = add(haR, mul(rDir, 0.7));
  if ((ch.pair ?? 0) >= 0.5) {
    const sup = supportArm(shL, haR, rDir);
    haL = sup.hand;
    elL = sup.elbow;
  }
  let knL = legKnee(hip, ftL, knee + (frontLeft ? -4 : 4));
  let knR = legKnee(hip, ftR, knee + (frontLeft ? 4 : -4));
  const headYaw = yaw * 0.28;
  let head = add(shC, rotY(v(0, 0.24, 0.02), headYaw));
  let ball = null;
  if (ch.ball > 0.45 && ch.ball < 1.5) {
    ball = v(ch.ballX, ch.ballY, ch.ballZ);
  }
  if (lefty) {
    hip = mirrorX(hip);
    head = mirrorX(head);
    shC = mirrorX(shC);
    const sL = mirrorX(shR);
    const sR = mirrorX(shL);
    shL = sL;
    shR = sR;
    const eL = mirrorX(elR);
    const eR = mirrorX(elL);
    elL = eL;
    elR = eR;
    const hL = mirrorX(haR);
    const hR = mirrorX(haL);
    haL = hL;
    haR = hR;
    const kL = mirrorX(knR);
    const kR = mirrorX(knL);
    knL = kL;
    knR = kR;
    const fL = mirrorX(ftR);
    const fR = mirrorX(ftL);
    ftL = fL;
    ftR = fR;
    throat = mirrorX(throat);
    tip = mirrorX(tip);
    ball = ball ? mirrorX(ball) : null;
  }
  const grip = len(sub(tip, haR)) <= len(sub(tip, haL)) ? haR : haL;
  if (ch.ball >= 1.5) {
    const bed = racquetFrame(grip, tip);
    ball = add(bed.sweet, mul(bed.normal, 0.04));
  }
  const handH = grip.y;
  return {
    hip,
    head,
    shL,
    shR,
    shC,
    elL,
    elR,
    haL,
    haR,
    grip,
    knL,
    knR,
    ftL,
    ftR,
    tip,
    throat,
    ball,
    metrics: {
      knee: Math.round(knee),
      turn: Math.round(Math.abs(ch.hipYaw + ch.shYaw)),
      weight: Math.round(w * 100),
      handH: Math.round(handH * 100) / 100,
      stance: Math.round(Math.abs(ftR.x - ftL.x) * 100) / 100,
      bend: Math.round(ch.bend)
    }
  };
}
function strokePath(phases, lefty, n = 40) {
  const pts = [];
  for (let i = 0; i < n; i += 1) {
    const t = i / (n - 1);
    pts.push(solve(sampleChannels(phases, t), lefty).tip);
  }
  return pts;
}
function cameraBasis(cam, target) {
  const pos = v(
    target.x + cam.dist * Math.cos(cam.pitch) * Math.sin(cam.yaw),
    target.y + cam.dist * Math.sin(cam.pitch),
    target.z + cam.dist * Math.cos(cam.pitch) * Math.cos(cam.yaw)
  );
  const forward = norm(sub(target, pos));
  let right = cross(forward, v(0, 1, 0));
  if (len(right) < 1e-4) right = v(1, 0, 0);
  right = norm(right);
  const up = norm(cross(right, forward));
  return { pos, forward, right, up };
}
function project(p, basis, w, h, port) {
  const rel = sub(p, basis.pos);
  const z = dot(rel, basis.forward);
  if (z < (port?.near ?? 0.2)) return null;
  const x = dot(rel, basis.right);
  const y = dot(rel, basis.up);
  const f = port ? port.focal : Math.min(w, h) * 0.92;
  const s = f / z;
  if (!Number.isFinite(s)) return null;
  if (port) return { x: port.cx + x * s, y: port.cy - y * s, z };
  return { x: w / 2 + x * s, y: h * 0.66 - y * s, z };
}
function poly(ctx, pts, fill) {
  if (pts.some((p) => !p)) return;
  ctx.beginPath();
  const p0 = pts[0];
  ctx.moveTo(p0.x, p0.y);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
function line(ctx, a, b, stroke, width) {
  if (!a || !b) return;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}
function drawCapsule(ctx, basis, w, h, seg) {
  const a = project(seg.a, basis, w, h);
  const b = project(seg.b, basis, w, h);
  if (!a || !b) return;
  const z = (a.z + b.z) / 2;
  const width = Math.max(2, seg.r * 2 * Math.min(w, h) * 0.92 / z);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.strokeStyle = seg.color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function drawCourt(ctx, basis, w, h) {
  const P = (x, y, z) => project(v(x, y, z), basis, w, h);
  poly(ctx, [P(-3.1, 0, -1.3), P(3.1, 0, -1.3), P(3.1, 0, 7.4), P(-3.1, 0, 7.4)], FELT);
  poly(ctx, [P(-3.1, 0, 4.6), P(3.1, 0, 4.6), P(3.1, 0, 7.4), P(-3.1, 0, 7.4)], FELT_FAR);
  const hw = 1.15;
  const lines = [
    [v(-hw, 0.02, 0), v(hw, 0.02, 0)],
    [v(-hw, 0.02, 0), v(-hw, 0.02, 6.4)],
    [v(hw, 0.02, 0), v(hw, 0.02, 6.4)],
    [v(-hw, 0.02, 3.55), v(hw, 0.02, 3.55)],
    [v(0, 0.02, 0), v(0, 0.02, 0.45)],
    [v(0, 0.02, 3.55), v(0, 0.02, 4.55)]
  ];
  for (const [a, b] of lines) {
    line(ctx, project(a, basis, w, h), project(b, basis, w, h), CHALK, 1.4);
  }
  line(ctx, P(-1.45, 0, 4.55), P(1.45, 0, 4.55), "rgba(215,207,192,0.45)", 2);
  line(ctx, P(-1.45, 0.72, 4.55), P(1.45, 0.72, 4.55), "rgba(215,207,192,0.8)", 2);
  line(ctx, P(-1.45, 0, 4.55), P(-1.45, 0.72, 4.55), CHALK, 2);
  line(ctx, P(1.45, 0, 4.55), P(1.45, 0.72, 4.55), CHALK, 2);
  for (let i = 0; i <= 8; i += 1) {
    const x = lerp(-1.4, 1.4, i / 8);
    line(ctx, P(x, 0.02, 4.55), P(x, 0.7, 4.55), "rgba(215,207,192,0.28)", 1);
  }
}
var RIM_LO = "#5e584e";
var RIM_HI = "#f4efe6";
var GRIP_C = "#3a322c";
var BUMPER = "#c4622d";
var LIGHT = norm(v(-0.42, 0.82, 0.38));
var HOOP_LONG = 0.168;
var HOOP_SHORT = 0.116;
function mixHex(a, b, t) {
  const u = clamp(t, 0, 1);
  const pa = Number.parseInt(a.slice(1), 16);
  const pb = Number.parseInt(b.slice(1), 16);
  const ch = (shift) => {
    const av = pa >> shift & 255;
    const bv = pb >> shift & 255;
    return Math.round(av + (bv - av) * u);
  };
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
function lit(n) {
  return clamp(dot(n, LIGHT) * 0.38 + 0.64, 0, 1);
}
function worldPx(p, dir, meters, basis, w, h, port) {
  const a = project(p, basis, w, h, port);
  const b = project(add(p, mul(dir, meters)), basis, w, h, port);
  if (!a || !b) return 1.4;
  return Math.max(0.4, Math.hypot(a.x - b.x, a.y - b.y));
}
function drawRacquet(ctx, basis, w, h, hand, tip, alpha = 1, mode = "full", port) {
  if (len(sub(tip, hand)) < 1e-3) return;
  const frame = racquetFrame(hand, tip);
  const { shaft, wide, normal, sweet } = frame;
  const breatheAt = (th) => 1 + 0.08 * Math.max(0, Math.cos(th));
  const hoopAt = (th, scale = 1) => {
    const br = breatheAt(th);
    return add(
      sweet,
      add(mul(shaft, Math.cos(th) * HOOP_LONG * scale), mul(wide, Math.sin(th) * HOOP_SHORT * br * scale))
    );
  };
  const outwardAt = (th) => {
    const br = breatheAt(th);
    return norm(add(mul(shaft, Math.cos(th) / HOOP_LONG), mul(wide, Math.sin(th) / (HOOP_SHORT * br))));
  };
  const N = mode === "streak" ? 22 : 36;
  const rim = [];
  for (let i = 0; i < N; i += 1) {
    const th = i / N * Math.PI * 2;
    rim.push({ p: hoopAt(th), out: outwardAt(th), th });
  }
  const pj = (p) => project(p, basis, w, h, port);
  const beamOf = (p, out) => Math.max(
    worldPx(p, out, 0.016, basis, w, h, port),
    worldPx(p, normal, 0.03, basis, w, h, port),
    2.2
  );
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const hoopSpan = worldPx(sweet, wide, HOOP_SHORT * 2, basis, w, h, port);
  const detail = mode !== "streak" && hoopSpan > 36;
  const drawStrings = () => {
    const shaftSpan = worldPx(sweet, shaft, HOOP_LONG * 2, basis, w, h, port);
    if (Math.min(hoopSpan, shaftSpan) < 7) return;
    const mains = mode === "streak" ? 5 : 8;
    const crosses = mode === "streak" ? 6 : 10;
    const iLong = HOOP_LONG - 0.02;
    const iShort = HOOP_SHORT - 0.016;
    ctx.strokeStyle = mode === "streak" ? "rgba(236,230,218,0.45)" : "rgba(236,230,218,0.82)";
    ctx.lineWidth = Math.max(0.6, hoopSpan / (mode === "streak" ? 48 : 62));
    const bow = (p) => {
      if (mode !== "hit") return p;
      const rel = sub(p, sweet);
      const e = (dot(rel, shaft) / HOOP_LONG) ** 2 + (dot(rel, wide) / HOOP_SHORT) ** 2;
      return add(p, mul(normal, -Math.max(0, 1 - e) * 0.014));
    };
    for (let i = 1; i < mains; i += 1) {
      const u = -1 + 2 * i / mains;
      const half = iLong * Math.sqrt(Math.max(0, 1 - u * u));
      if (half < 0.025) continue;
      const side = mul(wide, u * iShort);
      const a = pj(bow(add(sweet, add(side, mul(shaft, -half)))));
      const b = pj(bow(add(sweet, add(side, mul(shaft, half)))));
      if (!a || !b) continue;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    for (let i = 1; i < crosses; i += 1) {
      const u = -1 + 2 * i / crosses;
      const half = iShort * Math.sqrt(Math.max(0, 1 - u * u));
      if (half < 0.02) continue;
      const along = mul(shaft, u * iLong);
      const a = pj(bow(add(sweet, add(along, mul(wide, -half)))));
      const b = pj(bow(add(sweet, add(along, mul(wide, half)))));
      if (!a || !b) continue;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  };
  const drawHoop = () => {
    for (let i = 0; i < N; i += 1) {
      const a = rim[i];
      const b = rim[(i + 1) % N];
      const pa = pj(a.p);
      const pb = pj(b.p);
      if (!pa || !pb) continue;
      const mid = lerpV(a.p, b.p, 0.5);
      const amount = lit(norm(add(mul(a.out, 0.78), mul(normal, 0.28))));
      const bumper = Math.cos(a.th) > 0.72 && Math.cos(b.th) > 0.55;
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.strokeStyle = bumper && mode !== "streak" ? mixHex("#8a3e16", BUMPER, amount) : mixHex(RIM_LO, RIM_HI, amount);
      ctx.lineWidth = Math.max(1.35, beamOf(mid, a.out) * (bumper && mode !== "streak" ? 1.18 : 1));
      ctx.stroke();
    }
    if (detail) {
      ctx.strokeStyle = "rgba(12,14,12,0.85)";
      ctx.lineWidth = Math.max(0.8, hoopSpan / 70);
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= N; i += 1) {
        const p = pj(hoopAt(rim[i % N].th, 0.9));
        if (!p) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(p.x, p.y);
          started = true;
        } else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
  };
  const tube = (a, b, radius, color) => {
    const pa = pj(a);
    const pb = pj(b);
    if (!pa || !pb) return;
    const mid = lerpV(a, b, 0.5);
    const lw = Math.max(
      worldPx(mid, wide, radius, basis, w, h, port),
      worldPx(mid, normal, radius, basis, w, h, port)
    );
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pb.x, pb.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.2, lw * 2);
    ctx.stroke();
  };
  const drawHandle = () => {
    const butt = add(hand, mul(shaft, -0.1));
    const gripTop = add(hand, mul(shaft, 0.078));
    const fork = add(hand, mul(shaft, 0.15));
    tube(butt, gripTop, 0.015, GRIP_C);
    tube(gripTop, fork, 0.011, "#1e2420");
    tube(fork, hoopAt(2.35, 0.96), 85e-4, "#2c3330");
    tube(fork, hoopAt(-2.35, 0.96), 85e-4, "#2c3330");
    if (hoopSpan > 22) {
      ctx.strokeStyle = "rgba(236,228,214,0.7)";
      ctx.lineWidth = Math.max(0.8, hoopSpan / 55);
      ctx.beginPath();
      const turns = 5;
      const steps = 48;
      let on = false;
      for (let i = 0; i <= steps; i += 1) {
        const u = i / steps;
        const ang = u * turns * Math.PI * 2;
        const c = add(hand, mul(shaft, lerp(-0.086, 0.07, u)));
        const p = pj(add(c, add(mul(wide, Math.cos(ang) * 0.016), mul(normal, Math.sin(ang) * 0.016))));
        if (!p) {
          on = false;
          continue;
        }
        if (!on) {
          ctx.moveTo(p.x, p.y);
          on = true;
        } else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    const bp = pj(butt);
    if (bp) {
      const rx = Math.max(1.6, worldPx(butt, wide, 0.02, basis, w, h, port));
      const ry = Math.max(1.3, worldPx(butt, normal, 0.02, basis, w, h, port));
      const side = pj(add(butt, mul(wide, 0.02)));
      const rot = side ? Math.atan2(side.y - bp.y, side.x - bp.x) : 0;
      ctx.beginPath();
      ctx.ellipse(bp.x, bp.y, rx, ry, rot, 0, Math.PI * 2);
      ctx.fillStyle = "#e7e0d4";
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(bp.x, bp.y, rx * 0.45, ry * 0.45, rot, 0, Math.PI * 2);
      ctx.fillStyle = "#2a2622";
      ctx.fill();
    }
    if (detail) {
      const badge = add(sweet, mul(shaft, -HOOP_LONG * 0.62));
      const d = 0.011;
      const pts = [mul(shaft, d), mul(wide, d * 0.62), mul(shaft, -d), mul(wide, -d * 0.62)].map(
        (off) => pj(add(badge, off))
      );
      if (pts.every(Boolean)) {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.closePath();
        ctx.fillStyle = BUMPER;
        ctx.fill();
      }
    }
  };
  const headZ = pj(sweet)?.z ?? 0;
  const handZ = pj(hand)?.z ?? 0;
  const headNear = headZ < handZ;
  if (mode === "streak") {
    drawStrings();
    drawHoop();
  } else if (headNear) {
    drawHandle();
    drawStrings();
    drawHoop();
  } else {
    drawStrings();
    drawHoop();
    drawHandle();
  }
  if (mode === "hit") {
    const c = pj(sweet);
    const ux = pj(add(sweet, mul(wide, 0.045)));
    const uy = pj(add(sweet, mul(shaft, 0.055)));
    if (c && ux && uy) {
      ctx.beginPath();
      ctx.ellipse(
        c.x,
        c.y,
        Math.max(1, Math.hypot(ux.x - c.x, ux.y - c.y)),
        Math.max(1, Math.hypot(uy.x - c.y, uy.y - c.y)),
        Math.atan2(uy.y - c.y, uy.x - c.x),
        0,
        Math.PI * 2
      );
      ctx.fillStyle = "rgba(243,238,230,0.28)";
      ctx.fill();
    }
  }
  ctx.restore();
}
function drawBall(ctx, basis, w, h, ball, port, face) {
  const p = project(ball, basis, w, h, port);
  if (!p) return;
  const focal = port ? port.focal : Math.min(w, h) * 0.92;
  const rad = Math.max(3.2, 0.036 * focal / p.z);
  let rx = rad;
  let ry = rad;
  let rot = 0;
  if (face) {
    const q = project(add(ball, mul(norm(face), 0.036)), basis, w, h, port);
    if (q && Math.hypot(q.x - p.x, q.y - p.y) > 0.8) {
      rot = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2;
      rx = rad * 1.06;
      ry = rad * 0.74;
    }
  }
  const g = ctx.createRadialGradient(p.x - rad * 0.32, p.y - rad * 0.36, rad * 0.12, p.x, p.y, rad);
  g.addColorStop(0, "#f7f0b6");
  g.addColorStop(0.58, "#e3d15a");
  g.addColorStop(1, "#b7a33a");
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, rx * 1.14, ry * 1.14, rot, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(228,209,90,0.35)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(p.x - rx * 0.08, p.y, rx * 0.62, ry * 0.7, rot, -0.9, 0.9);
  ctx.strokeStyle = BALL_SEAM;
  ctx.lineWidth = Math.max(1, rad * 0.14);
  ctx.stroke();
}
function drawFigure(ctx, basis, w, h, s, alpha, fx) {
  const depth = (p) => {
    const q = project(p, basis, w, h);
    return q ? q.z : 0;
  };
  const segs = [
    { a: s.ftL, b: s.knL, r: 0.045, color: SKIN, z: depth(s.knL) },
    { a: s.ftR, b: s.knR, r: 0.045, color: SKIN, z: depth(s.knR) },
    { a: s.knL, b: s.hip, r: 0.055, color: SKIN, z: depth(s.hip) },
    { a: s.knR, b: s.hip, r: 0.055, color: SKIN, z: depth(s.hip) },
    { a: s.hip, b: add(s.hip, mul(norm(sub(s.shC, s.hip)), 0.22)), r: 0.09, color: SHORTS, z: depth(s.hip) },
    { a: s.hip, b: s.shC, r: 0.085, color: SHIRT, z: depth(s.shC) },
    { a: s.shL, b: s.shR, r: 0.055, color: SHIRT, z: depth(s.shC) },
    { a: s.shL, b: s.elL, r: 0.04, color: SKIN, z: depth(s.elL) },
    { a: s.elL, b: s.haL, r: 0.034, color: SKIN, z: depth(s.haL) },
    { a: s.shR, b: s.elR, r: 0.04, color: SKIN, z: depth(s.elR) },
    { a: s.elR, b: s.haR, r: 0.034, color: SKIN, z: depth(s.haR) }
  ];
  const bed = racquetFrame(s.grip, s.tip);
  const tip = fx?.ring ? add(s.tip, mul(bed.normal, fx.ring)) : s.tip;
  const racquetZ = depth(bed.sweet);
  const bodyZ = depth(s.shC);
  const contact = !!s.ball && len(sub(s.ball, bed.sweet)) < 0.16;
  const paintBody = () => {
    segs.sort((a, b) => b.z - a.z);
    for (const seg of segs) drawCapsule(ctx, basis, w, h, seg);
    const head = project(s.head, basis, w, h);
    if (head) {
      const rad = Math.max(6, 0.12 * Math.min(w, h) * 0.92 / head.z);
      ctx.beginPath();
      ctx.arc(head.x, head.y, rad, 0, Math.PI * 2);
      ctx.fillStyle = HAIR;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(head.x, head.y + rad * 0.18, rad * 0.82, 0, Math.PI * 2);
      ctx.fillStyle = SKIN;
      ctx.fill();
    }
    const collar = project(s.shC, basis, w, h);
    if (collar && head) {
      ctx.beginPath();
      ctx.arc(collar.x, collar.y, Math.max(3, 40 / collar.z), 0, Math.PI);
      ctx.strokeStyle = COLLAR;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    for (const foot of [s.ftL, s.ftR]) {
      const p = project(foot, basis, w, h);
      if (!p) continue;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, Math.max(5, 70 / p.z), Math.max(3, 36 / p.z), 0, 0, Math.PI * 2);
      ctx.fillStyle = SHOE;
      ctx.fill();
    }
  };
  const paintRacquet = () => {
    const trail = fx?.trail ?? [];
    if (trail.length > 1) {
      for (let i = 1; i < trail.length; i += 1) {
        const a = project(trail[i - 1].tip, basis, w, h);
        const b = project(trail[i].tip, basis, w, h);
        if (!a || !b) continue;
        line(ctx, a, b, `rgba(196,98,45,${(0.15 + 0.7 * (i / trail.length)) * alpha})`, 2.4);
      }
    }
    const ghosts = trail.slice(-3);
    for (let i = 0; i < ghosts.length; i += 1) {
      const g = ghosts[i];
      drawRacquet(
        ctx,
        basis,
        w,
        h,
        g.hand,
        g.tip,
        alpha * (0.06 + 0.1 * ((i + 1) / (ghosts.length + 1))),
        "streak"
      );
    }
    drawRacquet(ctx, basis, w, h, s.grip, tip, alpha, contact ? "hit" : "full");
  };
  const paintBall = () => {
    if (!s.ball) return;
    drawBall(ctx, basis, w, h, s.ball, void 0, contact ? bed.normal : void 0);
  };
  ctx.save();
  ctx.globalAlpha = alpha;
  const layers = [
    { z: bodyZ, draw: paintBody },
    { z: racquetZ, draw: paintRacquet }
  ];
  if (s.ball) layers.push({ z: depth(s.ball), draw: paintBall });
  layers.sort((a, b) => b.z - a.z);
  for (const layer of layers) layer.draw();
  ctx.restore();
}
function deflectedTip(s, ring) {
  if (!ring) return s.tip;
  const frame = racquetFrame(s.grip, s.tip);
  return add(s.tip, mul(frame.normal, ring));
}
function faceBasis(hand, tip) {
  const frame = racquetFrame(hand, tip);
  const look = add(frame.sweet, mul(frame.shaft, -0.015));
  const pos = add(look, mul(frame.normal, 0.72));
  const forward = norm(sub(look, pos));
  let right = cross(forward, frame.shaft);
  if (len(right) < 1e-4) right = frame.wide;
  right = norm(right);
  let up = norm(cross(right, forward));
  if (dot(up, frame.shaft) < 0) {
    right = mul(right, -1);
    up = mul(up, -1);
  }
  return { pos, forward, right, up };
}
function drawRacquetStudy(ctx, w, h, hand, tip, ball) {
  const size = Math.min(w * 0.36, h - 112, 176);
  if (size < 92 || w < 260) return;
  const x0 = w - size - 10;
  const y0 = 50;
  const frame = racquetFrame(hand, tip);
  const basis = faceBasis(hand, tip);
  const port = {
    cx: x0 + size / 2,
    cy: y0 + size * 0.44,
    focal: size * 1.48,
    near: 0.04
  };
  const hit = !!ball && len(sub(ball, frame.sweet)) < 0.16;
  ctx.save();
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") ctx.roundRect(x0, y0, size, size, 12);
  else ctx.rect(x0, y0, size, size);
  ctx.fillStyle = "#15211c";
  ctx.fill();
  ctx.save();
  ctx.clip();
  drawRacquet(ctx, basis, w, h, hand, tip, 1, hit ? "hit" : "full", port);
  if (hit && ball) drawBall(ctx, basis, w, h, ball, port, frame.normal);
  ctx.restore();
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") ctx.roundRect(x0 + 0.5, y0 + 0.5, size - 1, size - 1, 12);
  else ctx.rect(x0 + 0.5, y0 + 0.5, size - 1, size - 1);
  ctx.strokeStyle = "rgba(215,207,192,0.38)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.font = "600 10px Outfit, ui-sans-serif, system-ui, sans-serif";
  ctx.fillStyle = "rgba(183,176,164,0.92)";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("FACE", x0 + size / 2, y0 + size - 8);
  ctx.restore();
}
function drawScene(ctx, w, h, solved, cam, opts) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, w, h);
  const target = v(0, 1.05, 0.35);
  const basis = cameraBasis(cam, target);
  drawCourt(ctx, basis, w, h);
  const shadow = project(v(solved.hip.x, 0.03, solved.hip.z), basis, w, h);
  if (shadow) {
    ctx.beginPath();
    ctx.ellipse(shadow.x, shadow.y, 28, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fill();
  }
  if (opts.overlays.plane && opts.plane && opts.plane.length >= 3) {
    const pts = opts.plane.map((p) => project(p, basis, w, h));
    ctx.save();
    ctx.globalAlpha = 0.16;
    poly(ctx, pts, "#c4622d");
    ctx.restore();
  }
  if (opts.overlays.path && opts.path && opts.path.length > 1) {
    ctx.beginPath();
    let started = false;
    for (const p of opts.path) {
      const q = project(p, basis, w, h);
      if (!q) continue;
      if (!started) {
        ctx.moveTo(q.x, q.y);
        started = true;
      } else ctx.lineTo(q.x, q.y);
    }
    ctx.strokeStyle = "rgba(196,98,45,0.85)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (opts.overlays.stance) {
    line(
      ctx,
      project(solved.ftL, basis, w, h),
      project(solved.ftR, basis, w, h),
      "rgba(243,238,230,0.7)",
      1.5
    );
    line(
      ctx,
      project(v(0, 0.02, -0.2), basis, w, h),
      project(v(0, 0.02, 4.4), basis, w, h),
      "rgba(215,207,192,0.35)",
      1
    );
  }
  if (opts.call) {
    const side = (opts.call === "fh" ? 1 : opts.call === "bh" ? -1 : 0) * (opts.lefty ? -1 : 1);
    const from = project(v(0, 0.04, 0.2), basis, w, h);
    const to = project(v(side * 1.25, 0.04, opts.call === "in" ? 1.7 : 0.55), basis, w, h);
    if (from && to) {
      const ang = Math.atan2(to.y - from.y, to.x - from.x);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.strokeStyle = "#c4622d";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(to.x, to.y);
      ctx.lineTo(to.x - 14 * Math.cos(ang - 0.5), to.y - 14 * Math.sin(ang - 0.5));
      ctx.moveTo(to.x, to.y);
      ctx.lineTo(to.x - 14 * Math.cos(ang + 0.5), to.y - 14 * Math.sin(ang + 0.5));
      ctx.stroke();
    }
  }
  if (opts.overlays.ghost && opts.ghost) {
    drawFigure(ctx, basis, w, h, opts.ghost, 0.22);
  }
  const tip = deflectedTip(solved, opts.ring ?? 0);
  drawFigure(ctx, basis, w, h, { ...solved, tip }, 1, {
    trail: opts.trail,
    ring: 0
  });
  if (opts.overlays.contact && solved.ball) {
    const frame = racquetFrame(solved.grip, tip);
    if (len(sub(solved.ball, frame.sweet)) < 0.22) {
      const p = project(solved.ball, basis, w, h);
      if (p) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(224,138,82,0.9)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  }
  drawRacquetStudy(ctx, w, h, solved.grip, tip, solved.ball);
}
var solveCache = null;
var hitFaceCache = null;
function hitFace(phases, lefty) {
  const hit = phases.find((p) => p.pose.ball >= 1.5);
  if (!hit) return null;
  const key = `${hit.id}:${lefty ? "L" : "R"}`;
  if (hitFaceCache?.key !== key) {
    const pose = solve(hit.pose, lefty);
    const frame = racquetFrame(pose.grip, pose.tip);
    hitFaceCache = { key, sweet: frame.sweet, normal: frame.normal };
  }
  return { id: hit.id, at: hit.at, sweet: hitFaceCache.sweet, normal: hitFaceCache.normal };
}
function withFlight(phases, t, lefty, solved) {
  if (solved.ball) return solved;
  const hit = hitFace(phases, lefty);
  if (!hit) return solved;
  const dt = t - hit.at;
  if (dt < -0.24 || dt > 0.2 || Math.abs(dt) < 6e-3) return solved;
  const { sweet, normal } = hit;
  const id = hit.id;
  const net = id.startsWith("vo-");
  const slice = id.startsWith("sl-");
  let ball;
  if (dt < 0) {
    const u = (dt + 0.24) / 0.24;
    const arrive = 1 - (1 - u) * (1 - u);
    const from = net ? v(sweet.x - normal.x * 0.35, sweet.y + 0.06, sweet.z + 1.05) : v(sweet.x - normal.x * 0.55, sweet.y + (slice ? 0.22 : 0.72), sweet.z + 1.45);
    ball = lerpV(from, sweet, arrive);
  } else {
    const u = dt / 0.2;
    const leave = 1 - (1 - u) * (1 - u);
    const lift = slice ? -0.28 : net ? 0.02 : 0.42;
    const to = add(sweet, v(normal.x * 1.15, normal.y * 0.25 + lift, Math.max(0.35, normal.z) * 1.6 + 0.55));
    ball = lerpV(sweet, to, leave);
  }
  if (ball.y < 0.08) ball = v(ball.x, 0.08, ball.z);
  return { ...solved, ball };
}
function solveSample(phases, t, lefty, pulse = 0) {
  const key = `${phases[0]?.id ?? "_"}:${phases.length}:${t.toFixed(3)}:${lefty ? "L" : "R"}:${pulse.toFixed(2)}`;
  if (solveCache?.key === key) return solveCache.solved;
  const solved = withFlight(phases, t, lefty, solve(sampleChannels(phases, t), lefty, pulse));
  solveCache = { key, solved };
  return solved;
}
function finitePose(s) {
  const pts = [s.hip, s.head, s.tip, s.haR, s.ftL, s.ftR];
  return pts.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z));
}
export {
  CAM_PRESET,
  drawScene,
  finitePose,
  lerpChannels,
  phaseIndexAt,
  sampleChannels,
  solve,
  solveSample,
  strokePath
};
