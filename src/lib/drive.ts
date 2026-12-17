// Distances are scene units, time is in seconds. Progress is the parameter of
// the figure eight, not distance: its two crossings are at .25 and .75.
export type Input =
  "throttle" | "brake" | "left" | "right" | "handbrake" | "boost";
export type Car = {
  progress: number;
  speed: number;
  lane: number;
  lap: number;
  distance: number;
  lateral: number;
  steer: number;
  acceleration: number;
  charge: number;
  boosted: boolean;
  braking: boolean;
  skid: boolean;
  bend: number;
  locked: boolean;
};
export const startCar = (): Car => ({
  progress: 0,
  speed: 0,
  lane: 0,
  lap: 1,
  distance: 0,
  lateral: 0,
  steer: 0,
  acceleration: 0,
  charge: 1,
  boosted: false,
  braking: false,
  skid: false,
  bend: 0,
  locked: false,
});
export const topSpeed = 7.8,
  boostSpeed = 11.2,
  laneLimit = 0.62;
export const cameras = ["orbit", "chase", "cockpit", "director"] as const;
export type CameraMode = (typeof cameras)[number];
// Uniform closed Catmull–Rom spline. Knots 6 and 18 share plan coordinates,
// but the first crosses the bridge and the second runs at ground level.
const course = [
  [17.8, 0],
  [17.3, 3.5],
  [14.6, 5.85],
  [10.6, 5.9],
  [7.1, 4.15],
  [3.5, 3.17],
  [0, 0],
  [-3.5, -3.17],
  [-7.4, -5.55],
  [-11.2, -5.45],
  [-14.8, -4.8],
  [-17.4, -3.1],
  [-17.8, 0],
  [-17.1, 3.33],
  [-14.65, 5.6],
  [-10.8, 5.75],
  [-7.55, 4.2],
  [-3.5, 3.17],
  [0, 0],
  [3.5, -3.17],
  [7.1, -4.87],
  [10.6, -4.49],
  [14.3, -5.55],
  [17.16, -3.62],
];
export function trackPoint(progress: number) {
  const count = course.length,
    scaled = progress * count;
  const i = Math.floor(scaled),
    u = scaled - i;
  const knot = (offset: number) =>
    course[(((i + offset) % count) + count) % count];
  const a = knot(-1),
    b = knot(0),
    c = knot(1),
    d = knot(2);
  function interpolate(axis: number) {
    const delta = c[axis] - b[axis],
      before = (c[axis] - a[axis]) / 2,
      after = (d[axis] - b[axis]) / 2;
    return (
      b[axis] +
      u *
        (before +
          u *
            (3 * delta - 2 * before - after + u * (before + after - 2 * delta)))
    );
  }
  return { x: interpolate(0), z: interpolate(1) };
}
const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));
export function elevation(t: number) {
  const f = clamp((Math.min(t, 0.5 - t) - 0.114) / 0.102, 0, 1);
  return 2.5 * f * f * f * (f * (6 * f - 15) + 10);
}
const steps = 2400;
const arc = new Float64Array(steps + 1);
const slope = new Float64Array(steps + 1);
const curve = new Float64Array(steps + 1);
for (let i = 0; i <= steps; i++) {
  const t = i / steps,
    a = trackPoint((i - 1) / steps),
    b = trackPoint(t),
    c = trackPoint((i + 1) / steps);
  const dx = b.x - a.x,
    dz = b.z - a.z,
    dy = elevation(t) - elevation((i - 1) / steps);
  const length = Math.hypot(dx, dy, dz);
  if (i) arc[i] = arc[i - 1] + length;
  slope[i] = dy / length;
  curve[i] = (dx * (c.z - b.z) - dz * (c.x - b.x)) / Math.hypot(dx, dz) ** 3;
}
export const lapLength = arc[steps];
// Work backwards from every apex to cap approach speed by available braking
// distance. The extra pass carries the first corner's constraint across the line.
const approach = new Float64Array(steps + 1);
approach[steps] = boostSpeed;
for (let pass = 0; pass < 2; pass++) {
  for (let i = steps - 1; i >= 0; i--) {
    const grip = Math.sqrt(12.8 / Math.max(0.01, Math.abs(curve[i])));
    const stopping = Math.sqrt(
      approach[i + 1] ** 2 + 2 * 7.5 * (arc[i + 1] - arc[i]),
    );
    approach[i] = Math.min(boostSpeed, grip, stopping);
  }
  approach[steps] = approach[0];
}
export function progressAt(distance: number) {
  const d = ((distance % lapLength) + lapLength) % lapLength;
  let left = 0,
    right = steps;
  while (right - left > 1) {
    const mid = (left + right) >> 1;
    if (arc[mid] <= d) left = mid;
    else right = mid;
  }
  return (left + (d - arc[left]) / (arc[right] - arc[left])) / steps;
}
export function advance(
  car: Car,
  keys: ReadonlySet<Input>,
  auto: boolean,
  elapsed: number,
) {
  // Drop backlog from a suspended tab, and keep contact/steering stable at low FPS.
  const dt = clamp(elapsed, 0, 0.12),
    count = Math.ceil(dt * 120);
  const turn = Number(keys.has("right")) - Number(keys.has("left"));
  const hand = !auto && keys.has("handbrake"),
    brake = hand || (!auto && keys.has("brake"));
  for (let i = 0; i < count; i++) {
    const h = dt / count,
      k = Math.round(car.progress * steps);
    const bend = curve[k];
    const driven = !auto && keys.has("boost") && !brake;
    if (!driven && car.charge > 0.2) car.locked = false;
    car.boosted = driven && !car.locked && car.charge > 0;
    car.charge = clamp(car.charge + h * (car.boosted ? -0.44 : 0.12), 0, 1);
    if (car.charge === 0) car.locked = true;
    // Curvature limits corner speed. Boost adds thrust on straights, not grip.
    const limit = Math.min(car.boosted ? boostSpeed : topSpeed, approach[k]);
    const speed = car.speed;
    let accel = auto
      ? (Math.min(3.95, limit * 0.54) - speed) * 3.6
      : brake
        ? hand
          ? -19
          : -12.5
        : car.boosted
          ? 9
          : keys.has("throttle")
            ? 5.7
            : -1.5;
    accel -= slope[k] * 2.3 + 0.018 * speed * speed;
    if (speed > limit)
      accel = Math.min(accel, -Math.min(10, (speed - limit) * 13));
    const next = Math.max(0, speed + h * accel);
    car.speed = speed <= limit ? Math.min(next, limit) : next;
    car.acceleration +=
      ((car.speed - speed) / h - car.acceleration) * (1 - Math.exp(-12 * h));
    car.braking = brake || car.acceleration < -2.8;
    car.skid =
      speed > 2.2 && (hand || (brake && speed > 4.7) || speed > limit + 1.1);
    car.steer += ((auto ? 0 : turn) - car.steer) * (1 - Math.exp(-10 * h));
    const lateralTarget =
      (auto ? -car.lane * 5 : car.steer * 2.45) * Math.min(1, car.speed / 2.4);
    car.lateral +=
      (lateralTarget - car.lateral) * (1 - Math.exp(-(hand ? 3.4 : 11) * h));
    if (car.speed === 0) car.lateral = 0;
    car.lane += car.lateral * h;
    if (Math.abs(car.lane) > laneLimit) {
      car.lane = Math.sign(car.lane) * laneLimit;
      car.lateral = 0;
    }
    car.bend = bend;
    // The outside lane covers more ground than the centreline on a bend.
    const travel = (0.5 * (speed + car.speed) * h) / (1 - car.lane * bend);
    car.distance += travel;
    car.lap = 1 + Math.floor(car.distance / lapLength);
    car.progress = progressAt(car.distance);
  }
}
export function sectorAt(
  progress: number,
  sectors: readonly { position: number }[],
) {
  let best = 0,
    nearest = Infinity;
  for (const [index, sector] of sectors.entries()) {
    const diff = Math.abs(sector.position - progress);
    const distance = Math.min(diff, 1 - diff);
    if (distance < nearest - 1e-9) {
      nearest = distance;
      best = index;
    }
  }
  return best;
}

type RadioKey = "watching" | "lap10" | "lap20" | "lap42" | "lap100";
const messages = new Map<number, RadioKey>([
  [5, "watching"],
  [10, "lap10"],
  [20, "lap20"],
  [42, "lap42"],
  [100, "lap100"],
] as const);
export function radioMessage(lap: number, labels: Record<RadioKey, string>) {
  const key = messages.get(lap);
  return key ? labels[key] : "";
}
