import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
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

const graphite = "#1a2736",
  titanium = "#b4c3d1",
  cyan = "#52edff";

// A trackside robot. Its gaze follows the car through the approach.
export function PitBot({
  time,
  drive,
  station,
}: {
  time: Clock;
  drive: Drive;
  station: number;
}) {
  const eyes = useRef<T.Group>(null);
  const head = useRef<T.Group>(null);
  const tilt = useRef<T.Group>(null);
  const nodes = useRef<T.Group>(null);
  useFrame(() => {
    const t = time.current;
    const distance = drive.car.current.progress - station;
    const glance = drive.reduced
      ? 0
      : Math.sin(Math.PI * T.MathUtils.clamp(distance / 0.095, -1, 1));
    const blink = t % 4.6;
    eyes.current!.scale.y =
      1 - 0.9 * Math.max(0, 1 - Math.abs(blink - 3.6) / 0.105);
    eyes.current!.position.x = 0.19 * glance;
    // Look down from the overview pose as the car approaches the pedestal.
    const attention = drive.reduced
      ? 0
      : 1 - T.MathUtils.smoothstep(Math.abs(distance), 0.018, 0.103);
    tilt.current!.rotation.x = -0.57 + 0.63 * attention;
    head.current!.rotation.y = -0.48 + attention * 0.32 + 0.56 * glance;
    nodes.current!.children.forEach((node, i) => {
      node.scale.setScalar(1 + 0.26 * Math.max(0, Math.sin(t * 3 - i * 1.65)));
    });
  });
  return (
    <group>
      <Drum r={0.98} top={0.74} h={0.31} p={[0, 0.155, 0]} color={graphite} />
      <Drum r={0.69} h={0.37} p={[0, 0.43, 0]} color={titanium} />
      <Drum r={0.71} h={0.085} p={[0, 0.467, 0]} color={accent} />
      <group ref={head} position={[0, 1.53, 0]}>
        <group ref={tilt}>
          <RoundedBox
            args={[2.85, 2.04, 1.69]}
            radius={0.68}
            smoothness={3}
            castShadow
          >
            <meshStandardMaterial color="#fafbfa" roughness={0.35} />
          </RoundedBox>
          <RoundedBox
            args={[2.5, 1.46, 0.58]}
            radius={0.285}
            smoothness={3}
            position={[0, 0, 0.653]}
          >
            <meshStandardMaterial color="#09192c" roughness={0.28} />
          </RoundedBox>
          <group ref={eyes} position={[0, 0.038, 0.945]}>
            {[-1, 1].map((s) => (
              <mesh position-x={s * 0.485} scale={[0.19, 0.365, 0.065]} key={s}>
                <sphereGeometry args={[1, 16, 12]} />
                <meshBasicMaterial color={cyan} />
              </mesh>
            ))}
          </group>
          {[-1, 1].map((s) => (
            <group
              key={s}
              position={[s * 1.42, 0, 0]}
              rotation-z={(-s * Math.PI) / 2}
            >
              <Drum r={0.53} h={0.31} color={graphite} />
              <Drum p={[0, 0.177, 0]} r={0.413} h={0.1} color={accent} />
              <Drum p={[0, 0.25, 0]} r={0.21} h={0.092} color={white} />
            </group>
          ))}
          <group position={[0, 1, 0]}>
            <Box size={[0.114, 0.31, 0.11]} p={[0, 0.14, 0]} color={graphite} />
            {[-1, 1].map((s) => (
              <group key={s} rotation-z={s * 0.96} position-y={0.22}>
                <Box
                  size={[0.092, 0.54, 0.105]}
                  p={[0, 0.27, 0]}
                  color={graphite}
                />
              </group>
            ))}
            <group ref={nodes}>
              {[-1, 0, 1].map((s) => (
                <mesh key={s} position={[s * 0.45, s ? 0.53 : 0.24, 0]}>
                  <sphereGeometry args={[0.149, 12, 8]} />
                  <meshStandardMaterial color={graphite} />
                  <mesh position-z={0.096}>
                    <sphereGeometry args={[0.108, 12, 8]} />
                    <meshBasicMaterial color={cyan} />
                  </mesh>
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

const vaultFrame = polygon([
  [-1.32, -1.36],
  [1.32, -1.36],
  [1.49, -1.18],
  [1.49, 1.18],
  [1.32, 1.36],
  [-1.32, 1.36],
  [-1.49, 1.18],
  [-1.49, -1.18],
]);
const opening = new T.Path();
opening.absarc(0, 0, 1.055, 0, Math.PI * 2, true);
vaultFrame.holes.push(opening);
const bullion: Block[] = [];
for (let row = 0; row < 3; row++) {
  for (let col = 0; col < 3 - row; col++) {
    const x = (col - (2 - row) / 2) * 0.489,
      y = -0.48 + row * 0.342;
    bullion.push(
      [x, y, 0.13, 0.464, 0.3, 0.57, "#e59521"],
      [x, y + 0.105, 0.14, 0.428, 0.078, 0.592, "#ffe284"],
    );
  }
}

function VaultDoor({ wheel }: { wheel: RefObject<T.Group | null> }) {
  return (
    <group position-x={-1.23}>
      <group rotation-x={Math.PI / 2}>
        <Drum r={1.045} h={0.265} color="#42536a" />
        <Drum r={0.965} h={0.066} p={[0, 0.146, 0]} color={titanium} />
        <Drum r={0.815} h={0.04} p={[0, 0.19, 0]} color="#34475c" />
      </group>
      <group ref={wheel} position-z={0.31}>
        <mesh>
          <torusGeometry args={[0.616, 0.083, 8, 32]} />
          <meshStandardMaterial color={gold} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation-z={(i * Math.PI) / 3}>
            <Box size={[0.105, 1.34, 0.106]} color={gold} />
          </group>
        ))}
        <group rotation-x={Math.PI / 2}>
          <Drum r={0.226} h={0.205} color={graphite} />
          <Drum r={0.157} h={0.089} p={[0, 0.117, 0]} color={accent} />
        </group>
      </group>
      {[-1, 1].map((side) => (
        <Box
          key={side}
          p={[1.03, side * 0.51, 0.171]}
          size={[0.49, 0.164, 0.154]}
          color={titanium}
        />
      ))}
    </group>
  );
}

export function VaultCheckpoint({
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
    door = useRef<T.Group>(null),
    wheel = useRef<T.Group>(null),
    signal = useRef<T.MeshBasicMaterial>(null);
  useFrame(() => {
    const t = drive.car.current.progress;
    const lift =
      T.MathUtils.smoothstep(t, station - 0.1, station - 0.043) *
      (1 - T.MathUtils.smoothstep(t, station + 0.031, station + 0.07));
    bar.current!.position.y = 0.45 + lift * 1.42;
    // Unlock before the hinge moves. On departure the order reverses.
    wheel.current!.rotation.z = drive.reduced
      ? 0
      : -Math.PI * 0.84 * T.MathUtils.smoothstep(lift, 0, 0.41);
    const open = drive.reduced
      ? Number(lift > 0.85)
      : T.MathUtils.smoothstep(lift, 0.41, 1);
    door.current!.rotation.y = 1.46 * open;
    signal.current!.color.set(lift > 0.85 ? mint : accent);
  });
  return (
    <>
      <group position={position}>
        <Drum r={1.23} top={1.09} h={0.38} p={[0, 0.19, 0]} color={graphite} />
        <group position={[0, 1.64, 0]} rotation-y={-0.54}>
          <group rotation-x={-0.56}>
            <RoundedBox
              args={[3.02, 2.75, 1.36]}
              radius={0.19}
              smoothness={2}
              position-z={-0.14}
              castShadow
            >
              <meshStandardMaterial color={graphite} />
            </RoundedBox>
            <Relief shape={vaultFrame} color={titanium} z={0.5} depth={0.19} />
            <mesh position-z={0.556}>
              <circleGeometry args={[1.06, 40]} />
              <meshBasicMaterial color="#0b1527" />
            </mesh>
            <group position-z={0.41} scale-z={0.5}>
              <Blocks items={bullion} />
            </group>
            <mesh position-z={0.7}>
              <torusGeometry args={[1.104, 0.076, 8, 40]} />
              <meshStandardMaterial color={graphite} />
            </mesh>
            {[-1, 1].map((s) => (
              <group key={s}>
                <Drum
                  r={0.145}
                  h={0.58}
                  p={[1.23, 0.51 * s, 0.825]}
                  color="#54647b"
                />
                <Box
                  p={[-1.265, 0.99 * s, 0.715]}
                  size={[0.174, 0.174, 0.085]}
                  color={graphite}
                />
              </group>
            ))}
            <group position={[1.23, 0, 0.825]} ref={door}>
              <VaultDoor wheel={wheel} />
            </group>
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
