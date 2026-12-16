import { useCallback, useEffect, useRef, useState } from "react";
import { advance, sectorAt, startCar, topSpeed, type Input } from "@/lib/drive";

const bindings: Record<string, Input> = {
  ArrowUp: "throttle",
  ArrowDown: "brake",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyW: "throttle",
  KeyS: "brake",
  KeyA: "left",
  KeyD: "right",
};

export function useDrive(
  sectors: readonly { position: number }[],
  active: boolean,
  reduced: boolean,
) {
  const car = useRef(startCar());
  const [automatic, setAutomatic] = useState(!reduced);
  const [paused, setPaused] = useState(reduced);
  const [sector, setSector] = useState(0);
  const [lap, setLap] = useState(1);
  const [pressed, setPressed] = useState<Set<Input>>(new Set());
  const keys = useRef(new Map<string, Input>());
  const meter = useRef<HTMLDivElement>(null);
  const [resetCount, resetScene] = useState(0);
  const clear = useCallback(() => {
    keys.current.clear();
    setPressed(new Set());
  }, []);
  const release = useCallback((source: string) => {
    if (keys.current.delete(source)) setPressed(new Set(keys.current.values()));
  }, []);
  const press = useCallback(
    (source: string, input: Input) => {
      if (!active || keys.current.has(source)) return;
      keys.current.set(source, input);
      setPressed(new Set(keys.current.values()));
      setAutomatic(false);
      setPaused(false);
    },
    [active],
  );
  function mode(auto: boolean) {
    clear();
    setAutomatic(auto);
    setPaused(false);
  }
  function pause() {
    clear();
    setPaused((p) => !p);
  }
  function reset() {
    clear();
    car.current = startCar();
    setLap(1);
    setSector(0);
    setAutomatic(false);
    setPaused(true);
    resetScene((n) => n + 1);
  }
  useEffect(() => {
    if (reduced) {
      clear();
      setPaused(true);
      setAutomatic(false);
    }
  }, [reduced, clear]);
  useEffect(() => {
    if (!active) {
      clear();
      return;
    }
    function down(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.isComposing ||
        document.querySelector("[cmdk-root]")
      )
        return;
      if (
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable ||
          e.target.closest('input,select,textarea,[role="dialog"]'))
      )
        return;
      const command = bindings[e.code];
      if (!command) return;
      e.preventDefault();
      if (!e.repeat) press(e.code, command);
    }
    function up(e: KeyboardEvent) {
      release(e.code);
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [active, press, release, clear]);
  const [idle, setIdle] = useState(false);
  const moving =
    active && !paused && (!idle || automatic || pressed.has("throttle"));
  useEffect(() => {
    if (!moving) return;
    let frame = 0,
      previous = performance.now();
    let lastSector = sectorAt(car.current.progress, sectors),
      lastLap = car.current.lap;
    setIdle(false);
    const tick = (now: number) => {
      const c = car.current;
      advance(c, pressed, automatic, Math.max(0, now - previous) / 1000);
      previous = now;
      const current = sectorAt(c.progress, sectors);
      if (current !== lastSector) {
        setSector(current);
        lastSector = current;
      }
      if (lastLap !== c.lap) {
        setLap(c.lap);
        lastLap = c.lap;
      }
      if (meter.current)
        meter.current.style.transform = "scaleX(" + c.speed / topSpeed + ")";
      if (!automatic && c.speed === 0 && !pressed.has("throttle")) {
        setIdle(true);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [moving, automatic, pressed, sectors]);
  useEffect(() => {
    if (meter.current) meter.current.style.transform = "scaleX(0)";
  }, [resetCount]);
  return {
    car,
    meter,
    automatic,
    paused,
    sector,
    lap,
    moving,
    mode,
    press,
    release,
    pause,
    reset,
    resetCount,
    pressed,
  };
}
export type Drive = ReturnType<typeof useDrive>;
