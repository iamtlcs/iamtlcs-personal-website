import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import type { Drive } from "@/hooks/useDrive";
import {
  Box,
  Blocks,
  Drum,
  white,
  ink,
  accent,
  pose,
  type Block,
  type Point,
} from "./Model";

const navy = "#10213d",
  gold = "#ffc13b",
  mint = "#56f9c3";
type Clock = RefObject<number>;

function polygon(points: number[][]) {
  const path = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  path.closePath();
  return path;
}
function Relief({
  shape,
  color,
  z = 0,
  depth = 0.08,
}: {
  shape: T.Shape;
  color: string;
  z?: number;
  depth?: number;
}) {
  return (
    <mesh position-z={z} castShadow receiveShadow>
      <extrudeGeometry
        args={[shape, { depth, bevelEnabled: false, curveSegments: 10 }]}
      />
      <meshStandardMaterial color={color} roughness={0.66} />
    </mesh>
  );
}

// The deck is level with the centreline at the sector. Keep the models and
// their hit targets in this local coordinate system, even on the bridge.
export function Platform({ height }: { height: number }) {
  return (
    <>
      {height > 0 && (
        <group>
          <Drum
            p={[0, -height - 0.04, 0]}
            r={1.4}
            top={1.18}
            h={0.24}
            color="#666e74"
          />
          {[-1, 1].map((side) => (
            <group position-x={side * 0.77} key={side}>
              <Box
                p={[0, -height / 2 - 0.05, 0]}
                size={[0.46, height, 1.14]}
                color="#a6b0b4"
              />
              <Box
                p={[0, -height / 2 - 0.05, 0]}
                size={[0.21, height, 1.15]}
                color={ink}
              />
            </group>
          ))}
          <Drum
            p={[0, -0.28, 0]}
            r={1.12}
            top={1.58}
            h={0.26}
            color="#667079"
          />
        </group>
      )}
      <Drum p={[0, -0.107, 0]} r={1.64} h={0.204} color={ink} />
      <Drum p={[0, -0.037, 0]} r={1.65} h={0.044} color={white} />
      <Drum p={[0, -0.006, 0]} r={1.53} h={0.012} color="#46525b" />
    </>
  );
}
const chevron = polygon([
  [-0.83, 0.03],
  [-0.39, 0.46],
  [-0.23, 0.29],
  [-0.53, 0.01],
  [-0.23, -0.27],
  [-0.4, -0.44],
]);
const cursor = polygon([
  [0, 0],
  [0.03, -0.72],
  [0.23, -0.55],
  [0.38, -0.82],
  [0.54, -0.73],
  [0.39, -0.46],
  [0.67, -0.43],
]);
const browser: Block[] = [
  [0, 0, 0, 3.18, 2.31, 0.25, navy],
  [0, -0.16, 0.132, 2.93, 1.77, 0.055, "#1464bf"],
  [0, 0.905, 0.151, 3.15, 0.41, 0.103, white],
  [0.37, 0.905, 0.208, 1.93, 0.14, 0.028, "#adbfd2"],
  [0, -0.98, -0.12, 2.85, 0.125, 0.15, ink],
];
function WindowFace() {
  return (
    <>
      <Blocks items={browser} />
      {[accent, gold, "#139d60"].map((color, i) => (
        <mesh key={i} position={[-1.31 + 0.24 * i, 0.902, 0.212]}>
          <circleGeometry args={[0.084, 12]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}
      <group position-y={-0.14} scale={1.22}>
        <Relief shape={chevron} z={0.14} color={white} />
        <group rotation-z={Math.PI}>
          <Relief shape={chevron} z={0.14} color={white} />
        </group>
        <group rotation-z={-0.27}>
          <Box p={[0, 0, 0.198]} size={[0.15, 1.06, 0.072]} color={mint} lit />
        </group>
      </group>
    </>
  );
}
export function BrowserWindow({
  time,
  height,
}: {
  time: Clock;
  height: number;
}) {
  const pointer = useRef<T.Group>(null);
  useFrame(() => {
    const t = time.current;
    pointer.current!.position.set(
      0.76 + 0.18 * Math.cos(t * 1.55),
      -0.19 + 0.13 * Math.sin(t * 1.55),
      0.31,
    );
  });
  return (
    <group>
      <Box p={[0, 0.39, 0]} size={[0.41, 0.78, 0.43]} color={ink} />
      {/* Repeat the glyph on the approach pier, visible beneath the crest. */}
      {height > 1.9 && (
        <group
          position={[1.01, -height * 0.5, -0.56]}
          rotation-y={2.03}
          scale={0.72}
        >
          <WindowFace />
        </group>
      )}
      <group position={[0, 1.33, 0]} rotation-y={0.34}>
        <group rotation-x={-0.73}>
          <WindowFace />
          <group ref={pointer}>
            <group scale={1.18} position={[-0.058, 0.075, 0]}>
              <Relief shape={cursor} color={navy} />
            </group>
            <Relief shape={cursor} z={0.084} color={white} />
          </group>
        </group>
      </group>
    </group>
  );
}

// Two lobes share a central seam. The folds are raised so they catch light
// from the driving cameras as well as the high orbit view.
const lobe = new T.Shape();
lobe.moveTo(0.058, 0.86);
lobe.bezierCurveTo(0.08, 1.19, 0.61, 1.22, 0.69, 0.88);
lobe.bezierCurveTo(1.01, 0.88, 1.21, 0.54, 1.04, 0.27);
lobe.bezierCurveTo(1.37, 0.12, 1.3, -0.43, 0.99, -0.52);
lobe.bezierCurveTo(1, -0.89, 0.69, -1.01, 0.54, -0.95);
lobe.bezierCurveTo(0.34, -1.23, 0.058, -1.07, 0.058, -0.84);
lobe.closePath();
const folds = [
  [
    [0.07, 0.28],
    [0.31, 0.32],
    [0.5, 0.58],
    [0.69, 0.88],
  ],
  [
    [1.09, 0.25],
    [0.78, 0.21],
    [0.68, 0.04],
    [0.72, -0.18],
  ],
  [
    [0.07, -0.57],
    [0.34, -0.45],
    [0.53, -0.55],
    [0.55, -0.94],
  ],
].map(
  (path) =>
    new T.CatmullRomCurve3(path.map(([x, y]) => new T.Vector3(x, y, 0.31))),
);
const processor: Block[] = [[0, 0, -0.12, 2.63, 2.44, 0.32, navy]];
for (const side of [-1, 1])
  for (let i = -2; i <= 2; i++) {
    processor.push(
      [side * 1.45, i * 0.43, -0.12, 0.36, 0.195, 0.18, gold],
      [i * 0.46, side * 1.32, -0.12, 0.195, 0.33, 0.18, gold],
    );
  }
export function BrainChip({ time }: { time: Clock }) {
  const pulse = useRef<T.Group>(null);
  useFrame(() => {
    pulse.current!.children.forEach((node, i) => {
      node.scale.setScalar(
        1 + 0.42 * Math.max(0, Math.sin(time.current * 3.45 - i * 1.23)),
      );
    });
  });
  return (
    <group>
      <Box p={[0, 0.47, 0]} size={[0.53, 0.94, 0.46]} color={navy} />
      <group position={[0, 1.51, 0]} rotation-y={-0.52}>
        <group rotation-x={-0.76}>
          <Blocks items={processor} />
          {[-1, 1].map((side) => (
            <group key={side} scale-x={side}>
              <Relief
                shape={lobe}
                color={side === 1 ? "#ff839a" : "#ffafbd"}
                z={0.054}
                depth={0.268}
              />
              {folds.map((fold, i) => (
                <mesh key={i}>
                  <tubeGeometry args={[fold, 14, 0.062, 6, false]} />
                  <meshStandardMaterial color="#9d2a5c" />
                </mesh>
              ))}
            </group>
          ))}
          <group ref={pulse}>
            {[-1, 1].flatMap((side) =>
              folds.map((fold, i) => {
                const v = fold.getPoint(0.87);
                return (
                  <mesh key={side + "-" + i} position={[side * v.x, v.y, 0.39]}>
                    <sphereGeometry args={[0.094, 10, 8]} />
                    <meshBasicMaterial color={white} />
                  </mesh>
                );
              }),
            )}
          </group>
        </group>
      </group>
    </group>
  );
}
const shield = new T.Shape();
shield.moveTo(0, 1.46);
shield.lineTo(1.36, 0.96);
shield.bezierCurveTo(1.38, -0.1, 1.25, -0.89, 0, -1.5);
shield.bezierCurveTo(-1.25, -0.89, -1.38, -0.1, -1.36, 0.96);
shield.closePath();
const keyhole = polygon([
  [-0.05, -0.09],
  [-0.119, -0.46],
  [0.119, -0.46],
  [0.05, -0.09],
]);
const shackle = new T.CatmullRomCurve3(
  [
    [-0.42, -0.01],
    [-0.42, 0.45],
    [-0.3, 0.76],
    [0, 0.87],
    [0.3, 0.76],
    [0.42, 0.45],
    [0.42, 0.01],
  ].map(([x, y]) => new T.Vector3(x, y, 0)),
);
export function Checkpoint({
  drive,
  station,
  position,
}: {
  drive: Drive;
  station: number;
  position: Point;
}) {
  const road = pose(station);
  const bar = useRef<T.Group>(null),
    lock = useRef<T.Group>(null),
    signal = useRef<T.MeshBasicMaterial>(null);
  useFrame(() => {
    const t = drive.car.current.progress;
    const lift =
      T.MathUtils.smoothstep(t, station - 0.1, station - 0.043) *
      (1 - T.MathUtils.smoothstep(t, station + 0.031, station + 0.07));
    bar.current!.position.y = 0.45 + lift * 1.42;
    lock.current!.position.y = lift * 0.23;
    lock.current!.rotation.z = lift * 0.24;
    signal.current!.color.set(lift > 0.85 ? mint : accent);
  });
  return (
    <>
      <group position={position}>
        <Box p={[0, 0.41, 0]} size={[0.51, 0.82, 0.46]} color={navy} />
        <group position={[0, 1.51, 0]} rotation-y={-0.58}>
          <group rotation-x={-0.69}>
            <Relief shape={shield} color={white} z={-0.18} depth={0.31} />
            <group scale={0.87}>
              <Relief shape={shield} color="#18468a" z={0.15} depth={0.13} />
            </group>
            <group ref={lock}>
              <mesh position-z={0.35} castShadow>
                <tubeGeometry args={[shackle, 28, 0.124, 10, false]} />
                <meshStandardMaterial color={white} />
              </mesh>
            </group>
            <Box p={[0, -0.286, 0.38]} size={[1.37, 0.91, 0.3]} color={gold} />
            <mesh position={[0, -0.19, 0.55]}>
              <circleGeometry args={[0.167, 18]} />
              <meshBasicMaterial color={navy} />
            </mesh>
            <Relief shape={keyhole} color={navy} z={0.532} depth={0.022} />
          </group>
        </group>
      </group>
      <group position={[road.x, road.y, road.z]} rotation-y={road.yaw}>
        <Blocks items={gate} />
        <mesh position-y={2.2}>
          <boxGeometry args={[1.42, 0.155, 0.37]} />
          <meshBasicMaterial ref={signal} />
        </mesh>
        <group ref={bar}>
          <Box size={[2.3, 0.13, 0.13]} color={gold} />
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
    </>
  );
}
const gate: Block[] = [
  [-1.24, 1.1, 0, 0.18, 2.24, 0.29, ink],
  [1.24, 1.1, 0, 0.18, 2.24, 0.29, ink],
  [0, 2.2, 0, 2.64, 0.28, 0.32, white],
];
