import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import * as T from "three";
import type { Drive } from "@/hooks/useDrive";
import type { Sector } from "@/lib/sectors";
import {
  Blocks,
  Box,
  Dot,
  Drum,
  white,
  ink,
  digital,
  race,
  paper,
  accent,
  pose,
  type Block,
  type Point,
} from "./Model";

const blue = digital ? "#53cfff" : "#28789d",
  amber = digital ? accent : "#ffb637",
  green = digital ? "#27ccdd" : "#338576";
const stops: Point[] = [
  [6.6, 0, 5.45],
  [1.85, 0, 4.6],
  [-1.9, 0, -4.45],
  [-7, 0, -5.28],
  [-6.9, 0, 5.25],
  [-1.95, 0, 4.54],
  [1.94, 0, -4.46],
  [7, 0, -5.3],
];
const nodes: Point[] = [
  [-1, 0.48, 0],
  [-1, 1.4, 0],
  [0, 0.32, 0],
  [0, 1.04, 0],
  [0, 1.82, 0],
  [1, 0.58, 0],
  [1, 1.5, 0],
];
const checkpoint = pose(0.92);
function scenery() {
  const b: Block[] = [];
  for (let i = 0; i < 25; i++) {
    const x = (i - 12) * 1.25;
    if (race) {
      for (let j = 0; j < 4; j++) {
        b.push([x, 0.18 + j * 0.38, -7.5 - j * 0.45, 1.24, 0.42, 0.6, ink]);
        for (let k = -1; k < 2; k++)
          b.push([
            x + k * 0.37,
            0.55 + j * 0.38,
            -7.5 - j * 0.45,
            0.28,
            0.34,
            0.28,
            [amber, white, accent, blue][(i + k * j + 9) % 4],
          ]);
      }
      b.push([x, 2.96, -8.1, 1.25, 0.12, 2.5, i % 4 ? white : accent]);
      if (i % 3 === 0) b.push([x, 1.5, -9, 0.1, 3, 0.1, ink]);
    } else if (digital) {
      const h = 0.5 + ((i * 37) % 11) * 0.26;
      b.push(
        [x, h * 0.5, -8.4, 0.91, h, 0.92, ink],
        [x, h, -8.4, 0.94, 0.05, 0.96, blue],
      );
      for (let j = 0; j < h; j += 0.36)
        b.push([x, j, -7.92, 0.72, 0.035, 0.05, accent]);
    }
  }
  return b;
}
function Backdrop() {
  const blocks = useMemo(scenery, []);
  if (!paper) return <Blocks items={blocks} />;
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s} scale-x={s}>
          {[1, 4, 7, 10, 12].map((x, i) => (
            <group
              key={x}
              position={[x, -0.8, -9 - (i % 2)]}
              scale={[3, 1.4 + (i % 3) * 0.36, 2]}
            >
              <Dot r={1.34} color={i % 2 ? "#9db68d" : "#8fab76"} />
            </group>
          ))}
          {[
            [4, -5.5],
            [4.6, -6.1],
            [9.1, -4.9],
            [10.8, -2],
            [10.7, 1.5],
            [9.2, 4.4],
            [4.2, 5.5],
            [3.8, 5.9],
            [0.23, -5.4],
            [11.8, 3.7],
            [12.2, -4.6],
          ].map(([x, z], i) => (
            <group key={i} position={[x, 0, z]} scale={0.72 + 0.21 * (i % 3)}>
              <Drum r={0.085} h={0.72} color="#79533d" p={[0, 0.23, 0]} />
              <Drum
                p={[0, 0.87, 0]}
                r={0.46}
                top={0}
                h={1.2}
                color={i % 2 ? "#236552" : "#508866"}
              />
            </group>
          ))}
        </group>
      ))}
    </>
  );
}
function city() {
  const b: Block[] = [];
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.49,
      h = [0.64, 1.44, 1.02, 1.95, 0.73][i];
    b.push(
      [x, h / 2, 0, 0.46, h, 0.7, i % 2 ? blue : ink],
      [x, h, 0, 0.48, 0.07, 0.75, white],
    );
    for (let j = 0; j < h - 0.18; j += 0.28)
      for (const side of [-1, 1]) {
        b.push(
          [x + 0.09, j + 0.19, side * 0.354, 0.1, 0.12, 0.025, white],
          [x - 0.09, j + 0.19, side * 0.354, 0.1, 0.12, 0.025, amber],
        );
      }
  }
  return b;
}
const cranes: Block[] = [
  [-0.93, 1.3, 0, 0.23, 2.7, 0.28, amber],
  [0, 2.6, 0, 2.98, 0.16, 0.21, amber],
  [-1.24, 2.43, 0, 0.55, 0.39, 0.48, ink],
  [-0.6, 2.26, 0, 0.45, 0.52, 0.5, blue],
  [0.6, 1.84, 0, 0.025, 1.53, 0.03, ink],
  [-0.5, 0.26, 0.51, 1.07, 0.52, 0.48, accent],
  [0.44, 0.25, 0.51, 0.75, 0.5, 0.52, blue],
];
export function Worlds({
  d,
  sectors,
  select,
}: {
  d: Drive;
  sectors: Sector[];
  select: (s: Sector) => void;
}) {
  const connected = useThree((s) => !!s.events.connected);
  const group = useRef<T.Group>(null);
  const buildings = useMemo(city, []);
  const time = useRef(0);
  useFrame((_, delta) => {
    const c = d.car.current;
    if (d.moving && !d.reduced) time.current += Math.min(0.1, delta);
    const t = time.current;
    const [keys, city, cloud, crane, chart, db, ai, gate] =
      group.current!.children;
    keys.children[1].children.forEach((key, i) => {
      const active = i === Math.floor(t * 4) % 9;
      key.position.y = active ? 0.17 : 0.27;
      (key as T.Mesh<T.BoxGeometry, T.MeshStandardMaterial>).material.color.set(
        active ? accent : white,
      );
    });
    city.children[1].position.y = 0.3 + ((t * 0.68) % 1.5);
    cloud.children[0].position.y = 1.2 + 0.19 * Math.sin(t * 1.8);
    crane.children[1].position.y = 1.2 + 0.38 * Math.sin(t * 1.7);
    chart.children[1].children.forEach((bar, i) => {
      bar.scale.y =
        0.16 + (0.5 + 0.5 * Math.sin(t * 3 + i * 0.88)) * (0.36 + c.speed / 13);
      bar.position.y = 0.32 + bar.scale.y * 0.5;
    });
    db.children[3].rotation.y = t * 2.1;
    ai.children[1].children.forEach((node, i) =>
      node.scale.setScalar(1 + 0.4 * Math.max(0, Math.sin(t * 4 - i * 1.5))),
    );
    // Lift well before the nose arrives and wait for the rear axle to clear.
    const lift =
      T.MathUtils.smoothstep(c.progress, 0.82, 0.877) *
      (1 - T.MathUtils.smoothstep(c.progress, 0.951, 0.99));
    gate.children[1].position.y = 0.45 + lift * 1.42;
  });
  return (
    <>
      <Backdrop />
      <Infield />
      {stops.map(([x, , z], i) => (
        <group key={i} position={[x, -0.09, z]}>
          <Drum
            r={1.49}
            h={0.22}
            color={digital ? "#103e74" : race ? "#60696c" : "#e9dbb7"}
          />
          {digital && (
            <mesh rotation-x={Math.PI / 2} position-y={0.03}>
              <ringGeometry args={[1.39, 1.47, 32]} />
              <meshBasicMaterial color={accent} side={T.DoubleSide} />
            </mesh>
          )}
        </group>
      ))}
      <group ref={group}>
        <group position={stops[0]} rotation-y={-0.19}>
          <Box p={[0, 0.08, 0]} size={[2.34, 0.2, 1.45]} color={ink} />
          <group>
            {Array.from({ length: 9 }, (_, i) => (
              <Box
                key={i}
                p={[((i % 3) - 1) * 0.73, 0.27, (Math.floor(i / 3) - 1) * 0.45]}
                size={[0.64, 0.24, 0.38]}
              />
            ))}
          </group>
        </group>
        <group position={stops[1]}>
          <Blocks items={buildings} />
          <Box p={[0.49, 1, 0]} size={[0.49, 0.09, 0.76]} color={accent} lit />
        </group>
        <group position={stops[2]}>
          <group>
            <Drum r={0.32} top={1.08} h={0.65} p={[0, -0.37, 0]} color={blue} />
            <Drum r={1.09} h={0.15} color={green} />
            {[-1, 0, 1].map((i) => (
              <Dot key={i} p={[0.52 * i, 0.41, 0]} r={i ? 0.52 : 0.74} />
            ))}
          </group>
        </group>
        <group position={stops[3]}>
          <Blocks items={cranes} />
          <group position-x={0.6}>
            <Box size={[1.29, 0.57, 0.61]} color={blue} />
            {[-2, -1, 0, 1, 2].map((i) => (
              <Box
                key={i}
                size={[0.035, 0.5, 0.62]}
                p={[i * 0.23, 0, 0]}
                color={white}
              />
            ))}
          </group>
        </group>
        <group position={stops[4]} rotation-y={0.15}>
          <Box size={[2.53, 1.73, 0.25]} p={[0, 0.91, 0]} color={ink} />
          <group>
            {Array.from({ length: 10 }, (_, i) => (
              <Box
                key={i}
                size={[0.15, 1, 0.29]}
                p={[(i - 4.5) * 0.227, 0.5, 0]}
                color={i > 7 ? amber : "#44e5b7"}
                lit
              />
            ))}
          </group>
        </group>
        <group position={stops[5]}>
          {[0, 1, 2].map((i) => (
            <Drum
              key={i}
              p={[0, 0.26 + 0.52 * i, 0]}
              r={0.88}
              h={0.44}
              color={i === 1 ? blue : green}
            />
          ))}
          <group>
            <Dot p={[1.14, 0.9, 0]} r={0.18} color={amber} />
            <Dot p={[-1.14, 0.42, 0]} r={0.18} color={accent} />
          </group>
        </group>
        <group position={stops[6]}>
          <group>
            {[0, 1, 2, 3, 4].flatMap((i) =>
              (i < 2 ? [2, 3, 4] : [5, 6]).map((j) => (
                <Line
                  key={i + "-" + j}
                  points={[nodes[i], nodes[j]]}
                  color={ink}
                  lineWidth={2}
                />
              )),
            )}
          </group>
          <group>
            {nodes.map((p, i) => (
              <Dot key={i} p={p} r={0.21} color={i % 2 ? blue : accent} />
            ))}
          </group>
        </group>
        <group
          position={[checkpoint.x, 0, checkpoint.z]}
          rotation-y={checkpoint.yaw}
        >
          <Blocks
            items={[
              [-1.24, 1.1, 0, 0.18, 2.24, 0.29, ink],
              [1.24, 1.1, 0, 0.18, 2.24, 0.29, ink],
              [0, 2.2, 0, 2.64, 0.28, 0.32, white],
              [0, 2.2, 0, 1.26, 0.13, 0.34, green],
            ]}
          />
          <group>
            <Box size={[2.3, 0.13, 0.13]} color={amber} />
            {[-2, -1, 0, 1, 2].map((i) => (
              <Box
                key={i}
                p={[i * 0.44, 0, 0]}
                size={[0.21, 0.135, 0.14]}
                color={ink}
              />
            ))}
          </group>
        </group>
      </group>
      <group position={stops[7]}>
        <Blocks
          items={[
            [0, 0.57, 0, 1.3, 1.28, 1, white],
            [0, 0.9, 0, 1.33, 0.42, 1.05, ink],
            [0, 1.32, 0, 1.66, 0.18, 1.34, accent],
          ]}
        />
        <Drum r={0.18} h={0.28} p={[0, 1.52, 0]} color={amber} />
      </group>
      {connected &&
        d.camera === "orbit" &&
        sectors.map((s, i) => (
          <Html
            key={s.id}
            center
            position={[
              stops[i][0],
              stops[i][2] > 0 ? 0.15 : i === 3 ? 3.53 : 2.8,
              stops[i][2] + (stops[i][2] < 0 ? -0.95 : 1.32),
            ]}
            zIndexRange={[15, 1]}
          >
            <button
              className="sector-marker-3d"
              aria-label={s.name}
              aria-current={d.sector === i ? "step" : undefined}
              onClick={() => select(s)}
            >
              <s.icon />0{i + 1}
            </button>
          </Html>
        ))}
    </>
  );
}

