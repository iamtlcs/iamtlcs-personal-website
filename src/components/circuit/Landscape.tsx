import { useMemo } from "react";
import * as T from "three";
import { Blocks, Instances, type Block, type Point } from "./Model";

// The cut grass ends at the service roads. Keep the near ridge low so the
// outer sectors stay visible when looking across the course in orbit.
function hillside(x: number, z: number) {
  const edge = Math.max(Math.abs(x) - 21.6, Math.abs(z) - 11.9);
  const roll =
    Math.sin(x * 0.31 + z * 0.12) +
    0.64 * Math.cos(z * 0.57 - x * 0.16) +
    0.44 * Math.cos(x * 0.67 + z * 0.34);
  const foothills = T.MathUtils.smoothstep(edge, 0, 5.6) * (2.95 + roll);
  const ridge =
    T.MathUtils.smoothstep(edge, 6, 18) *
    (5.3 +
      1.75 * Math.sin(x * 0.45 - z * 0.36) +
      1.31 * Math.cos(z * 0.53 + x * 0.27));
  return -0.21 + foothills + ridge;
}

function buildHills() {
  const vertices: number[] = [],
    colors: number[] = [];
  const near = new T.Color("#81a566"),
    mid = new T.Color("#487b61"),
    far = new T.Color("#73929e");
  const color = new T.Color();
  const point = (x: number, z: number): Point => [x, hillside(x, z), z];
  function facet(a: Point, b: Point, c: Point) {
    const h = (a[1] + b[1] + c[1]) / 3;
    color
      .copy(near)
      .lerp(mid, T.MathUtils.smoothstep(h, 0, 4))
      .lerp(far, T.MathUtils.smoothstep(h, 4, 10));
    for (const p of [a, b, c]) {
      vertices.push(...p);
      color.toArray(colors, colors.length);
    }
  }
  for (let x = -48; x < 48; x += 2) {
    for (let z = -44; z < 44; z += 2) {
      if (x >= -20 && x < 20 && z >= -10 && z < 10) continue;
      const a = point(x, z),
        b = point(x, z + 2),
        c = point(x + 2, z + 2),
        d = point(x + 2, z);
      if ((x + z) % 4 === 0) {
        facet(a, b, c);
        facet(a, c, d);
      } else {
        facet(a, b, d);
        facet(b, c, d);
      }
    }
  }
  const hills = new T.BufferGeometry();
  hills.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  hills.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  hills.computeVertexNormals();
  return hills;
}
// Fixed groves keep the same gaps around the grandstands and sector signs
// on every lap. Trunks and both layers of needles use just two draw calls.
function buildForest() {
  const trunks: Block[] = [],
    crowns: Block[] = [];
  const greens = [
    ["#175346", "#31735a"],
    ["#204f39", "#4a804e"],
    ["#356244", "#72944e"],
    ["#1d544f", "#398077"],
  ];
  let seed = 71;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function pine(x: number, z: number, h: number) {
    const y = hillside(x, z);
    const r = h * (0.23 + random() * 0.09);
    const [shade, tip] = greens[Math.floor(random() * greens.length)];
    // Extend the trunk into the faceted slope between sampled heights.
    trunks.push([
      x,
      y + h * 0.16 - 0.25,
      z,
      r * 0.28,
      h * 0.32 + 0.5,
      r * 0.28,
      "#694c36",
    ]);
    crowns.push(
      [x, y + h * 0.47, z, r, h * 0.56, r, shade],
      [x, y + h * 0.73, z, r * 0.74, h * 0.54, r * 0.74, tip],
    );
  }
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      for (const [x, z, h] of [
        [17.7, 8, 1.9],
        [18.9, 8.6, 2.8],
        [19.9, 7.5, 2.2],
        [20.7, 9.2, 1.7],
        [17.1, 9.2, 1.4],
      ])
        pine(x * side, z * end, h * (0.86 + random() * 0.25));
    }
    // Broken bands of trees follow the contours beyond the service strips.
    for (let row = 0; row < 3; row++) {
      for (let x = -23; x < 24; x += 1.45 + random()) {
        if (random() < 0.26) continue;
        pine(
          x,
          side * (13.6 + row * 2.3 + random() * 1.5),
          1.5 + random() * 2.4,
        );
      }
      for (let z = -12; z < 13; z += 1.5 + random()) {
        if (random() < 0.22) continue;
        pine(
          side * (23 + row * 2.2 + random() * 1.45),
          z,
          1.6 + random() * 2.25,
        );
      }
    }
  }
  for (const [x, z, h] of [
    [-1.1, -11.8, 2.6],
    [0.2, -11.3, 2],
    [1.1, -12, 3.4],
    [-9.5, 9, 1.6],
    [-8.4, 8.6, 2.1],
    [8.1, 8.6, 1.6],
    [9.2, 9.3, 2.3],
    [10, 8.4, 1.25],
    [-0.8, 8.9, 1.6],
    [0.4, 8.5, 2.1],
  ])
    pine(x, z, h);
  return { trunks, crowns };
}
export function Landscape() {
  const hills = useMemo(buildHills, []);
  const { trunks, crowns } = useMemo(buildForest, []);
  return (
    <>
      <mesh geometry={hills} receiveShadow>
        <meshStandardMaterial vertexColors roughness={1} />
      </mesh>
      <Blocks items={trunks} />
      <Instances items={crowns}>
        <coneGeometry args={[1, 1, 7]} />
      </Instances>
    </>
  );
}
