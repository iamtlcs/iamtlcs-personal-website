"use client";

import React, { useRef, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import type { Sector } from "@/lib/sectors";
import { trackPoint } from "@/lib/drive";
import type { Drive } from "@/hooks/useDrive";

interface SectorMarkerProps {
  sector: Sector;
  onClick: () => void;
  number: number;
  current: boolean;
}

// ============================================================================
// CONSTANTS & CONFIGURATION
// ============================================================================

const TRACK_CONFIG = {
  SCALE: 9,
  WIDTH: 2.3,
  SEGMENTS: 256,
  BARRIER_OFFSET: 1.1,
  CURB_OFFSET: 1.05,
  CENTER_LINE_DASH: 0.3,
  CENTER_LINE_GAP: 0.2,
};

const CAMERA_CONFIG = {
  FOV: 55,
  MIN_DISTANCE: 6,
  MAX_DISTANCE: 40,
  MAX_POLAR_ANGLE: Math.PI / 2.2,
};

const LIGHTING_CONFIG = {
  AMBIENT_INTENSITY: 0.4,
  DIRECTIONAL_INTENSITY: 1.5,
  DIRECTIONAL_POSITION: [10, 15, 10] as [number, number, number],
};

// ============================================================================
// GEOMETRY UTILITIES
// ============================================================================

class InfinityCurve extends THREE.Curve<THREE.Vector3> {
  scale: number;

  constructor(scale = 1) {
    super();
    this.scale = scale;
  }

  getPoint(t: number): THREE.Vector3 {
    const { x, z } = trackPoint(t, this.scale);
    let y = 0;
    const bridgeHeight = 2.5;

    // Define the entire section that will be elevated (e.g., the "right" half/loop)
    const startRamp = 0.0;
    const endRamp = 0.6;
    // We will transition from 0 to 0.1, stay flat until 0.5, and transition from 0.5 to 0.6

    if (t >= startRamp && t <= endRamp) {
      const rampUpEnd = 0.15; // t from 0.0 to 0.15: Longer, smoother Ramp Up
      const rampDownStart = 0.45; // t from 0.45 to 0.6: Longer, smoother Ramp Down

      if (t < rampUpEnd) {
        // Ultra-Smooth Ramp Up using quintic smoothstep (t=0.0 to t=0.15)
        const progress = (t - startRamp) / (rampUpEnd - startRamp);
        // Quintic smoothstep: 6t^5 - 15t^4 + 10t^3
        const smoothProgress =
          progress *
          progress *
          progress *
          (progress * (progress * 6 - 15) + 10);
        y = smoothProgress * bridgeHeight;
      } else if (t <= rampDownStart) {
        // Flat Bridge Deck (t=0.15 to t=0.45)
        y = bridgeHeight;
      } else {
        // Ultra-Smooth Ramp Down using quintic smoothstep (t=0.45 to t=0.6)
        const progress = (endRamp - t) / (endRamp - rampDownStart);
        // Quintic smoothstep: 6t^5 - 15t^4 + 10t^3
        const smoothProgress =
          progress *
          progress *
          progress *
          (progress * (progress * 6 - 15) + 10);
        y = smoothProgress * bridgeHeight;
      }
    }
    // For t > 0.6 and t <= 1.0, y remains 0 (the left loop is flat)

    return new THREE.Vector3(x, y, z);
  }
}

function createFlatTrackGeometry(
  curve: THREE.Curve<THREE.Vector3>,
  width: number,
  segments: number,
): THREE.BufferGeometry {
  const points = [];
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const point = curve.getPoint(t);
    const tangent = curve.getTangent(t);

    const perpendicular = new THREE.Vector3()
      .crossVectors(tangent, up)
      .normalize();

    const leftPoint = point
      .clone()
      .add(perpendicular.clone().multiplyScalar(width / 2));
    const rightPoint = point
      .clone()
      .sub(perpendicular.clone().multiplyScalar(width / 2));

    points.push(leftPoint, rightPoint);
  }

  const geometry = new THREE.BufferGeometry();
  const vertices = new Float32Array(points.length * 3);
  const uvs = new Float32Array(points.length * 2);

  for (let i = 0; i < points.length; i++) {
    vertices[i * 3] = points[i].x;
    vertices[i * 3 + 1] = points[i].y;
    vertices[i * 3 + 2] = points[i].z;

    uvs[i * 2] = i % 2;
    uvs[i * 2 + 1] = Math.floor(i / 2) / segments;
  }

  const indices = [];
  for (let i = 0; i < segments; i++) {
    const i1 = i * 2;
    const i2 = i * 2 + 1;
    const i3 = i * 2 + 2;
    const i4 = i * 2 + 3;

    // Wind the road upward so the deck occludes the lower lane from above.
    indices.push(i1, i3, i2);
    indices.push(i2, i3, i4);
  }

  geometry.setIndex(indices);
  geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();

  return geometry;
}

