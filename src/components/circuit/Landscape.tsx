import { useMemo } from "react";
import * as T from "three";
import type { Point } from "./Model";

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
export function Landscape() {
  const hills = useMemo(buildHills, []);
  return (
    <mesh geometry={hills} receiveShadow>
      <meshStandardMaterial vertexColors roughness={1} />
    </mesh>
  );
}