// Details inside the two loops stay below the sightline from the driving cameras.
function Infield() {
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 5.91, 0, 0]}>
          {paper ? (
            <group>
              <group rotation-y={-0.19 * s} scale={[1.45, 1, 0.89]}>
                <Drum p={[0, -0.108, 0]} r={1.34} h={0.108} color="#f3deac" />
                <Drum p={[0, -0.073, 0]} r={1.22} h={0.09} color="#67afbb" />
                <Blocks
                  items={[
                    [0.34, -0.022, 0.4, 0.45, 0.01, 0.043, white],
                    [-0.11, -0.022, 0.56, 0.28, 0.01, 0.04, white],
                    [-0.45, -0.022, -0.32, 0.43, 0.01, 0.046, white],
                  ]}
                />
              </group>
              <group position={[1.18 * s, 0, -0.59]} rotation-y={s * 0.42}>
                <Blocks
                  items={[
                    [0, 0.186, 0, 0.8, 0.65, 0.64, white],
                    [0, 0.19, 0.33, 0.21, 0.51, 0.031, ink],
                    [0.23, 0.27, 0.33, 0.11, 0.175, 0.031, blue],
                    [-0.23, 0.27, 0.33, 0.11, 0.175, 0.031, blue],
                  ]}
                />
                <group rotation-y={Math.PI / 4}>
                  <mesh castShadow position-y={0.68} scale-z={0.91}>
                    <coneGeometry args={[0.747, 0.413, 4]} />
                    <meshStandardMaterial color="#be5733" />
                  </mesh>
                </group>
              </group>
              <group position={[-1.1 * s, 0, -0.7]}>
                <Drum r={0.11} h={0.79} color="#90643c" />
                <Dot p={[0, 0.68, 0]} r={0.48} color={green} />
              </group>
            </group>
          ) : digital ? (
            <group>
              {[0.65, 1, 1.35].map((r, i) => (
                <mesh
                  key={r}
                  rotation-x={-Math.PI / 2}
                  position-y={0.04 + i * 0.09}
                >
                  <ringGeometry args={[r - 0.04, r, 32]} />
                  <meshBasicMaterial
                    color={i === 1 ? blue : accent}
                    side={T.DoubleSide}
                  />
                </mesh>
              ))}
              <mesh position-y={0.84}>
                <octahedronGeometry args={[0.72, 1]} />
                <meshBasicMaterial wireframe color={accent} />
              </mesh>
            </group>
          ) : (
            <group rotation-y={-0.14 * s}>
              <Blocks
                items={[
                  [0, 0.33, 0, 3.42, 0.92, 1.4, white],
                  [0, 0.89, 0, 3.69, 0.19, 1.64, ink],
                  [0, 0.78, 0, 3.54, 0.125, 1.47, accent],
                  ...[-1.05, 0, 1.05].map(
                    (x) => [x, 0.26, 0, 0.91, 0.72, 1.43, ink] as Block,
                  ),
                ]}
              />
              {[-1, 1].map((x) => (
                <group key={x} position={[x * 1.6, 0, -0.76]}>
                  <Drum r={0.036} h={2.31} p={[0, 1.04, 0]} color={ink} />
                  <Box p={[0, 2.18, 0]} size={[0.51, 0.24, 0.13]} lit />
                </group>
              ))}
            </group>
          )}
        </group>
      ))}
    </>
  );
}
