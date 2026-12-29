import { useState } from "react";
import {
  ArrowRight,
  KeyRound,
  Laptop,
  LockKeyhole,
  Monitor,
  PauseCircle,
  ShieldCheck,
  SquareTerminal,
  type LucideIcon,
} from "lucide-react";
import { useLanguage, type Translations } from "@/contexts/LanguageContext";

const views = ["wireguard", "ssh", "moonlight", "codex"] as const;
type View = (typeof views)[number];
type Lab = Translations["projects"]["items"]["remoteDev"];

function Station({
  x,
  y,
  icon: Icon,
  label,
  accent = false,
}: {
  x: number;
  y: number;
  icon: LucideIcon;
  label: string;
  accent?: boolean;
}) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      color={accent ? "#98ffcc" : "inherit"}
    >
      <Icon
        className="node-symbol"
        x={-20}
        y={-20}
        size={40}
        strokeWidth={1.45}
      />
      <text y={43}>{label}</text>
    </g>
  );
}

function Route({ d, secondary = false }: { d: string; secondary?: boolean }) {
  return (
    <g fill="none" strokeWidth={2} stroke={secondary ? "#c4d7ff" : "#98ffcc"}>
      <path
        d={d}
        markerEnd="url(#lab-arrow)"
        strokeDasharray={secondary ? "5 5" : undefined}
      />
      {!secondary && (
        <path
          className="packet"
          d={d}
          pathLength={1}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray=".05 1"
        />
      )}
    </g>
  );
}

function Diagram({ view, lab }: { view: View; lab: Lab }) {
  switch (view) {
    case "wireguard":
      return (
        <>
          <Route d="M84 88H131" />
          <Route d="M189 88H244V37H294" />
          <Route d="M55 60V23H130" secondary />
          <Route d="M322 89V117" />
          <Station x={55} y={88} icon={Laptop} label="Arch Linux" />
          <Station x={160} y={88} icon={ShieldCheck} label="WireGuard" accent />
          <text x={183} y={29}>
            {lab.internet}
          </text>
          <Station x={322} y={37} icon={Monitor} label="Windows" />
          <Station x={322} y={145} icon={SquareTerminal} label="WSL 2" accent />
        </>
      );
    case "ssh":
      return (
        <>
          <Route d="M84 119H159" />
          <Route d="M217 119H292" />
          <Route d="M56 50V92" secondary />
          <Station x={56} y={24} icon={KeyRound} label="" accent />
          <text x={86} y={30} textAnchor="start">
            {lab.ssh.agent}
          </text>
          <text x={122} y={103}>
            SSH
          </text>
          <text x={255} y={103}>
            SSH
          </text>
          <Station x={56} y={119} icon={Laptop} label="Arch Linux" />
          <Station x={188} y={119} icon={Monitor} label="Windows" />
          <Station
            x={322}
            y={119}
            icon={SquareTerminal}
            label="Ubuntu"
            accent
          />
        </>
      );
    case "moonlight":
      return (
        <>
          <Route d="M56 72V27H322V72" secondary />
          <text x={189} y={18}>
            SSH · PIN
          </text>
          <Route d="M292 87H86" />
          <text x={189} y={74}>
            {lab.moonlight.media}
          </text>
          <Route d="M86 118H292" />
          <text x={189} y={143}>
            {lab.moonlight.input}
          </text>
          <Station x={56} y={103} icon={Laptop} label="Moonlight" />
          <Station x={322} y={103} icon={Monitor} label="Sunshine" accent />
          <text x={189} y={185}>
            WireGuard
          </text>
        </>
      );
    case "codex":
      return (
        <>
          <Route d="M84 47H160" />
          <Route d="M218 47H292" />
          <Route d="M189 98V121" secondary />
          <Station x={56} y={47} icon={Monitor} label="VS Code" />
          <Station
            x={189}
            y={47}
            icon={LockKeyhole}
            label={lab.codex.lock}
            accent
          />
          <Station x={322} y={47} icon={Laptop} label="Code - OSS" />
          <Station x={189} y={146} icon={PauseCircle} label={lab.codex.busy} />
        </>
      );
  }
}

export default function RemoteLab({ number }: { number: number }) {
  const { t } = useLanguage();
  const lab = t.projects.items.remoteDev;
  const [view, setView] = useState<View>("wireguard");
  return (
    <article className="remote-lab" id="lab">
      <div>
        <h3 id="lab-title">
          <span className="project-no" aria-hidden>
            {String(number).padStart(2, "0")}
          </span>
          {lab.title}
        </h3>
        <p>{lab.description}</p>
        <div className="lab-views" role="group" aria-labelledby="lab-title">
          {views.map((key) => (
            <button
              type="button"
              key={key}
              aria-pressed={view === key}
              aria-controls="lab-sheet"
              onClick={() => setView(key)}
            >
              {lab[key].title}
              <ArrowRight size={18} aria-hidden />
            </button>
          ))}
        </div>
      </div>
      <figure id="lab-sheet" className="sheet">
        <svg
          key={view}
          viewBox="0 0 378 196"
          aria-hidden="true"
          fill="currentColor"
          textAnchor="middle"
        >
          <defs>
            <marker
              id="lab-arrow"
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0 0L5 3L0 6" stroke="currentColor" fill="none" />
            </marker>
          </defs>
          <Diagram view={view} lab={lab} />
        </svg>
        <figcaption aria-live="polite" aria-atomic="true">
          {lab[view].note}
        </figcaption>
      </figure>
    </article>
  );
}
