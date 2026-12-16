import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  ArrowUpRight,
  Headset,
  Camera,
  Volume2,
  VolumeX,
  Megaphone,
  Wrench,
  Zap,
  CirclePause,
  Hand,
} from "lucide-react";
import type { Drive } from "@/hooks/useDrive";
import type { Sector } from "@/lib/sectors";
import { useLanguage } from "@/contexts/LanguageContext";

const pedals = [
  ["left", ArrowLeft],
  ["right", ArrowRight],
  ["handbrake", CirclePause],
  ["boost", Zap],
  ["brake", ArrowDown],
  ["throttle", ArrowUp],
] as const;
export function TrackControls({
  drive: d,
  active,
  onExplore,
}: {
  drive: Drive;
  active: Sector;
  onExplore: () => void;
}) {
  const {
    t: { skills: s },
  } = useLanguage();
  const l = s.drive;
  const lapLabel = l.lap + " " + String(d.lap).padStart(2, "0");
  const radioLap = (
    {
      5: l.watching,
      10: l.lap10,
      20: l.lap20,
      42: l.lap42,
      100: l.lap100,
    } as Record<number, string>
  )[d.lap];
  const camera = d.camera === "orbit" ? l.overview : l[d.camera];
  return (
    <div className="driver-panel">
      <div className="current-stop">
        <button
          className="sector-link"
          onClick={onExplore}
          aria-label={l.details + " · " + active.name}
        >
          <span className="eyebrow">
            {l.sector} 0{d.sector + 1} / 08
          </span>
          <strong key={active.id}>
            {active.name} <ArrowUpRight size={18} aria-hidden />
          </strong>
        </button>
        <span className="lap-label">{lapLabel}</span>
      </div>
      <div className="speed-line" aria-hidden>
        <div ref={d.meter} />
      </div>
      <div className="instruments">
        <div className="telemetry">
          <span>
            <b ref={d.gauge}>000</b> km/h
          </span>
          <span className="charge" title={l.boost}>
            <Zap size={13} />
            <i>
              <span ref={d.battery} />
            </i>
          </span>
        </div>
        {d.view3D && (
          <button
            aria-label={l.camera + " · " + camera}
            title={l.camera + " (C)"}
            onClick={d.cycle}
          >
            <Camera size={17} />
            {camera}
          </button>
        )}
        <button onClick={d.honk} aria-label={l.horn} title={l.horn + " (H)"}>
          <Megaphone size={17} />
        </button>
        {d.view3D && (
          <button onClick={d.wave} aria-label={l.wave} title={l.wave}>
            <Hand size={17} />
          </button>
        )}
        <button
          onClick={d.toggleSound}
          aria-pressed={d.sound}
          aria-label={l.sound}
          title={l.sound}
        >
          {d.sound ? <Volume2 size={17} /> : <VolumeX size={17} />}
        </button>
        <button
          className="pit-button"
          title={l.pit + " (P)"}
          onClick={() => d.enter(d.sector)}
        >
          <Wrench size={17} />
          {l.pit}
        </button>
      </div>
      <div className="drive-controls">
        <div className="drive-mode" role="group" aria-label={l.mode}>
          <button aria-pressed={d.automatic} onClick={() => d.mode(true)}>
            {l.auto}
          </button>
          <button aria-pressed={!d.automatic} onClick={() => d.mode(false)}>
            {l.manual}
          </button>
          <button
            aria-label={d.paused ? l.resume : l.pause}
            title={d.paused ? l.resume : l.pause}
            onClick={d.pause}
          >
            {d.paused ? <Play size={17} /> : <Pause size={17} />}
          </button>
          <button aria-label={l.reset} title={l.reset} onClick={d.reset}>
            <RotateCcw size={17} />
          </button>
        </div>
        <div className="pedals" role="group" aria-label={l.controls}>
          {pedals.map(([input, Icon]) => (
            <button
              key={input}
              aria-label={l[input]}
              title={l[input]}
              aria-pressed={d.pressed.has(input)}
              data-input={input}
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                d.press("pointer" + e.pointerId, input);
              }}
              onPointerUp={(e) => d.release("pointer" + e.pointerId)}
              onLostPointerCapture={(e) => d.release("pointer" + e.pointerId)}
              onPointerCancel={(e) => d.release("pointer" + e.pointerId)}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  if (!e.repeat) d.press("button" + input, input);
                }
              }}
              onKeyUp={() => d.release("button" + input)}
              onBlur={() => d.release("button" + input)}
              onClick={(e) => {
                if (e.detail === 0) {
                  const id = "tap" + input;
                  d.press(id, input);
                  window.setTimeout(() => d.release(id), 200);
                }
              }}
            >
              <Icon size={19} aria-hidden />
              {(input === "throttle" || input === "brake") && (
                <span>{l[input]}</span>
              )}
            </button>
          ))}
        </div>
      </div>
      <p className="drive-tip">
        <span className={radioLap ? "invisible" : undefined}>
          <span className="drive-keys">{l.keys}</span>
          <span className="drive-touch">{l.touch}</span>
        </span>
        <span className="lap-radio" role="status">
          {radioLap && (
            <>
              <Headset size={18} aria-hidden />
              <span>
                <strong>{lapLabel}</strong> · {radioLap}
              </span>
            </>
          )}
        </span>
      </p>
    </div>
  );
}
