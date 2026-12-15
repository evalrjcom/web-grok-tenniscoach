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
var FRAME = "#f4efe6";
var THROAT = "#c4622d";
var BALL = "#e4d15a";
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
function sampleChannels(phases, t) {
  const tt = clamp(t, 0, 1);
  if (phases.length === 0) {
    throw new Error("stroke has no phases");
  }
  let i = 0;
  while (i < phases.length - 2 && (phases[i + 1]?.at ?? 1) < tt) i += 1;
  const a = phases[i];
  const b = phases[Math.min(i + 1, phases.length - 1)];
  const span = Math.max(1e-4, b.at - a.at);
  const u = smooth((tt - a.at) / span);
  return lerpChannels(a.pose, b.pose, u);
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
  return norm(rotAround(fore, hinge(fore, 1), lagDeg * DEG * 0.7));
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
  const rDir = rotY(racquetDir(forearmDir(armDir(ch.rElev, ch.rOut, 1), ch.rElbow, 1), ch.rLag), shYaw);
  let throat = add(haR, mul(rDir, 0.22));
  let tip = add(haR, mul(rDir, 0.7));
  let knL = legKnee(hip, ftL, knee + (frontLeft ? -4 : 4));
  let knR = legKnee(hip, ftR, knee + (frontLeft ? 4 : -4));
  const headYaw = yaw * 0.28;
  let head = add(shC, rotY(v(0, 0.24, 0.02), headYaw));
  let ball = null;
  if (ch.ball >= 1.5) {
    ball = add(tip, mul(rDir, 0.06));
  } else if (ch.ball > 0.45) {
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
  const handH = haR.y;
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
function project(p, basis, w, h) {
  const rel = sub(p, basis.pos);
  const z = dot(rel, basis.forward);
  if (z < 0.2) return null;
  const x = dot(rel, basis.right);
  const y = dot(rel, basis.up);
  const f = Math.min(w, h) * 0.92 / 1;
  const s = f / z;
  if (!Number.isFinite(s)) return null;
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
function drawRacquet(ctx, basis, w, h, hand, tip, alpha = 1) {
  const axis = norm(sub(tip, hand));
  let side = cross(axis, v(0, 1, 0));
  if (len(side) < 0.2) side = cross(axis, v(1, 0, 0));
  side = norm(side);
  const throat = add(hand, mul(axis, 0.2));
  const head = add(hand, mul(axis, 0.5));
  const a = project(hand, basis, w, h);
  const b = project(throat, basis, w, h);
  const c = project(head, basis, w, h);
  const px = project(add(head, mul(side, 0.125)), basis, w, h);
  const py = project(add(head, mul(axis, 0.16)), basis, w, h);
  if (!a || !b || !c || !px || !py) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.strokeStyle = THROAT;
  ctx.lineWidth = Math.max(3, 90 / a.z);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.strokeStyle = FRAME;
  ctx.lineWidth = Math.max(2, 48 / a.z);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(
    c.x,
    c.y,
    Math.hypot(px.x - c.x, px.y - c.y),
    Math.hypot(py.x - c.y, py.y - c.y),
    Math.atan2(py.y - c.y, py.x - c.x),
    0,
    Math.PI * 2
  );
  ctx.strokeStyle = FRAME;
  ctx.lineWidth = Math.max(2, 70 / c.z);
  ctx.stroke();
  ctx.globalAlpha = alpha * 0.45;
  ctx.beginPath();
  ctx.moveTo(px.x, px.y);
  const px2 = project(add(head, mul(side, -0.125)), basis, w, h);
  if (px2) {
    ctx.lineTo(px2.x, px2.y);
    ctx.strokeStyle = CHALK;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}
function drawBall(ctx, basis, w, h, ball) {
  const p = project(ball, basis, w, h);
  if (!p) return;
  const rad = Math.max(4, 0.075 * Math.min(w, h) * 0.92 / p.z);
  ctx.beginPath();
  ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
  ctx.fillStyle = BALL;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(p.x - rad * 0.15, p.y, rad * 0.72, -0.8, 0.8);
  ctx.strokeStyle = BALL_SEAM;
  ctx.lineWidth = 1.2;
  ctx.stroke();
}
function drawFigure(ctx, basis, w, h, s, alpha) {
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
  ctx.save();
  ctx.globalAlpha = alpha;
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
  drawRacquet(ctx, basis, w, h, s.haR, s.tip, alpha);
  if (s.ball) drawBall(ctx, basis, w, h, s.ball);
  ctx.restore();
}
function drawScene(ctx, w, h, solved, cam, opts) {
  const dpr = w > 0 ? 1 : 1;
  void dpr;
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
  if (opts.overlays.ghost && opts.ghost) {
    drawFigure(ctx, basis, w, h, opts.ghost, 0.22);
  }
  drawFigure(ctx, basis, w, h, solved, 1);
  if (opts.overlays.contact && solved.ball) {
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
  strokePath
};
