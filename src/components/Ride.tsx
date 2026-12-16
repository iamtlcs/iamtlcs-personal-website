import { Kurimanju } from "./Kurimanju";

function Wheel({ x, r }: { x: number; r: number }) {
  return (
    <g transform={`translate(${x} ${76 - r})`}>
      <circle r={r} fill="#191b20" stroke="#75777e" strokeWidth="1.25" />
      <circle r={r - 3} stroke="#ff553d" strokeWidth="1.8" fill="none" />
      <circle r="4" fill="#c3c7cd" />
      <path className="hub" d="M-5 0H5M0-5V5" stroke="#555865" />
    </g>
  );
}
export default function Ride() {
  return (
    <svg
      viewBox="0 0 142 78"
      stroke="#191b20"
      strokeWidth="1.9"
      strokeLinejoin="round"
    >
      <g
        className="streaks"
        stroke="var(--spot)"
        strokeLinecap="round"
        fill="none"
        strokeWidth="2.4"
      >
        <path d="M-92 40H-7m-40 11h31m-111 12h128" />
      </g>
      <g className="chassis">
        <path d="M5 35h17l5 19H14Z" fill="#ed3825" />
        <path d="M3 33h22v5H3z" fill="#f8f5e9" />
        <g transform="translate(41 5)">
          <Kurimanju seated />
        </g>
        <path
          d="M22 53 33 28h14l7 16h20l10-9h6l-2 11 43 13 5 8H34Z"
          fill="#e32f1b"
        />
        <path d="M34 42h12l11 15h30l-9 9H41Z" fill="#f8f5e9" />
        <path d="M37 65h97v5H37Z" fill="#24252a" />
        <path d="M120 59h18l-3 11h-21Z" fill="#ed3825" />
        <path d="m68 49 7 .3-4 6h-7Z" fill="#fff" stroke="none" />
        <Wheel x={27} r={16} />
        <Wheel x={104} r={14} />
      </g>
    </svg>
  );
}
