import { useEffect, useRef } from "react";
import { trackPoint, type Car } from "@/lib/drive";
import type { Sector } from "@/lib/sectors";
import type { Drive } from "@/hooks/useDrive";

function project(t: number) {
  const { x, z } = trackPoint(t);
  return { x: 500 + x * 22, y: 209 + z * 22 };
}
function pose(car: Car) {
  const { x, y } = project(car.progress);
  const next = project(car.progress + 0.0001);
  const angle = Math.atan2(next.y - y, next.x - x);
  const offset = car.lane * 22;
  return (
    "translate(" +
    (x - Math.sin(angle) * offset) +
    " " +
    (y + Math.cos(angle) * offset) +
    ") rotate(" +
    ((angle + car.steer * 0.12) * 180) / Math.PI +
    ")"
  );
}
function path(start: number, end: number) {
  return Array.from({ length: 241 }, (_, i) => {
    const p = project(start + ((end - start) * i) / 240);
    return (i ? "L" : "M") + p.x.toFixed(2) + " " + p.y.toFixed(2);
  }).join("");
}
const road = path(0, 1),
  bridge = path(0.18, 0.32);
function Surface({ route }: { route: string }) {
  return (
    <g fill="none">
      <path d={route} stroke="var(--edge)" strokeWidth="54" />
      <path d={route} stroke="var(--track-bg)" strokeWidth="51" />
      <path d={route} stroke="var(--road)" strokeWidth="47" />
      <path
        d={route}
        stroke="var(--marking)"
        strokeWidth="2"
        strokeDasharray="12 9"
      />
    </g>
  );
}

// Chase and on-board cameras need a view of the next turn too.
export function RouteInset({ drive }: { drive: Drive }) {
  const dot = useRef<SVGCircleElement>(null);
  const { car, moving } = drive;
  useEffect(() => {
    let frame = 0;
    const draw = () => {
      const p = project(car.current.progress);
      dot.current?.setAttribute("cx", String(p.x));
      dot.current?.setAttribute("cy", String(p.y));
      if (moving) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [car, moving]);
  return (
    <svg viewBox="0 0 1000 418" className="route-inset" aria-hidden>
      <path d={road} fill="none" stroke="#171a1e" strokeWidth="52" />
      <path d={road} fill="none" stroke="#fff" strokeWidth="22" />
      <circle ref={dot} r="36" fill="#eb3623" stroke="#fff" strokeWidth="12" />
    </svg>
  );
}

export function TrackMap({
  drive,
  sectors,
  onSelect,
}: {
  drive: Drive;
  sectors: Sector[];
  onSelect: (s: Sector) => void;
}) {
  const carRef = useRef<SVGGElement>(null);
  const brakeRef = useRef<SVGRectElement>(null),
    jetRef = useRef<SVGPathElement>(null);
  const { moving, car, resetCount } = drive;
  // The two crossings are at ¼ and ¾ of a lap. Change layers at the
  // outer bends, so the deck itself hides only the part of the car beneath it.
  const lowerLoop = sectors[drive.sector].position >= 0.5;
  useEffect(() => {
    let id = 0;
    const draw = () => {
      carRef.current?.setAttribute("transform", pose(car.current));
      brakeRef.current?.setAttribute(
        "fill",
        car.current.braking ? "#ff2d18" : "#561721",
      );
      jetRef.current?.setAttribute("opacity", car.current.boosted ? "1" : "0");
      if (moving) id = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, [car, moving, resetCount]);
  return (
    <div className="track-map">
      <svg viewBox="0 0 1000 418" aria-hidden="true">
        <Surface route={road} />
        {!lowerLoop && <Surface route={bridge} />}
        <path
          stroke="var(--marking)"
          strokeWidth="8"
          strokeDasharray="8 8"
          d="M867 205h48M875 213h40"
        />
        <g ref={carRef} className="map-car">
          <g transform="scale(.73)">
            <path
              ref={jetRef}
              d="M-23 -4L-40 0 -23 4Z"
              fill="#25ccff"
              opacity="0"
            />
            <g fill="#101419" stroke="#fafaf7" strokeWidth="1.4">
              {[-16, 13].map((x) => (
                <g key={x}>
                  <rect x={x - 6} y="-15" width="12" height="9" rx="2" />
                  <rect x={x - 6} y="6" width="12" height="9" rx="2" />
                </g>
              ))}
            </g>
            <g
              fill="var(--paint)"
              stroke="white"
              strokeWidth="1.5"
              strokeLinejoin="round"
            >
              <path d="M-19-6 -8-10 5-10 10-5 23-3 23 3 10 5 5 10 -8 10 -19 6Z" />
              <path d="M-24-14h6v28h-6zM21-12h5v24h-5z" />
              <rect
                ref={brakeRef}
                x="-24"
                y="-5"
                width="5"
                height="10"
                stroke="none"
              />
              <ellipse rx="6" ry="5" fill="#15191b" />
            </g>
          </g>
        </g>
        {lowerLoop && <Surface route={bridge} />}
      </svg>
      {sectors.map((sector, i) => {
        const p = project(sector.position);
        return (
          <button
            key={sector.id}
            className="map-stop"
            aria-label={sector.name}
            title={sector.name}
            aria-current={drive.sector === i ? "step" : undefined}
            onClick={() => onSelect(sector)}
            style={{
              left: p.x / 10 + "%",
              top: (p.y + (p.y > 209 ? 44 : -44)) / 4.18 + "%",
            }}
          >
            0{i + 1}
          </button>
        );
      })}
    </div>
  );
}
