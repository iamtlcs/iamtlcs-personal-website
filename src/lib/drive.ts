// A lap follows the same parameter as InfinityCurve. Lane is measured in track units.
export type Input = "throttle" | "brake" | "left" | "right";
export type Car = {
  progress: number;
  speed: number;
  lane: number;
  lap: number;
};
export const startCar = (): Car => ({ progress: 0, speed: 0, lane: 0, lap: 1 });
export const topSpeed = 0.145;

export function advance(
  car: Car,
  keys: ReadonlySet<Input>,
  auto: boolean,
  elapsed: number,
) {
  const dt = Math.min(elapsed, 0.08);
  // Integrate in small steps so braking and steering are consistent on slow devices.
  const steps = Math.ceil(dt * 120);
  for (let i = 0; i < steps; i++) {
    const delta = dt / steps;
    const turn = Number(keys.has("right")) - Number(keys.has("left"));
    if (auto) {
      const corner = Math.cos(car.progress * 2 * Math.PI) ** 6;
      car.speed +=
        (0.081 - 0.022 * corner - car.speed) * (1 - Math.exp(-4 * delta));
      car.lane *= Math.exp(-5 * delta);
    } else {
      const acceleration = keys.has("brake")
        ? -0.32
        : keys.has("throttle")
          ? 0.13
          : -0.034;
      car.speed = Math.max(
        0,
        Math.min(topSpeed, car.speed + acceleration * delta),
      );
      const steering = turn * 2.2 * Math.min(1, car.speed / 0.04);
      car.lane = Math.max(-0.66, Math.min(0.66, car.lane + steering * delta));
    }
    car.progress += car.speed * delta;
    if (car.progress >= 1) {
      car.progress -= 1;
      car.lap++;
    }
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
    if (distance < nearest) {
      nearest = distance;
      best = index;
    }
  }
  return best;
}

export function trackPoint(progress: number, scale = 9) {
  const angle = progress * 2 * Math.PI,
    sin = Math.sin(angle);
  const x = (scale * Math.cos(angle)) / (1 + sin * sin);
  return { x, z: x * sin };
}
