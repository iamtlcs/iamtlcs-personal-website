import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as T from "three";
import type { Drive } from "@/hooks/useDrive";
import {
  accent,
  Box,
  Blocks,
  Drum,
  Dot,
  pose,
  paper,
  race,
  digital,
  white,
  ink,
  type Block,
} from "./Model";

function Driver({ d }: { d: Drive }) {
  const head = useRef<T.Group>(null),
    arm = useRef<T.Group>(null),
    eyes = useRef<T.Group>(null);
  const wave = useRef(0),
    near = useRef(false);
  const coffee = d.pit !== null && d.lap >= 10;
  useEffect(() => {
    if (d.reaction) wave.current = 1.45;
  }, [d.reaction]);
  const pos = useMemo(() => new T.Vector3(), []);
  useFrame(({ camera, invalidate }, delta) => {
    const c = d.car.current;
    const close =
      camera.position.distanceTo(head.current!.getWorldPosition(pos)) < 3.6 &&
      d.camera !== "chase" &&
      !d.reduced;
    if (close && !near.current) wave.current = 1.25;
    near.current = close;
    const waving = wave.current > 0;
    if (waving) {
      wave.current -= Math.min(delta, 0.08);
      invalidate();
    }
    const nervous = c.speed > 7.1;
    head.current!.rotation.y = waving
      ? 0.4
      : Math.max(-0.52, Math.min(0.52, -c.bend * 1.45 - c.steer * 0.42));
    head.current!.rotation.z =
      nervous && !d.reduced ? 0.07 * Math.sin(c.distance * 5) : 0;
    eyes.current!.scale.y = nervous ? 1.6 : 1;
    arm.current!.rotation.z = coffee
      ? -0.42
      : waving
        ? -0.55 + (d.reduced ? 0 : 0.43 * Math.sin(wave.current * 16))
        : -2.38;
  });
  return (
    <group
      position={[0, 0.27, -0.075]}
      onClick={(e) => {
        e.stopPropagation();
        d.wave();
      }}
    >
      <Box p={[0, 0.028, 0]} size={[0.25, 0.17, 0.17]} color={ink} />
      <group ref={head} position-y={0.17}>
        <mesh castShadow>
          <sphereGeometry args={[0.155, 20, 14]} />
          <meshStandardMaterial color={white} />
        </mesh>
        <mesh position={[0, 0.015, 0.045]} scale={[1, 0.56, 1]}>
          <sphereGeometry args={[0.151, 20, 14]} />
          <meshStandardMaterial
            color="#142333"
            metalness={0.36}
            roughness={0.19}
          />
        </mesh>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.153, 0.012, 6, 28]} />
          <meshBasicMaterial color={accent} />
        </mesh>
        <group ref={eyes} position={[0, 0.015, 0.19]}>
          {[-1, 1].map((s) => (
            <Box
              key={s}
              p={[s * 0.045, 0, 0]}
              size={[0.022, 0.046, 0.009]}
              lit
            />
          ))}
        </group>
        <Box p={[0, 0.094, 0.119]} size={[0.22, 0.018, 0.09]} color={accent} />
      </group>
      <group ref={arm} position={[0.136, 0.052, 0.02]}>
        <Drum p={[0, 0.083, 0]} h={0.16} r={0.037} color={accent} />
        <Dot p={[0, 0.188, 0]} r={0.054} />
        {coffee && (
          <group position={[0, 0.22, 0.06]}>
            <Drum r={0.067} top={0.078} h={0.14} color="#c58849" />
            <Drum p={[0, 0.075, 0]} r={0.085} h={0.025} />
          </group>
        )}
      </group>
    </group>
  );
}
const body: Block[] = [
  [0, 0.118, 0, 0.41, 0.075, 0.95, ink],
  [0, 0.205, -0.1, 0.31, 0.144, 0.71, accent],
  [0, 0.173, 0.33, 0.169, 0.108, 0.57, accent],
  [0, 0.114, 0.548, 0.71, 0.054, 0.14, accent],
  [0, 0.24, -0.476, 0.05, 0.29, 0.07, ink],
  [0, 0.378, -0.495, 0.72, 0.055, 0.151, accent],
  [0, 0.24, 0.339, 0.044, 0.01, 0.49, white],
];
for (const side of [-1, 1]) {
  body.push(
    [0.173 * side, 0.183, -0.043, 0.12, 0.136, 0.48, accent],
    [0.34 * side, 0.405, -0.49, 0.03, 0.134, 0.188, ink],
    [0.343 * side, 0.14, 0.56, 0.03, 0.091, 0.154, ink],
  );
  if (race)
    body.push(
      [side * 0.205, 0.25, 0, 0.09, 0.019, 0.34, white],
      [side * 0.249, 0.277, 0.13, 0.116, 0.036, 0.061, ink],
      [side * 0.24, 0.16, 0.34, 0.23, 0.023, 0.047, ink],
    );
}
export function Vehicle({ d }: { d: Drive }) {
  const root = useRef<T.Group>(null),
    suspension = useRef<T.Group>(null),
    tyres = useRef<T.Group>(null),
    dash = useRef<T.Group>(null);
  const brake = useRef<T.MeshBasicMaterial>(null),
    boost = useRef<T.Mesh>(null);
  const parked = d.pit !== null,
    cockpit = !parked && d.camera === "cockpit";
  const time = useRef(0);
  useFrame((state, delta) => {
    const c = d.car.current,
      p = pose(c.progress, c.lane),
      car = root.current!;
    if (parked) {
      time.current = Math.min(1, time.current + Math.min(0.08, delta) * 1.55);
      car.position.set(
        0,
        0,
        1.54 - (d.reduced ? 0 : (1 - time.current) ** 3 * 1.7),
      );
      car.rotation.set(0, -0.54, 0);
    } else {
      car.position.set(p.x, p.y + 0.012, p.z);
      car.rotation.set(
        p.pitch,
        p.yaw - Math.atan2(c.lateral, Math.max(2.8, c.speed)) * 0.55,
        0,
        "YXZ",
      );
    }
    const turn = parked ? 0 : -(c.steer * 0.31 + c.bend * 0.71);
    tyres.current!.children.forEach((wheel, i) => {
      wheel.rotation.y = i > 1 ? turn : 0;
      wheel.children[0].rotation.x = parked
        ? car.position.z / 0.13
        : c.distance / 0.13;
    });
    if (dash.current) dash.current.rotation.z = turn * 1.5;
    suspension.current!.rotation.set(
      parked ? 0 : -c.acceleration * 0.003,
      0,
      parked ? 0 : turn * 0.115,
    );
    brake.current!.color.set(c.braking || parked ? "#ff230d" : "#650e0e");
    boost.current!.visible = c.boosted && !parked;
    boost.current!.scale.z = 1 + 0.15 * Math.sin(state.clock.elapsedTime * 44);
  });
  return (
    <group ref={root} scale={parked ? 1.59 : 1}>
      <mesh
        position-y={0.012}
        rotation-x={-Math.PI / 2}
        scale={[0.44, 0.72, 1]}
      >
        <circleGeometry args={[1, 20]} />
        <meshBasicMaterial
          transparent
          opacity={0.38}
          depthWrite={false}
          color="#11121c"
        />
      </mesh>
      <group ref={tyres}>
        {[-0.34, 0.353].flatMap((z) =>
          [-1, 1].map((s) => (
            <group key={z + "-" + s} position={[s * 0.302, 0.132, z]}>
              <group>
                <group rotation-z={Math.PI / 2}>
                  <Drum r={0.136} h={0.15} color="#161b24" />
                  <Drum r={0.086} h={0.156} color={digital ? accent : ink} />
                  <Drum r={0.041} h={0.164} />
                </group>
                <Box
                  p={[s * 0.08, 0.056, 0]}
                  size={[0.007, 0.046, 0.018]}
                  color={accent}
                />
              </group>
            </group>
          )),
        )}
      </group>
      <group ref={suspension}>
        <Blocks items={body} />
        {paper && (
          <RoundedBox
            position={[0, 0.202, 0.056]}
            args={[0.477, 0.22, 0.68]}
            radius={0.084}
            smoothness={2}
            castShadow
          >
            <meshStandardMaterial color={accent} />
          </RoundedBox>
        )}
        {digital && (
          <mesh position-y={0.199}>
            <boxGeometry args={[0.51, 0.18, 0.81, 2, 1, 4]} />
            <meshBasicMaterial wireframe color="#88ffff" />
          </mesh>
        )}
        <mesh position={[0, 0.254, -0.521]}>
          <boxGeometry args={[0.27, 0.063, 0.025]} />
          <meshBasicMaterial ref={brake} />
        </mesh>
        <mesh
          ref={boost}
          position={[0, 0.157, -0.71]}
          rotation-x={-Math.PI / 2}
        >
          <coneGeometry args={[0.088, 0.51, 10]} />
          <meshBasicMaterial color="#55daff" />
        </mesh>
        {!cockpit && <Driver d={d} />}
        <group ref={dash} position={[0, 0.331, 0.13]} rotation-x={-0.35}>
          <mesh>
            <torusGeometry args={[0.101, 0.015, 6, 20]} />
            <meshStandardMaterial color="#171d24" />
          </mesh>
          <Box size={[0.184, 0.045, 0.032]} color={ink} />
          <Box size={[0.052, 0.028, 0.037]} color={accent} lit />
        </group>
      </group>
    </group>
  );
}

