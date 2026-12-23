import assert from "node:assert/strict";
import { it } from "node:test";
import { advance, newCounter, readPose } from "../lib/reps.ts";

const run = (efforts, { counter = newCounter(), form = true, posed = true } = {}) =>
  efforts.reduce((state, effort) => advance(state, effort === null ? null : { effort, form, posed }), counter);
const hold = (effort, frames = 12) => Array(frames).fill(effort);
const rep = (depth) => [...hold(-0.5), ...hold(0.5, 4), ...hold(depth), ...hold(0.5, 4), ...hold(-0.5)];

const at = (x, y, visibility = 1) => ({ x, y, z: 0, visibility });
const body = (joints) => Object.assign(Array.from({ length: 33 }, () => at(0, 0, 0)), joints);

it("counts full reps and refuses half ones", () => {
  const three = run([...rep(1.6), ...rep(1.3), ...rep(1.8)]);
  assert.deepEqual([three.reps, three.hint], [3, "good"]);
  const half = run(rep(0.7), { counter: three });
  assert.deepEqual([half.reps, half.hint], [3, "short"]);
});

it("does not count starting halfway or walking in", () => {
  assert.equal(run([...hold(1.5), ...hold(-0.5)]).reps, 0);
  assert.equal(run([...hold(-0.5), ...hold(1.7), ...hold(null, 20), ...hold(-0.5)]).reps, 0);
});

it("survives a few lost frames and shaky rest", () => {
  assert.equal(run([...hold(-0.5), ...hold(1.6), null, null, null, ...hold(1.6), ...hold(-0.5)]).reps, 1);
  assert.equal(run([-0.4, 0, -0.3, 0.05, -0.5, 0, -0.4, 0.1, -0.5].flatMap((effort) => hold(effort, 3))).reps, 0);
});

it("points out poor form but still counts", () => {
  const sloppy = run(rep(1.6), { form: false });
  assert.deepEqual([sloppy.reps, sloppy.hint], [1, "form"]);
});

it("waits when the body is in the wrong position and keeps the count", () => {
  const one = run(rep(1.6));
  const away = run(hold(1, 20), { counter: one, posed: false });
  assert.deepEqual([away.reps, away.phase, away.hint], [1, "waiting", "waiting"]);
});

it("ignores hidden bodies for every exercise", () => {
  for (const exercise of ["squats", "jacks", "pushups"]) {
    assert.equal(readPose(exercise, body({})), null);
    assert.equal(readPose(exercise, undefined), null);
  }
});

it("reads a deep squat with an upright chest", () => {
  const { effort, form } = readPose("squats", body({ 11: at(0, -0.5), 23: at(0, 0), 25: at(0.4, 0), 27: at(0.4, 0.4) }));
  assert.deepEqual([effort, form], [1.5, true]);
});

it("needs both arms and legs for a jumping jack", () => {
  const pose = (elbowY, ankleX) => body({ 11: at(0.2, -0.5), 12: at(-0.2, -0.5), 13: at(0.35, elbowY), 14: at(-0.35, elbowY), 23: at(0.1, 0), 24: at(-0.1, 0), 27: at(ankleX, 0.8), 28: at(-ankleX, 0.8) });
  assert.ok(readPose("jacks", pose(-0.9, 0.45)).effort >= 1);
  assert.ok(readPose("jacks", pose(-0.2, 0.1)).effort <= 0);
  for (const half of [pose(-0.9, 0.1), pose(-0.2, 0.45)]) assert.ok(Math.abs(readPose("jacks", half).effort - 0.5) < 0.2);
});

it("counts push-ups only while the body is level, even when the knees are hidden", () => {
  const level = { 11: at(0.5, 0), 13: at(0.75, 0.1), 15: at(0.5, 0.25), 23: at(0, 0) };
  const low = readPose("pushups", body(level));
  assert.ok(low.effort >= 1 && low.posed && low.form);
  assert.equal(readPose("pushups", body({ ...level, 25: at(-0.1, 0.4) })).form, false);
  assert.equal(readPose("pushups", body({ 11: at(0, -0.5), 13: at(0.25, -0.4), 15: at(0, -0.25), 23: at(0, 0) })).posed, false);
});
