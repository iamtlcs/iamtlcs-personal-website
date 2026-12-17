import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as T from "three";
import { PitBot, BrowserWindow, VaultCheckpoint, Platform } from "./Landmarks";
import { Landscape } from "./Landscape";
import type { Drive } from "@/hooks/useDrive";
import type { Sector } from "@/lib/sectors";
import {
  Blocks,
  Box,
  Dot,
  Drum,
  white,
  ink,
  accent,
  pose,
  type Block,
  type Point,
} from "./Model";

const blue = "#28789d",
  amber = "#ffb637",
  green = "#338576";
// Plan offsets allow for the sightlines to the track, barriers and pit roads.
// Only the X/Z layout is art directed. All heights come from the road.
const sites: Record<string, [number, number]> = {
  programming: [13.1, 8.55],
  web: [3.83, 7.98],
  cloud: [-5.21, -7.84],
  devops: [-13.3, -7.95],
  monitoring: [-13.25, 8.46],
  database: [-4.85, 6.47],
  ai: [4.65, -7.31],
  security: [14.12, -8.27],
};
function Backdrop() {
  const pieces = useMemo(() => {
    const b: Block[] = [];
    // Paired grandstands with stepped seating, coloured spectators and canopies.
    for (const x0 of [-9, 9])
      for (let i = -5; i <= 5; i++) {
        const x = x0 + i * 1.24;
        for (let j = 0; j < 4; j++) {
          b.push([x, 0.18 + j * 0.38, -10.42 - j * 0.45, 1.24, 0.42, 0.6, ink]);
          for (let k = -1; k < 2; k++)
            b.push([
              x + k * 0.37,
              0.55 + j * 0.38,
              -10.42 - j * 0.45,
              0.28,
              0.34,
              0.28,
              [amber, white, accent, blue][(i + k * j + 12) % 4],
            ]);
        }
        b.push([x, 2.67, -11.51, 1.245, 0.12, 1.98, i % 4 ? white : accent]);
        if (i % 3 === 0) b.push([x, 1.24, -12.22, 0.1, 2.91, 0.1, ink]);
      }
    // Alternating cuts of turf, with service strips around the outer perimeter.
    for (let i = -17; i <= 17; i++)
      b.push([i * 3, -0.167, 0, 1.5, 0.016, 88, "#557d60"]);
    for (const side of [-1, 1]) {
      b.push([side * 20.67, -0.126, 0, 2.94, 0.054, 13.2, "#949792"]);
      for (let j = -8; j <= 8; j++)
        b.push([
          side * 19.43,
          0.02,
          j * 0.79,
          0.18,
          0.32,
          0.76,
          j % 3 ? white : accent,
        ]);
      for (let j = -10; j <= 10; j++)
        b.push([
          j * 1.84,
          0.025,
          side * 10.18,
          1.83,
          0.32,
          0.18,
          j % 3 ? white : accent,
        ]);
    }
    return b;
  }, []);
  return (
    <>
      <Blocks items={pieces} />
      {[-1, 1].flatMap((s) =>
        [-1, 1].map((z) => (
          <group key={s + "-" + z} position={[s * 18.8, 0, z * 7.92]}>
            {[-1, 0, 1].map((i) => (
              <group key={i} position={[i * 0.98, 0, -Math.abs(i) * z * 0.79]}>
                <Drum p={[0, 0.23, 0]} r={0.1} h={0.75} color="#5e4735" />
                <Drum
                  p={[0, 1.09, 0]}
                  r={0.67}
                  top={0.02}
                  h={1.8 + i * 0.35}
                  color={i === 0 ? "#184f3a" : "#2d6242"}
                />
              </group>
            ))}
          </group>
        )),
      )}
    </>
  );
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
  const keys = useRef<T.Group>(null),
    cloud = useRef<T.Group>(null),
    container = useRef<T.Group>(null),
    bars = useRef<T.Group>(null),
    packets = useRef<T.Group>(null);
  const stops = useMemo(
    () =>
      sectors.map(({ id, position }): Point => {
        const [x, z] = sites[id];
        return [x, pose(position).y, z];
      }),
    [sectors],
  );
  const security = sectors[7].position;
  const time = useRef(0);
  useFrame((_, delta) => {
    const c = d.car.current;
    if (d.moving && !d.reduced) time.current += Math.min(0.1, delta);
    const t = time.current;
    keys.current!.children.forEach((key, i) => {
      const active = i === Math.floor(t * 4) % 9;
      key.position.y = active ? 0.17 : 0.27;
      (key as T.Mesh<T.BoxGeometry, T.MeshStandardMaterial>).material.color.set(
        active ? accent : white,
      );
    });
    cloud.current!.position.y = 1.2 + 0.19 * Math.sin(t * 1.8);
    container.current!.position.y = 1.2 + 0.38 * Math.sin(t * 1.7);
    bars.current!.children.forEach((bar, i) => {
      bar.scale.y =
        0.16 + (0.5 + 0.5 * Math.sin(t * 3 + i * 0.88)) * (0.36 + c.speed / 13);
      bar.position.y = 0.32 + bar.scale.y * 0.5;
    });
    packets.current!.rotation.y = t * 2.1;
  });
  return (
    <>
      <Landscape />
      <Backdrop />
      <Infield />
      {stops.map((position, i) => (
        <group key={sectors[i].id} position={position}>
          <Platform height={position[1]} />
        </group>
      ))}
      <group position={stops[0]} rotation-y={-0.19}>
        <Box p={[0, 0.08, 0]} size={[2.34, 0.2, 1.45]} color={ink} />
        <group ref={keys}>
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
        <BrowserWindow time={time} height={stops[1][1]} />
      </group>
      <group position={stops[2]}>
        <group ref={cloud}>
          <Drum r={0.32} top={1.08} h={0.65} p={[0, -0.37, 0]} color={blue} />
          <Drum r={1.09} h={0.15} color={green} />
          {[-1, 0, 1].map((i) => (
            <Dot key={i} p={[0.52 * i, 0.41, 0]} r={i ? 0.52 : 0.74} />
          ))}
        </group>
      </group>
      <group position={stops[3]}>
        <Blocks items={cranes} />
        <group ref={container} position-x={0.6}>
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
        <group ref={bars}>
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
        <group ref={packets}>
          <Dot p={[1.14, 0.9, 0]} r={0.18} color={amber} />
          <Dot p={[-1.14, 0.42, 0]} r={0.18} color={accent} />
        </group>
      </group>
      <group position={stops[6]}>
        <PitBot time={time} drive={d} station={sectors[6].position} />
      </group>
      <VaultCheckpoint drive={d} station={security} position={stops[7]} />
      {connected &&
        d.camera === "orbit" &&
        sectors.map((s, i) => (
          <Html
            key={s.id}
            center
            position={[
              stops[i][0],
              stops[i][1] + (stops[i][2] > 0 ? 0.15 : 3.36),
              stops[i][2] +
                (stops[i][2] < 0 ? -1.39 : 1.51) -
                (s.id === "ai" || s.id === "security" ? 0.94 : 0),
            ]}
            zIndexRange={[15, 1]}
          >
            <button
              className="sector-marker-3d"
              data-side={stops[i][2] > 0 ? "front" : "back"}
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

// Keep the garages out of both racing lanes. The two aprons double as pit roads.
function Infield() {
  const pits = useMemo(() => {
    const b: Block[] = [
      [0, -0.1, 0, 8.6, 0.15, 4.33, "#7c8587"],
      [0, 0.48, -0.63, 7.8, 1.17, 1.85, white],
      [0, 1.17, -0.63, 8.14, 0.23, 2.09, ink],
      [0, 1.08, -0.63, 8.17, 0.12, 2.18, accent],
      [0, 0.008, 1.9, 8.5, 0.015, 0.065, white],
    ];
    for (let j = -3; j <= 3; j++) {
      b.push(
        [j * 1.08, 0.37, -0.6, 0.91, 0.9, 1.9, ink],
        [j * 1.08, 0.845, 0.36, 0.92, 0.124, 0.047, j % 2 ? white : accent],
        [j * 1.08 - 0.46, 0.002, 1, 0.042, 0.012, 1.1, white],
        [j * 1.08, 1.32, -0.8, 0.61, 0.14, 0.52, "#98a5ae"],
      );
    }
    return b;
  }, []);
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 11.48, 0, 0]}>
          <Blocks items={pits} />
          {[-1, 1].map((x) => (
            <group key={x} position={[x * 3.98, 0, -1.69]}>
              <Drum r={0.055} h={2.9} p={[0, 1.36, 0]} color={ink} />
              <Box p={[0, 2.88, 0]} size={[0.81, 0.31, 0.22]} color={ink} />
              <Box p={[0, 2.89, 0.134]} size={[0.75, 0.23, 0.046]} lit />
            </group>
          ))}
          <group
            position={[s * 2.37, 0.02, 1.1]}
            rotation-y={(-s * Math.PI) / 2}
          >
            <Box
              size={[0.62, 0.28, 1.24]}
              p={[0, 0.14, 0]}
              color={s < 0 ? blue : accent}
            />
            <Box size={[0.52, 0.18, 0.57]} p={[0, 0.36, 0]} color={ink} />
          </group>
        </group>
      ))}
    </>
  );
}
