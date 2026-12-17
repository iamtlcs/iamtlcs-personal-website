import { useLayoutEffect, useRef, type ReactElement } from "react";
import * as T from "three";
import { elevation, trackPoint } from "@/lib/drive";

export const ink = "#24333a",
  white = "#fff6de",
  accent = "#ff3025",
  floor = "#5a8266",
  sky = "#b3cadd";
export type Point = [number, number, number];
export type Block = [number, number, number, number, number, number, string];
export function pose(t: number, lane = 0) {
  const { x, z } = trackPoint(t),
    next = trackPoint(t + 0.0001);
  const dx = next.x - x,
    dz = next.z - z,
    len = Math.hypot(dx, dz);
  return {
    x: x - (lane * dz) / len,
    z: z + (lane * dx) / len,
    y: elevation(t),
    yaw: Math.atan2(dx, dz),
    pitch: -Math.atan2(elevation(t + 0.0001) - elevation(t), len),
  };
}
// One draw call for the non-moving painted pieces of each model.
export function Blocks({ items }: { items: Block[] }) {
  return (
    <Instances items={items}>
      <boxGeometry />
    </Instances>
  );
}
export function Instances({
  items,
  children,
}: {
  items: Block[];
  children: ReactElement;
}) {
  const ref = useRef<T.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new T.Object3D(),
      color = new T.Color(),
      mesh = ref.current!;
    items.forEach(([x, y, z, w, h, d, c], i) => {
      o.position.set(x, y, z);
      o.scale.set(w, h, d);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, color.set(c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, items.length]}
      castShadow
      receiveShadow
    >
      {children}
      <meshStandardMaterial roughness={0.82} />
    </instancedMesh>
  );
}
export function Box({
  p = [0, 0, 0],
  size,
  color = white,
  lit = false,
}: {
  p?: Point;
  size: Point;
  color?: string;
  lit?: boolean;
}) {
  return (
    <mesh position={p} castShadow receiveShadow>
      <boxGeometry args={size} />
      {lit ? (
        <meshBasicMaterial color={color} />
      ) : (
        <meshStandardMaterial color={color} />
      )}
    </mesh>
  );
}
export function Drum({
  p = [0, 0, 0],
  r,
  h,
  color = white,
  top = r,
}: {
  p?: Point;
  r: number;
  h: number;
  color?: string;
  top?: number;
}) {
  return (
    <mesh position={p} castShadow receiveShadow>
      <cylinderGeometry args={[top, r, h, 16]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}
export function Dot({
  p = [0, 0, 0],
  r,
  color = white,
}: {
  p?: Point;
  r: number;
  color?: string;
}) {
  return (
    <mesh position={p} castShadow>
      <icosahedronGeometry args={[r, 0]} />
      <meshStandardMaterial color={color} flatShading />
    </mesh>
  );
}
