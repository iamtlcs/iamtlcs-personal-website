import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { featured, source } from "@/lib/projects";

function NodeBox({
  x,
  y,
  label,
  highlight = false,
  database = false,
}: {
  x: number;
  y: number;
  label: string;
  highlight?: boolean;
  database?: boolean;
}) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      color={highlight ? "#98ffcc" : "#f3f7ff"}
    >
      <g
        className="node-symbol"
        style={{ animationDelay: x * 0.75 + "ms" }}
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
        fill="var(--blueprint)"
      >
        {database ? (
          <>
            <path d="M-29-15V17a29 12 0 0 0 58 0V-15Z" />
            <ellipse cy="-15" rx="29" ry="12" />
            <path
              d="M-29-2a29 12 0 0 0 58 0M-29 8a29 12 0 0 0 58 0"
              fill="none"
            />
          </>
        ) : (
          <>
            <path d="M-34-6 0-23 34-6V16L0 33-34 16Z" />
            <path
              fill="currentColor"
              fillOpacity=".15"
              d="M-34-6 0 11 34-6 0-23Z"
            />
            <path fill="none" d="M-34-6 0 11 34-6M0 11V33M-27 6l12 6" />
          </>
        )}
      </g>
      <text y="54" fill="currentColor" textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

function Diagram({ project }: { project: (typeof featured)[number]["id"] }) {
  const url = project === "urlShortener";
  return (
    <svg viewBox="0 0 450 188" aria-hidden="true" fill="currentColor">
      <path
        className="packet"
        d={project === "ecsBlueGreen" ? "M44 81H248V127H314" : "M99 79H348"}
        fill="none"
        stroke="#98ffcc"
        strokeWidth="6"
        strokeLinecap="round"
        pathLength="1"
        strokeDasharray=".037 1"
      />
      {project === "ecsBlueGreen" ? (
        <>
          <text x="42" y="67">
            HTTP
          </text>
          <g fill="none" strokeWidth="1.8">
            <path stroke="currentColor" d="M44 81H144m-7-5 7 5-7 5" />
            <path
              stroke="#c4d7ff"
              strokeDasharray="5 5"
              d="M215 81H248V35H314"
            />
            <path stroke="#c4d7ff" d="M307 30l7 5-7 5" />
            <path stroke="#98ffcc" d="M215 81H248V127H314m-7-5 7 5-7 5" />
          </g>
          <NodeBox x={180} y={81} label="ALB" />
          <NodeBox x={350} y={30} label="ECS blue" />
          <NodeBox x={350} y={126} label="ECS green" highlight />
        </>
      ) : (
        <>
          <path
            d="M99 79H187m-7-5 7 5-7 5M260 79H348m-7-5 7 5-7 5"
            stroke="#98ffcc"
            strokeWidth="1.8"
            fill="none"
          />
          <NodeBox x={64} y={76} label={url ? "API Gateway" : "Input"} />
          <NodeBox x={224} y={76} label={url ? "Lambda" : "Shell (C)"} />
          <NodeBox
            x={385}
            y={76}
            label={url ? "DynamoDB" : "Process"}
            database={url}
            highlight
          />
        </>
      )}
    </svg>
  );
}

export default function ProjectAtlas({ offset }: { offset: number }) {
  const {
    t: { portfolio: p },
  } = useLanguage();
  const [index, setIndex] = useState(0);
  const active = featured[index];
  return (
    <section id="systems" className="atlas" aria-label={p.selected}>
      <div className="catalogue">
        <h2 className="eyebrow">{p.selected}</h2>
        {featured.map((item, i) => (
          <button
            key={item.id}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
          >
            <span>
              <span className="project-no" aria-hidden>
                {String(offset + i + 1).padStart(2, "0")}
              </span>
              {p[item.short]}
              <small>{item.stack}</small>
            </span>
            <span aria-hidden>{index === i ? "→" : ""}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <figure key={active.id} className="sheet">
          <div className="eyebrow">
            Fig. {String(offset + index + 1).padStart(2, "0")}
            <span>{p[active.topic]}</span>
          </div>
          <Diagram project={active.id} />
          <figcaption>{p[active.note]}</figcaption>
        </figure>
        <div className="sheet-links">
          <span>{p.scheme}</span>
          <a
            className="text-link"
            href={source(active.repo)}
            target="_blank"
            rel="noreferrer"
          >
            {p.code} ↗
          </a>
        </div>
      </div>
    </section>
  );
}
