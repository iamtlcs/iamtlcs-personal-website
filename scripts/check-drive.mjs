// Run with the project's Node version. No browser or WebGL required.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  advance,
  radioMessage,
  sectorAt,
  startCar,
  topSpeed,
  boostSpeed,
  trackPoint,
  elevation,
  progressAt,
  laneLimit,
  lapLength,
} from "../src/lib/drive.ts";

function run(car, seconds, inputs, automatic = false, fps = 60) {
  const keys = new Set(inputs);
  for (let i = 0; i < seconds * fps; i++) {
    advance(car, keys, automatic, 1 / fps);
    assert.ok(car.speed >= 0 && car.speed <= boostSpeed);
    assert.ok(Math.abs(car.lane) <= laneLimit);
    assert.ok(car.charge >= 0 && car.charge <= 1);
  }
}
const car = startCar();
run(car, 2, ["throttle", "left"]);
assert.equal(car.speed, topSpeed);
assert.equal(car.lane, -laneLimit);
run(car, 1, ["right", "throttle"]);
assert.equal(car.lane, laneLimit);
const slide = { ...car };
run(slide, 0.1, ["handbrake"]);
run(car, 0.1, ["brake"]);
assert.ok(slide.skid && slide.braking && slide.speed < car.speed);
assert.ok(car.braking && car.skid);
run(car, 1, ["brake", "throttle"]);
assert.equal(car.speed, 0);
const parked = car.distance;
run(car, 1, []);
assert.equal(car.distance, parked);
run(car, 1, [], true);
assert.ok(Math.abs(car.lane) < 0.02 && car.speed > 0);
const boost = startCar();
// Use the long bridge straight. Turning grip limits boost on the approach.
run(boost, 2, ["throttle"]);
run(boost, 2, ["boost"]);
assert.ok(boost.speed > topSpeed && boost.boosted);
const approach = startCar();
run(approach, 2, ["boost"]);
assert.ok(approach.speed < topSpeed && approach.distance > 10);
run(boost, 1, ["boost"]);
assert.ok(!boost.boosted && boost.locked);
run(boost, 2, ["throttle"]);
assert.ok(boost.charge > 0.2 && !boost.locked);
run(boost, 0.05, ["boost"]);
assert.ok(boost.boosted);
assert.ok(lapLength > 93 && lapLength < 96);
assert.deepEqual(trackPoint(0), trackPoint(1));
let distance;
for (const fps of [20, 30, 60, 120]) {
  const lap = startCar();
  run(lap, 14, ["throttle"], false, fps);
  assert.equal(lap.lap, 2);
  distance ??= lap.distance;
  assert.ok(Math.abs(lap.distance - distance) < 1e-7);
}
for (const t of [0.25, 0.75]) {
  const p = trackPoint(t);
  assert.ok(Math.hypot(p.x, p.z) < 1e-12);
}
assert.equal(elevation(0.25) - elevation(0.75), 2.5);
assert.equal(progressAt(lapLength), 0);
assert.ok(progressAt(-0.01) > 0.99);
const sectors = [{ position: 0.08 }, { position: 0.92 }];
assert.equal(sectorAt(0.99, sectors), 1);
assert.equal(sectorAt(0, sectors), 0);
assert.equal(sectorAt(0.01, sectors), 0);
for (const locale of ["en", "fr", "zh-HK"]) {
  const { skills } = JSON.parse(
    readFileSync(
      new URL("../src/locales/" + locale + ".json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(Object.keys(skills.pitNotes).length, 47);
  const seen = [];
  for (let lap = 1; lap <= 101; lap++)
    if (radioMessage(lap, skills.drive)) seen.push(lap);
  assert.deepEqual(seen, [5, 10, 20, 42, 100]);
}
const auto = startCar();
run(auto, 2650, [], true, 30);
assert.ok(auto.lap >= 100);
console.log(
  "Steering, suspension inputs, braking, grip, boost, crossing, sector and lap checks passed.",
);
