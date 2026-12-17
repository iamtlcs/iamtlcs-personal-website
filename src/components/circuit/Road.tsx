import * as T from "three";
import { useMemo } from "react";
import { progressAt, lapLength } from "@/lib/drive";
import {
  Blocks,
  Box,
  digital,
  race,
  paper,
  white,
  ink,
  pose,
  floor,
  accent,
  type Block,
} from "./Model";

// A solid ribbon with metre-spaced paint, side faces and a full underside.
// Both traversals of the intersection participate in normal depth testing.
function buildRoad() {
  const coords: number[] = [],
    colors: number[] = [];
  const asphalt = digital ? "#143b77" : paper ? "#535b5b" : "#32383e";
  const color = new T.Color();
  const stride = 672;
  function vertex(t: number, lane: number, h: number, c: string) {
    const p = pose(t, lane);
    coords.push(p.x, p.y + h, p.z);
    color.set(c).toArray(colors, colors.length);
  }
  for (let i = 0; i < stride; i++) {
    const a = progressAt((lapLength * i) / stride),
      b = progressAt((lapLength * (i + 1)) / stride);
    function strip(lo: number, hi: number, y: number, y2: number, c: string) {
      vertex(a, lo, y, c);
      vertex(b, lo, y, c);
      vertex(b, hi, y2, c);
      vertex(a, lo, y, c);
      vertex(b, hi, y2, c);
      vertex(a, hi, y2, c);
    }
    strip(-1.02, 1.02, 0, 0, digital && i % 4 === 0 ? "#245389" : asphalt);
    if (i % 7 < 3) strip(-0.018, 0.018, 0.009, 0.009, white);
    for (const s of [-1, 1]) {
      strip(s * 0.93, s * 0.966, 0.009, 0.009, white);
      strip(
        s * 1.02,
        s * 1.15,
        0,
        0,
        Math.floor(i / 3) % 2 ? white : digital ? accent : "#e35836",
      );
      strip(s * 1.15, s * 1.15, 0, -0.19, ink);
      if (a > 0.145 && a < 0.355) {
        strip(s * 1.145, s * 1.145, 0, 0.19, ink);
        strip(s * 1.145, s * 1.191, 0.19, 0.19, white);
      }
      if (digital) strip(s * 0.47, s * 0.48, 0.008, 0.008, white);
    }
    strip(-1.15, 1.15, -0.19, -0.19, ink);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}
function structures() {
  const pieces: Block[] = [];
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 3; j++)
      pieces.push([
        (i - 5.5) * 0.16,
        0.014,
        (j - 1) * 0.16,
        0.16,
        0.012,
        0.16,
        (i + j) % 2 ? ink : white,
      ]);
  return pieces;
}
export function Road() {
  const geo = useMemo(buildRoad, []);
  const grid = useMemo(
    () => (digital ? new T.GridHelper(90, 180, "#58aae0", "#28528f") : null),
    [],
  );
  return (
    <>
      <Box p={[0, -0.34, 0]} size={[100, 0.34, 100]} color={floor} />
      {grid && <primitive object={grid} position-y={-0.16} />}
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial
          vertexColors
          side={T.DoubleSide}
          roughness={0.93}
        />
      </mesh>
      {[0.138, 0.167, 0.199, 0.226, 0.274, 0.301, 0.333, 0.362].map((t) => {
        const p = pose(t);
        return (
          <group key={t} position={[p.x, 0, p.z]} rotation-y={p.yaw}>
            <Box
              p={[0, p.y / 2 - 0.16, 0]}
              size={[1.48, p.y, 0.25]}
              color={digital ? "#285697" : paper ? "#b8a68a" : "#899091"}
            />
            <Box p={[0, p.y - 0.29, 0]} size={[2.18, 0.23, 0.33]} color={ink} />
          </group>
        );
      })}
      <group position={[17.8, 0, 0]} rotation-y={pose(0).yaw}>
        <Blocks items={structures()} />
      </group>
      <group rotation-y={Math.PI / 4} position-y={0.019}>
        <mesh rotation-x={-Math.PI / 2}>
          <planeGeometry args={[2.32, 2.14]} />
          <meshBasicMaterial
            color="#091121"
            transparent
            opacity={0.34}
            depthWrite={false}
          />
        </mesh>
      </group>
      {race &&
        [-1, 1].map((s) => (
          <group key={s} position={[s * 20.55, 0, 0]}>
            <Blocks
              items={Array.from(
                { length: 8 },
                (_, i) =>
                  [
                    0,
                    0.72,
                    i - 3.5,
                    0.55,
                    1.8,
                    0.88,
                    i % 2 ? white : ink,
                  ] as Block,
              )}
            />
            <Box size={[1.4, 0.18, 8.4]} p={[0, 1.7, 0]} color={accent} />
          </group>
        ))}
    </>
  );
}