const count = 24;
export function Skids({ d }: { d: Drive }) {
  const pool = useRef<T.Group>(null),
    index = useRef(0),
    last = useRef(-1);
  const ages = useRef(Array<number>(count).fill(5));
  useFrame(({ invalidate }, dt) => {
    const c = d.car.current;
    if (!d.paused && c.skid && c.distance - last.current > 0.11) {
      const group = pool.current!.children[index.current],
        p = pose(c.progress, c.lane);
      group.position.set(p.x, p.y + 0.025, p.z);
      group.rotation.set(p.pitch, p.yaw, 0, "YXZ");
      group.translateZ(-0.31);
      ages.current[index.current] = 0;
      index.current = (index.current + 1) % count;
      last.current = c.distance;
    }
    pool.current!.children.forEach((group, i) => {
      if (!d.paused) ages.current[i] += Math.min(dt, 0.1);
      const age = ages.current[i];
      group.visible = age < 2.6;
      if (!group.visible) return;
      if (!d.paused) invalidate();
      group.children.forEach((child, j) => {
        const mesh = child as T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>;
        mesh.material.opacity =
          j < 2 ? 0.48 * (1 - age / 2.6) : 0.37 * Math.max(0, 1 - age / 0.58);
        if (j === 2) {
          mesh.visible = age < 0.58;
          mesh.position.y = 0.096 + age * 0.56;
          mesh.scale.setScalar(1 + age * 2.8);
        }
      });
    });
  });
  return (
    <group ref={pool}>
      {Array.from({ length: count }, (_, i) => (
        <group key={i} visible={false}>
          {[-1, 1].map((s) => (
            <mesh key={s} rotation-x={-Math.PI / 2} position-x={s * 0.292}>
              <planeGeometry args={[0.097, 0.23]} />
              <meshBasicMaterial
                transparent
                depthWrite={false}
                color="#0a0d11"
              />
            </mesh>
          ))}
          <mesh position-x={i % 2 ? 0.27 : -0.27}>
            <icosahedronGeometry args={[0.113, 0]} />
            <meshBasicMaterial transparent depthWrite={false} color="#ece8da" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
