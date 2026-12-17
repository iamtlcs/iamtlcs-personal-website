import { useRef, useMemo, useEffect } from "react";
import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { CanvasTexture, SRGBColorSpace, type Group } from "three";
import type { Drive } from "@/hooks/useDrive";
import type { Sector } from "@/lib/sectors";
import {
  Box,
  Blocks,
  Drum,
  Dot,
  ink,
  white,
  accent,
  digital,
  paper,
  type Block,
} from "./Model";

const paint = [
  "#208db8",
  "#337fcc",
  "#8850db",
  "#ce593b",
  "#33836c",
  "#e98032",
];
function Keycap({ index, color }: { index: number; color: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 192;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 256, 192);
    ctx.font = "bold 96px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.fillText(["Py", "JS", "TS", "Go", "$_", ">_"][index], 128, 100);
    const label = new CanvasTexture(canvas);
    label.colorSpace = SRGBColorSpace;
    return label;
  }, [color, index]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group rotation-x={-0.2}>
      <Box size={[0.95, 0.73, 0.43]} color={ink} />
      <Box p={[0, 0, 0.186]} size={[0.83, 0.62, 0.29]} color={color} />
      <mesh position-z={0.335}>
        <planeGeometry args={[0.8, 0.6]} />
        <meshBasicMaterial map={texture} />
      </mesh>
    </group>
  );
}
function Part({
  name,
  id,
  index,
}: {
  name: string;
  id: string;
  index: number;
}) {
  const color = paint[index % paint.length];
  if (name === "Kubernetes")
    return (
      <group>
        <mesh>
          <torusGeometry args={[0.34, 0.045, 8, 28]} />
          <meshStandardMaterial color={color} />
        </mesh>
        {Array.from({ length: 7 }, (_, i) => (
          <group key={i} rotation-z={(i * Math.PI * 2) / 7}>
            <Box p={[0, 0.223, 0]} size={[0.049, 0.43, 0.052]} color={color} />
          </group>
        ))}
        <Dot r={0.11} color={ink} />
      </group>
    );
  if (name === "Docker")
    return (
      <group>
        {[0, 1, 2].map((i) => (
          <group
            key={i}
            position={[
              i === 2 ? 0 : i === 1 ? 0.27 : -0.27,
              i === 2 ? 0.15 : -0.15,
              0,
            ]}
          >
            <Box size={[0.5, 0.265, 0.46]} color={color} />
            {[-1, 0, 1].map((j) => (
              <Box
                key={j}
                p={[j * 0.12, 0, 0.235]}
                size={[0.032, 0.206, 0.02]}
              />
            ))}
          </group>
        ))}
      </group>
    );
  if (name === "GitHub Actions")
    return (
      <group>
        <Box p={[0, -0.12, 0]} size={[1.04, 0.22, 0.49]} color={ink} />
        {[-2, -1, 0, 1, 2].map((i) => (
          <group
            key={i}
            position={[i * 0.195, -0.12, 0]}
            rotation-x={Math.PI / 2}
          >
            <Drum r={0.086} h={0.54} />
          </group>
        ))}
        <Box size={[0.34, 0.3, 0.32]} p={[0.16, 0.15, 0]} color={color} />
      </group>
    );
  if (name === "Argo CD")
    return (
      <group>
        <Drum p={[0, -0.32, 0]} r={0.35} h={0.16} color={ink} />
        <group rotation-z={-0.49}>
          <Box size={[0.17, 0.69, 0.22]} color={color} />
        </group>
        <Dot p={[0.17, 0.27, 0]} r={0.155} color={ink} />
        <Box p={[-0.11, 0.24, 0]} size={[0.54, 0.12, 0.17]} color={color} />
        <Box p={[-0.37, 0.11, 0]} size={[0.11, 0.25, 0.16]} color={ink} />
      </group>
    );
  if (id === "devops")
    return (
      <group rotation-y={0.5}>
        {[0, 1, 2, 3].map((i) => (
          <Box
            key={i}
            p={[
              ((i % 2) - 0.5) * 0.39,
              (Math.floor(i / 2) - 0.5) * 0.39,
              i === 3 ? 0.34 : 0,
            ]}
            size={[0.36, 0.36, 0.36]}
            color={i === 2 ? ink : color}
          />
        ))}
      </group>
    );
  if (id === "cloud")
    return (
      <group>
        <Box size={[1.08, 0.23, 0.48]} p={[0, -0.29, 0]} color={color} />
        {[-1, 0, 1].map((i) => (
          <Dot
            key={i}
            p={[i * 0.285, 0.02 + (i === 0 ? 0.12 : 0), 0]}
            r={i === 0 ? 0.301 : 0.219}
            color={white}
          />
        ))}
        <Box
          p={[0.29, -0.29, 0.246]}
          size={[0.21, 0.044, 0.024]}
          color={white}
          lit
        />
      </group>
    );
  if (id === "ai" && index < 5)
    return (
      <group rotation-y={0.3}>
        <Box size={[0.77, 0.77, 0.21]} color={ink} />
        <Box p={[0, 0, 0.117]} size={[0.55, 0.55, 0.04]} color={color} />
        <mesh position-z={0.2}>
          <octahedronGeometry args={[0.221, index % 2]} />
          <meshBasicMaterial wireframe color={white} />
        </mesh>
        {[-1, 1].flatMap((side) =>
          [-1, 0, 1].flatMap((i) => [
            <Box
              key={"x" + side + "-" + i}
              p={[side * 0.44, i * 0.216, 0]}
              size={[0.128, 0.059, 0.069]}
              color={white}
            />,
            <Box
              key={"y" + side + "-" + i}
              p={[i * 0.216, side * 0.44, 0]}
              size={[0.059, 0.128, 0.069]}
              color={white}
            />,
          ]),
        )}
      </group>
    );
  if (id === "ai" && index < 8)
    return (
      <group rotation-y={0.62} rotation-x={0.22}>
        {[-1, 0, 1].map((i) => (
          <Box
            key={i}
            p={[0, i * 0.245, 0]}
            size={[0.77, 0.18, 0.77]}
            color={i === 0 ? white : color}
          />
        ))}
      </group>
    );
  if (id === "database")
    return (
      <group>
        {[-1, 0, 1].map((i) => (
          <Drum
            key={i}
            r={0.375}
            p={[0, i * 0.261, 0]}
            h={0.218}
            color={i === 0 ? ink : color}
          />
        ))}
      </group>
    );
  if (id === "security")
    return (
      <group>
        <mesh position-y={0.123}>
          <torusGeometry args={[0.235, 0.06, 8, 24]} />
          <meshStandardMaterial color={ink} />
        </mesh>
        <Box size={[0.73, 0.48, 0.38]} p={[0, -0.132, 0]} color={color} />
        <Dot p={[0, -0.1, 0.19]} color={white} r={0.073} />
      </group>
    );
  if (id === "programming") return <Keycap index={index} color={color} />;
  const items: Block[] = [
    [0, 0.057, 0, 1, 0.662, 0.13, ink],
    [0, -0.293, 0, 0.08, 0.2, 0.08, ink],
    [0, -0.4, 0, 0.54, 0.06, 0.2, ink],
  ];
  if (id === "web") {
    items.push([0, 0.29, 0.074, 0.94, 0.083, 0.022, color]);
    for (let i = 0; i < 3; i++)
      items.push([-0.38 + i * 0.09, 0.29, 0.093, 0.043, 0.04, 0.022, white]);
    items.push([-0.24, 0.018, 0.085, 0.32, 0.303, 0.04, color]);
    for (let i = 0; i < 3; i++)
      items.push([
        0.189,
        0.12 - i * 0.111,
        0.092,
        0.387 - i * 0.063,
        0.04,
        0.018,
        white,
      ]);
    return <Blocks items={items} />;
  }
  for (let j = 0; j < 6; j++) {
    const h = 0.09 + ((index * 7 + j * 3) % 5) * 0.095;
    items.push([
      j * 0.135 - 0.336,
      h / 2 - 0.194,
      0.073,
      0.088,
      h,
      0.02,
      j % 2 ? color : white,
    ]);
  }
  return <Blocks items={items} />;
}
function Exhibit({ s, i, d }: { s: Sector; i: number; d: Drive }) {
  const n = s.skills.length,
    cols = Math.min(4, Math.ceil(n / Math.ceil(n / 4))),
    row = Math.floor(i / cols),
    width = Math.min(cols, n - row * cols);
  const active = i === d.tool,
    name = s.skills[i].name;
  const ref = useRef<Group>(null);
  const connected = useThree((state) => !!state.events.connected);
  useFrame(({ clock }) => {
    ref.current!.rotation.y =
      active && !d.reduced ? 0.35 * Math.sin(clock.elapsedTime * 1.45) : 0;
  });
  return (
    <group
      position={[
        ((i % cols) - (width - 1) * 0.5) * 1.99,
        1.21 + (Math.ceil(n / cols) - row - 1) * 1.64,
        -0.5,
      ]}
      onClick={(e) => {
        e.stopPropagation();
        d.setTool(i);
      }}
    >
      <Box
        p={[0, -0.57, 0]}
        size={[1.82, 0.16, 1.1]}
        color={active ? accent : ink}
        lit={active}
      />
      <group
        ref={ref}
        scale={active ? 1.18 : 0.93}
        position-y={active ? 0.1 : 0}
      >
        <Part name={name} id={s.id} index={i} />
      </group>
      {connected && (
        <Html center position={[0, -0.56, 0.62]} zIndexRange={[15, 1]}>
          <button
            className="tool-pin"
            tabIndex={-1}
            aria-pressed={active}
            title={name}
            aria-label={name}
            onClick={() => d.setTool(i)}
          >
            {String(i + 1).padStart(2, "0")}
          </button>
        </Html>
      )}
    </group>
  );
}
export function Garage({ sector, d }: { sector: Sector; d: Drive }) {
  const wall = paper ? "#b5b295" : digital ? "#123d77" : "#495462";
  return (
    <>
      <Box
        size={[50, 0.25, 45]}
        p={[0, -0.125, 0]}
        color={paper ? "#e1c9a1" : ink}
      />
      <Box size={[48, 18, 0.22]} p={[0, 7, -1.52]} color={wall} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box size={[0.18, 7, 0.2]} p={[s * 4.32, 3, -1.26]} color={accent} />
          <Box
            size={[0.084, 0.014, 18]}
            p={[s * 1.38, 0.008, 7.8]}
            color={white}
          />
        </group>
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Box
          key={i}
          size={[33, 0.035, 0.04]}
          p={[0, 0.34 + i * 1.63, -1.36]}
          color={ink}
        />
      ))}
      <Box size={[8.56, 0.108, 0.5]} p={[0, 5.39, -1]} color={white} lit />
      {sector.skills.map((s, i) => (
        <Exhibit key={s.name} s={sector} d={d} i={i} />
      ))}
    </>
  );
}
