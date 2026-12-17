"use client";
import { useRef, useEffect, useMemo } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { Sector } from "@/lib/sectors";
import { progressAt } from "@/lib/drive";
import type { Drive } from "@/hooks/useDrive";
import { Road } from "./circuit/Road";
import { Worlds } from "./circuit/Worlds";
import { Vehicle, Skids } from "./circuit/Vehicle";
import { Garage } from "./circuit/Garage";
import { pose, sky, digital } from "./circuit/Model";

interface Scene3DProps {
  drive: Drive;
  lowPower: boolean;
  sectors: Sector[];
  onSectorClick: (s: Sector) => void;
}
function Rig({ d, sectors }: { d: Drive; sectors: Sector[] }) {
  const size = useThree((s) => s.size),
    aspect = size.width / size.height;
  const mode = d.pit === null ? d.camera : "pit";
  const previous = useRef(""),
    transition = useRef(1);
  const [eye, aim, start] = useMemo(
    () => [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()],
    [],
  );
  const [rotation, target] = useMemo(
    () => [new THREE.Quaternion(), new THREE.Quaternion()],
    [],
  );
  const matrix = useMemo(() => new THREE.Matrix4(), []);
  const key = mode + "-" + aspect + "-" + d.pit;
  useFrame(({ camera, invalidate }, delta) => {
    const changed = previous.current !== key;
    const leavingPit = previous.current.startsWith("pit-") && mode !== "pit";
    if (changed) {
      transition.current = previous.current && !d.reduced ? 0.001 : 1;
      previous.current = key;
      start.copy(camera.position);
      rotation.copy(camera.quaternion);
    } else if (mode === "orbit" && transition.current === 1) return;
    const c = d.car.current,
      p = pose(c.progress, c.lane);
    const shake = d.reduced
      ? 0
      : Math.max(0, c.speed - 6) * 0.0022 * Math.sin(c.distance * 29);
    if (mode === "pit") {
      const n = sectors[d.pit!].skills.length;
      const dist = Math.max(
        n > 8 ? 8.22 : n > 4 ? 6.76 : 5.62,
        (Math.min(4, n) * 2.29) / aspect,
      );
      eye.set(0, dist * 0.27 + (n > 8 ? 2 : 1.47), dist);
      aim.set(0, n > 8 ? 2.08 : n > 4 ? 1.46 : 1.08, 0);
      if (transition.current < 0.002) {
        start.copy(eye).multiplyScalar(1.57);
        rotation.setFromRotationMatrix(matrix.lookAt(start, aim, camera.up));
      }
    } else if (mode === "orbit") {
      const radius = Math.max(25.9, 44.5 / aspect);
      eye.set(0, 1 + radius * 0.865, radius * 0.502);
      aim.set(0, 1, 0);
    } else if (mode === "chase") {
      const rear = pose(progressAt(c.distance - 2.51), c.lane * 0.72);
      const lead = pose(progressAt(c.distance + 0.88), c.lane);
      eye.set(rear.x, rear.y + 1.23 + shake, rear.z);
      aim.set(lead.x, lead.y + 0.41, lead.z);
    } else if (mode === "cockpit") {
      const sin = Math.sin(p.yaw),
        cos = Math.cos(p.yaw);
      eye
        .set(0, 0.52, -0.099)
        .applyEuler(new THREE.Euler(p.pitch, p.yaw, 0, "YXZ"));
      eye.x += p.x;
      eye.y += p.y + shake * 0.27;
      eye.z += p.z;
      aim.set(eye.x + sin, eye.y - Math.tan(p.pitch) - 0.11, eye.z + cos);
    } else {
      const point = pose(sectors[d.sector].position, 2.05);
      eye.set(point.x, point.y + 1.04, point.z);
      aim.set(p.x, p.y + 0.3, p.z);
    }
    if (leavingPit) {
      start.copy(eye).sub(aim).multiplyScalar(1.55).add(aim);
      rotation.setFromRotationMatrix(matrix.lookAt(start, aim, camera.up));
    }
    transition.current = Math.min(
      1,
      transition.current + Math.min(0.075, delta) * 1.92,
    );
    const u = THREE.MathUtils.smootherstep(transition.current, 0, 1);
    camera.position.lerpVectors(start, eye, u);
    target.setFromRotationMatrix(matrix.lookAt(eye, aim, camera.up));
    camera.quaternion.slerpQuaternions(rotation, target, u);
    if (u < 1) invalidate();
  });
  return mode === "orbit" ? (
    <OrbitControls
      makeDefault
      target={[0, 1, 0]}
      enablePan={false}
      minDistance={4}
      maxDistance={64}
      maxPolarAngle={1.15}
    />
  ) : null;
}
function Scene3D({ drive: d, sectors, onSectorClick }: Scene3DProps) {
  return (
    <>
      <hemisphereLight
        intensity={digital ? 1.9 : 2.05}
        color="#ffffff"
        groundColor={digital ? "#3567bf" : "#e5d7c2"}
      />
      <directionalLight
        position={[11, 24, 10]}
        intensity={digital ? 1.26 : 1.86}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={19}
        shadow-camera-bottom={-19}
        shadow-normalBias={0.023}
        shadow-bias={-0.0004}
      />
      <Rig d={d} sectors={sectors} />
      {d.pit === null ? (
        <>
          <Road />
          <Worlds d={d} sectors={sectors} select={onSectorClick} />
          {!d.reduced && <Skids d={d} />}
        </>
      ) : (
        <Garage d={d} sector={sectors[d.pit]} />
      )}
      <Vehicle key={d.pit ?? "road"} d={d} />
    </>
  );
}
function WebGLContextObserver({
  onContextLost,
}: {
  onContextLost: () => void;
}) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    const handleLoss = (event: Event) => {
      event.preventDefault();
      onContextLost();
    };
    canvas.addEventListener("webglcontextlost", handleLoss);
    return () => canvas.removeEventListener("webglcontextlost", handleLoss);
  }, [canvas, onContextLost]);
  return null;
}

export default function TrackScene({
  active,
  onFailure,
  compact,
  ...scene
}: Scene3DProps & {
  active: boolean;
  onFailure: () => void;
  compact: boolean;
}) {
  const { drive, lowPower } = scene;
  return (
    <Canvas
      camera={{
        position: compact ? [0, 21, 12] : [0, 14, 8],
        fov: 51,
        near: 0.028,
        far: 118,
      }}
      dpr={lowPower ? 1 : [1, 1.5]}
      shadows={!lowPower}
      frameloop={
        !active
          ? "never"
          : drive.moving || (drive.pit !== null && !drive.reduced)
            ? "always"
            : "demand"
      }
      gl={(defaults) => {
        // Check the real canvas too: a successful probe does not
        // guarantee a later context allocation will succeed.
        const canvas = defaults.canvas as HTMLCanvasElement;
        const options = {
          alpha: true,
          antialias: !lowPower,
          powerPreference: "default" as const,
        };
        const context = canvas.getContext(
          "webgl2",
          options,
        ) as WebGL2RenderingContext | null;
        if (!context) throw new Error("3D graphics are unavailable.");
        return new THREE.WebGLRenderer({ ...defaults, ...options, context });
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NoToneMapping;
        gl.toneMappingExposure = 1.3;
      }}
    >
      <WebGLContextObserver onContextLost={onFailure} />
      <color attach="background" args={[sky]} />
      <Scene3D {...scene} />
    </Canvas>
  );
}
