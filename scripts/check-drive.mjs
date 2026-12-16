// Run with the project's Node version. No browser or WebGL required.
import assert from "node:assert/strict";
import {
  advance,
  sectorAt,
  startCar,
  topSpeed,
  trackPoint,
} from "../src/lib/drive.ts";

function run(car, seconds, inputs, automatic = false, fps = 60) {
  const keys = new Set(inputs);
  for (let i = 0; i < seconds * fps; i++)
    advance(car, keys, automatic, 1 / fps);
}

const car = startCar();
run(car, 2, ["throttle", "left"]);
assert.equal(car.speed, topSpeed);
assert.equal(car.lane, -0.66);
run(car, 1, ["right"]);
assert.equal(car.lane, 0.66);
run(car, 1, ["throttle", "brake"]);
assert.equal(car.speed, 0);
const parked = { ...car };
run(car, 1, []);
assert.deepEqual(car, parked);
run(car, 1, [], true);
assert.ok(Math.abs(car.lane) < 0.01 && car.speed > 0);

for (const fps of [20, 60, 120]) {
  const lap = startCar();
  run(lap, 8, ["throttle"], false, fps);
  assert.equal(lap.lap, 2);
  assert.ok(Math.abs(lap.progress - 0.08) < 0.002);
}
const sectors = [{ position: 0.08 }, { position: 0.92 }];
assert.equal(sectorAt(0.99, sectors), 1);
assert.equal(sectorAt(0.01, sectors), 0);
assert.ok(Math.abs(trackPoint(1).z - trackPoint(0).z) < 1e-12);
console.log("Driving, braking, steering, laps and sector checks passed.");
