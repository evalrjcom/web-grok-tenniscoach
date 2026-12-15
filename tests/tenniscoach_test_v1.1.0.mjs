import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DRILLS, FAULTS, PLAN, PROS, QUIZ, STROKES } from "../assets/tenniscoach_content_v1.1.0.mjs";
import { finitePose, phaseIndexAt, sampleChannels, solve, solveSample } from "../assets/tenniscoach_engine_v1.1.0.mjs";
import { GRIP_FOR, PATTERNS } from "../assets/tenniscoach_studio_v1.1.0.mjs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
assert.match(html, /tenniscoach_app_v1\.1\.0\.mjs/);
assert.match(html, /tenniscoach_v1\.1\.0\.css/);
assert.equal(STROKES.length, 8);
assert.equal(PATTERNS.length, 3);
assert.equal(GRIP_FOR.forehand, "semi");
const ids = new Set();
for (const stroke of STROKES) {
  assert.ok(stroke.phases.length >= 4, stroke.id);
  for (let i = 1; i < stroke.phases.length; i += 1) {
    assert.ok(stroke.phases[i].at > stroke.phases[i - 1].at, stroke.id);
  }
  const hit = stroke.phases.find((phase) => phase.pose.ball >= 1.5);
  for (const phase of stroke.phases) {
    assert.ok(!ids.has(phase.id), phase.id);
    ids.add(phase.id);
    assert.ok(PROS[phase.pro], phase.pro);
    for (let t = 0; t <= 8; t += 1) {
      const pose = solve(sampleChannels(stroke.phases, t / 8), t % 2 === 0);
      assert.equal(finitePose(pose), true, stroke.id);
    }
  }
  if (hit) {
    const before = solveSample(stroke.phases, Math.max(0, hit.at - 0.12), false);
    const at = solveSample(stroke.phases, hit.at, false);
    assert.ok(before.ball && at.ball, stroke.id);
    assert.ok(Number.isFinite(at.ball.y) && at.ball.y > 0.05, stroke.id);
  }
  assert.equal(phaseIndexAt(stroke.phases, 1), stroke.phases.length - 1);
}
assert.ok(DRILLS.length >= 12);
assert.ok(FAULTS.length >= 10);
for (const fault of FAULTS) {
  assert.ok(STROKES.some((s) => s.id === fault.stroke));
  for (const id of fault.drills) assert.ok(DRILLS.some((d) => d.id === id), id);
}
assert.equal(PLAN.length, 6);
assert.ok(QUIZ.length >= 10);
for (const q of QUIZ) assert.ok(q.c >= 0 && q.c < q.a.length);
console.log(`ok ${ids.size} positions, ${DRILLS.length} drills, ${QUIZ.length} questions`);