function createBarrierGeometry(
  curve: THREE.Curve<THREE.Vector3>,
  offset: number,
  segments: number = 256,
): THREE.BufferGeometry {
  const points = [];
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const point = curve.getPoint(t);
    const tangent = curve.getTangent(t);
    const perpendicular = new THREE.Vector3()
      .crossVectors(tangent, up)
      .normalize();

    const barrierPoint = point
      .clone()
      .add(perpendicular.clone().multiplyScalar(offset));
    barrierPoint.y += 0.15;
    points.push(barrierPoint);
  }

  return new THREE.BufferGeometry().setFromPoints(points);
}

function createCenterLineGeometry(
  curve: THREE.Curve<THREE.Vector3>,
  segments: number = 256,
): THREE.BufferGeometry {
  const points = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const point = curve.getPoint(t);
    point.y += 0.02;
    points.push(point);
  }

  return new THREE.BufferGeometry().setFromPoints(points);
}

// ============================================================================
// MATERIAL UTILITIES
// ============================================================================

function createAsphaltTexture(): THREE.Texture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (!ctx) return new THREE.Texture();

  // Base dark asphalt color
  ctx.fillStyle = "#1a1a1a";
  ctx.fillRect(0, 0, 512, 512);

  // Add fine grain texture for realism
  for (let i = 0; i < 5000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = Math.floor(Math.random() * 40);
    ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Add subtle larger patches for variation
  for (let i = 0; i < 200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = Math.floor(Math.random() * 20);
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.3)`;
    ctx.fillRect(x, y, 4, 4);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(30, 30);

  return texture;
}

function createTrackMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map: createAsphaltTexture(),
    side: THREE.DoubleSide,
    roughness: 0.95,
    metalness: 0.1,
  });
}

function createBarrierMaterial(): THREE.LineBasicMaterial {
  return new THREE.LineBasicMaterial({
    color: "#ff0000",
    linewidth: 3,
    transparent: true,
    opacity: 0.9,
  });
}

function createCenterLineMaterial(): THREE.LineDashedMaterial {
  return new THREE.LineDashedMaterial({
    color: "#ffffff",
    linewidth: 2,
    dashSize: TRACK_CONFIG.CENTER_LINE_DASH,
    gapSize: TRACK_CONFIG.CENTER_LINE_GAP,
    transparent: true,
    opacity: 0.6,
  });
}

// ============================================================================
// TRACK COMPONENTS
// ============================================================================

function InfinityTrack() {
  const curve = useMemo(() => new InfinityCurve(TRACK_CONFIG.SCALE), []);

  const trackGeometry = useMemo(
    () =>
      createFlatTrackGeometry(curve, TRACK_CONFIG.WIDTH, TRACK_CONFIG.SEGMENTS),
    [curve],
  );

  const leftBarrierGeometry = useMemo(
    () => createBarrierGeometry(curve, TRACK_CONFIG.BARRIER_OFFSET),
    [curve],
  );

  const rightBarrierGeometry = useMemo(
    () => createBarrierGeometry(curve, -TRACK_CONFIG.BARRIER_OFFSET),
    [curve],
  );

  const centerLineGeometry = useMemo(
    () => createCenterLineGeometry(curve),
    [curve],
  );

  const trackMaterial = useMemo(() => createTrackMaterial(), []);
  const barrierMaterial = useMemo(() => createBarrierMaterial(), []);
  const centerLineMaterial = useMemo(() => createCenterLineMaterial(), []);

  // Create Three.js line objects
  const leftBarrierLine = useMemo(
    () => new THREE.Line(leftBarrierGeometry, barrierMaterial),
    [leftBarrierGeometry, barrierMaterial],
  );

  const rightBarrierLine = useMemo(
    () => new THREE.Line(rightBarrierGeometry, barrierMaterial),
    [rightBarrierGeometry, barrierMaterial],
  );

  const centerLine = useMemo(() => {
    const line = new THREE.Line(centerLineGeometry, centerLineMaterial);
    line.computeLineDistances();
    return line;
  }, [centerLineGeometry, centerLineMaterial]);

  return (
    <group>
      {/* Main Track Surface */}
      <mesh
        geometry={trackGeometry}
        material={trackMaterial}
        receiveShadow
        castShadow
      />

      {/* Barriers */}
      <primitive object={leftBarrierLine} />
      <primitive object={rightBarrierLine} />

      {/* Center Line */}
      <primitive object={centerLine} />

      {/* Curbs */}
      <CurbMarkers curve={curve} />
    </group>
  );
}

// ============================================================================
// CURBS & MARKERS
// ============================================================================

function CurbMarkers({ curve }: { curve: InfinityCurve }) {
  // Create smooth continuous curbs using TubeGeometry
  const { leftCurb, rightCurb } = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);

    // Define curb path curves
    class CurbCurve extends THREE.Curve<THREE.Vector3> {
      constructor(
        private baseCurve: InfinityCurve,
        private offset: number,
      ) {
        super();
      }

      getPoint(t: number): THREE.Vector3 {
        const point = this.baseCurve.getPoint(t);
        const tangent = this.baseCurve.getTangent(t);
        const perpendicular = new THREE.Vector3()
          .crossVectors(tangent, up)
          .normalize();

        const curbPoint = point
          .clone()
          .add(perpendicular.clone().multiplyScalar(this.offset));
        curbPoint.y += 0.08;

        return curbPoint;
      }
    }

    const leftCurbCurve = new CurbCurve(curve, TRACK_CONFIG.CURB_OFFSET);
    const rightCurbCurve = new CurbCurve(curve, -TRACK_CONFIG.CURB_OFFSET);

    // Create tube geometries for smooth curbs
    const leftGeometry = new THREE.TubeGeometry(
      leftCurbCurve,
      256,
      0.06,
      8,
      true,
    );
    const rightGeometry = new THREE.TubeGeometry(
      rightCurbCurve,
      256,
      0.06,
      8,
      true,
    );

    return { leftCurb: leftGeometry, rightCurb: rightGeometry };
  }, [curve]);

  // Create alternating red and white pattern material
  const curbMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: "#ffffff",
      roughness: 0.4,
      metalness: 0.2,
    });
  }, []);

  return (
    <group>
      {/* Left curb */}
      <mesh geometry={leftCurb} material={curbMaterial} castShadow />

      {/* Right curb */}
      <mesh geometry={rightCurb} material={curbMaterial} castShadow />

      {/* Add red stripe pattern on curbs */}
      {Array.from({ length: 64 }).map((_, i) => {
        const t = i / 64;
        const point = curve.getPoint(t);
        const tangent = curve.getTangent(t);
        const perpendicular = new THREE.Vector3()
          .crossVectors(tangent, new THREE.Vector3(0, 1, 0))
          .normalize();

        const leftPos = point
          .clone()
          .add(perpendicular.clone().multiplyScalar(TRACK_CONFIG.CURB_OFFSET));
        const rightPos = point
          .clone()
          .sub(perpendicular.clone().multiplyScalar(TRACK_CONFIG.CURB_OFFSET));

        leftPos.y += 0.08;
        rightPos.y += 0.08;

        const rotation = new THREE.Euler(
          0,
          Math.atan2(tangent.x, tangent.z),
          0,
        );
        const isRed = i % 2 === 0;

        if (!isRed) return null;

        return (
          <group key={i}>
            <mesh position={leftPos} rotation={rotation}>
              <boxGeometry args={[0.12, 0.02, 0.15]} />
              <meshStandardMaterial
                color="#ff0000"
                roughness={0.4}
                metalness={0.2}
              />
            </mesh>
            <mesh position={rightPos} rotation={rotation}>
              <boxGeometry args={[0.12, 0.02, 0.15]} />
              <meshStandardMaterial
                color="#ff0000"
                roughness={0.4}
                metalness={0.2}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// ============================================================================
// RACING CAR COMPONENT
// ============================================================================

function RacingCar({ drive, color }: { drive: Drive; color: string }) {
  const carRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<(THREE.Mesh | null)[]>([]);
  const curve = useMemo(() => new InfinityCurve(TRACK_CONFIG.SCALE), []);
  const side = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const group = carRef.current;
    if (!group) return;
    const { progress, lane, lap } = drive.car.current;
    const tangent = curve.getTangent(progress);
    side.set(-tangent.z, 0, tangent.x).normalize();
    group.position.copy(curve.getPoint(progress)).addScaledVector(side, lane);
    group.position.y += 0.32;
    group.rotation.set(
      -Math.asin(tangent.y),
      Math.atan2(tangent.x, tangent.z),
      0,
      "YXZ",
    );
    for (const wheel of wheelRefs.current) {
      if (wheel)
        wheel.rotation.x = ((lap - 1 + progress) * curve.getLength()) / 0.17;
    }
  });

  return (
    <group ref={carRef} scale={1.32}>
      {/* Main Chassis */}
      <mesh castShadow position={[0, 0, 0]}>
        <boxGeometry args={[0.4, 0.12, 0.8]} />
        <meshStandardMaterial
          color={color}
          roughness={0.05}
          metalness={0.98}
          emissive={color}
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Engine Cover */}
      <mesh castShadow position={[0, 0.08, -0.15]}>
        <boxGeometry args={[0.3, 0.08, 0.4]} />
        <meshStandardMaterial
          color={color}
          roughness={0.05}
          metalness={0.98}
          emissive={color}
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Nose Cone */}
      <mesh castShadow position={[0, -0.02, 0.45]}>
        <coneGeometry args={[0.08, 0.2, 8]} />
        <meshStandardMaterial
          color={color}
          roughness={0.05}
          metalness={0.98}
          emissive={color}
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Front Wing with endplates */}
      <group position={[0, -0.06, 0.42]}>
        {/* Main wing plane */}
        <mesh castShadow>
          <boxGeometry args={[0.5, 0.02, 0.1]} />
          <meshStandardMaterial
            color="#1a1a1a"
            roughness={0.2}
            metalness={0.9}
          />
        </mesh>
        {/* Left endplate */}
        <mesh castShadow position={[-0.25, 0.01, 0]} rotation={[0, 0, 0.1]}>
          <boxGeometry args={[0.02, 0.08, 0.1]} />
          <meshStandardMaterial
            color={color}
            roughness={0.05}
            metalness={0.98}
            emissive={color}
            emissiveIntensity={0.2}
          />
        </mesh>
        {/* Right endplate */}
        <mesh castShadow position={[0.25, 0.01, 0]} rotation={[0, 0, -0.1]}>
          <boxGeometry args={[0.02, 0.08, 0.1]} />
          <meshStandardMaterial
            color={color}
            roughness={0.05}
            metalness={0.98}
            emissive={color}
            emissiveIntensity={0.2}
          />
        </mesh>
      </group>

      {/* Rear Wing with supports and endplates */}
      <group position={[0, 0.15, -0.48]}>
        {/* Main wing plane */}
        <mesh castShadow>
          <boxGeometry args={[0.5, 0.02, 0.1]} />
          <meshStandardMaterial
            color="#1a1a1a"
            roughness={0.2}
            metalness={0.9}
          />
        </mesh>
        {/* Supports */}
        <mesh position={[-0.15, -0.1, 0]}>
          <boxGeometry args={[0.02, 0.2, 0.05]} />
          <meshStandardMaterial
            color="#1a1a1a"
            roughness={0.2}
            metalness={0.9}
          />
        </mesh>
        <mesh position={[0.15, -0.1, 0]}>
          <boxGeometry args={[0.02, 0.2, 0.05]} />
          <meshStandardMaterial
            color="#1a1a1a"
            roughness={0.2}
            metalness={0.9}
          />
        </mesh>
        {/* Left endplate */}
        <mesh position={[-0.275, 0.03, 0]}>
          <boxGeometry args={[0.015, 0.14, 0.1]} />
          <meshStandardMaterial
            color={color}
            roughness={0.05}
            metalness={0.98}
            emissive={color}
            emissiveIntensity={0.15}
          />
        </mesh>
        {/* Right endplate */}
        <mesh position={[0.275, 0.03, 0]}>
          <boxGeometry args={[0.015, 0.14, 0.1]} />
          <meshStandardMaterial
            color={color}
            roughness={0.05}
            metalness={0.98}
            emissive={color}
            emissiveIntensity={0.15}
          />
        </mesh>
      </group>

      {/* Side Pods */}
      <mesh castShadow position={[-0.22, -0.03, 0.1]}>
        <boxGeometry args={[0.08, 0.1, 0.5]} />
        <meshStandardMaterial
          color={color}
          roughness={0.05}
          metalness={0.98}
          emissive={color}
          emissiveIntensity={0.15}
        />
      </mesh>
      <mesh castShadow position={[0.22, -0.03, 0.1]}>
        <boxGeometry args={[0.08, 0.1, 0.5]} />
        <meshStandardMaterial
          color={color}
          roughness={0.05}
          metalness={0.98}
          emissive={color}
          emissiveIntensity={0.15}
        />
      </mesh>

      {/* Diffuser */}
      <mesh position={[0, -0.08, -0.42]} rotation={[0.3, 0, 0]} castShadow>
        <boxGeometry args={[0.35, 0.02, 0.18]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.2} metalness={0.9} />
      </mesh>

      {/* Exhaust pipes */}
      <mesh position={[-0.08, 0, -0.48]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.08, 12]} />
        <meshStandardMaterial
          color="#1a1a1a"
          roughness={0.3}
          metalness={0.9}
          emissive="#ff6600"
          emissiveIntensity={0.5}
        />
      </mesh>
      <mesh position={[0.08, 0, -0.48]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.08, 12]} />
        <meshStandardMaterial
          color="#1a1a1a"
          roughness={0.3}
          metalness={0.9}
          emissive="#ff6600"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Headlights */}
      <pointLight
        position={[0, 0, 0.5]}
        color="#ffffff"
        intensity={1.8}
        distance={2.5}
      />
      <mesh position={[-0.1, -0.02, 0.48]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={1.2}
        />
      </mesh>
      <mesh position={[0.1, -0.02, 0.48]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={1.2}
        />
      </mesh>

      {/* Rear lights */}
      <mesh position={[-0.12, 0.02, -0.48]}>
        <sphereGeometry args={[0.015, 8, 8]} />
        <meshStandardMaterial
          color="#ff3333"
          emissive="#ff3333"
          emissiveIntensity={1.0}
        />
      </mesh>
      <mesh position={[0.12, 0.02, -0.48]}>
        <sphereGeometry args={[0.015, 8, 8]} />
        <meshStandardMaterial
          color="#ff3333"
          emissive="#ff3333"
          emissiveIntensity={1.0}
        />
      </mesh>

      {/* Cockpit */}
      <group position={[0, 0.08, 0.05]}>
        <mesh castShadow>
          <boxGeometry args={[0.28, 0.15, 0.4]} />
          <meshStandardMaterial
            color="#1e3a8a"
            roughness={0.3}
            metalness={0.7}
          />
        </mesh>
      </group>

      {/* Helmet */}
      <mesh position={[0, 0.22, 0.05]} castShadow>
        <sphereGeometry args={[0.06, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.1} metalness={0.9} />
      </mesh>

      {/* Simple Wheels */}
      {[
        [-0.22, -0.1, 0.32],
        [0.22, -0.1, 0.32],
        [-0.22, -0.1, -0.32],
        [0.22, -0.1, -0.32],
      ].map((pos, idx) => (
        <group key={idx} position={pos as [number, number, number]}>
          {/* Tire */}
          <mesh
            ref={(el) => {
              wheelRefs.current[idx] = el;
            }}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.13, 0.13, 0.1, 16]} />
            <meshStandardMaterial
              color="#1a1a1a"
              roughness={0.95}
              metalness={0.05}
            />
          </mesh>

          {/* Rim */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.09, 0.11, 16]} />
            <meshStandardMaterial
              color="#c0c0c0"
              roughness={0.2}
              metalness={0.9}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ============================================================================
// SECTOR MARKER COMPONENT
// ============================================================================

function SectorMarker({ sector, onClick, number, current }: SectorMarkerProps) {
  const Icon = sector.icon;
  const position = useMemo(() => {
    const pos = new InfinityCurve(TRACK_CONFIG.SCALE).getPoint(sector.position);
    // Keep the road clear and separate the sectors on either side of the bridge.
    pos.z += Math.sign(pos.z) * 2.35;
    return pos;
  }, [sector.position]);
  return (
    <group position={position}>
      <Html center zIndexRange={[20, 1]}>
        <button
          aria-current={current ? "step" : undefined}
          aria-label={sector.name}
          title={sector.name}
          className="sector-marker-3d"
          style={{ borderColor: sector.color }}
          onClick={onClick}
        >
          <Icon className="size-6" />
          <span>0{number}</span>
        </button>
      </Html>
    </group>
  );
}

// ============================================================================
// 3D SCENE COMPONENT
// ============================================================================

interface Scene3DProps {
  drive: Drive;
  onSectorClick: (sector: Sector) => void;
  sectors: Sector[];
  lowPower: boolean;
  paint: string;
}

function Scene3D({
  drive,
  onSectorClick,
  sectors,
  lowPower,
  paint,
}: Scene3DProps) {
  // Drei Html creates its own DOM root. Mount it only after Fiber connects its
  // events, so the initial target cannot change and race the old root's cleanup.
  const eventsConnected = useThree((state) => Boolean(state.events.connected));
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={LIGHTING_CONFIG.AMBIENT_INTENSITY} />
      <directionalLight
        position={LIGHTING_CONFIG.DIRECTIONAL_POSITION}
        intensity={LIGHTING_CONFIG.DIRECTIONAL_INTENSITY}
        castShadow={!lowPower}
        shadow-mapSize-width={lowPower ? 512 : 1024}
        shadow-mapSize-height={lowPower ? 512 : 1024}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />

      {/* Track */}
      <InfinityTrack />

      <RacingCar drive={drive} color={paint} />
      {eventsConnected &&
        sectors.map((sector, index) => (
          <SectorMarker
            key={sector.id}
            sector={sector}
            onClick={() => onSectorClick(sector)}
            number={index + 1}
            current={index === drive.sector}
          />
        ))}

      {/* Camera Controls */}
      <OrbitControls
        target={[0, 1.25, 0]}
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={CAMERA_CONFIG.MIN_DISTANCE}
        maxDistance={CAMERA_CONFIG.MAX_DISTANCE}
        maxPolarAngle={CAMERA_CONFIG.MAX_POLAR_ANGLE}
      />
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
        fov: CAMERA_CONFIG.FOV,
      }}
      dpr={lowPower ? 1 : [1, 1.5]}
      shadows={!lowPower}
      frameloop={!active ? "never" : drive.moving ? "always" : "demand"}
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
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.3;
      }}
    >
      <WebGLContextObserver onContextLost={onFailure} />
      <color attach="background" args={["#0a0a1a"]} />
      <Scene3D {...scene} />
    </Canvas>
  );
}
