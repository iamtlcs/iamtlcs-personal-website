import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import {
  advance,
  sectorAt,
  startCar,
  boostSpeed,
  cameras,
  type CameraMode,
  type Input,
} from "@/lib/drive";
import { useTrackAudio } from "./useTrackAudio";

const bindings: Record<string, Input> = {
  ArrowUp: "throttle",
  ArrowDown: "brake",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyW: "throttle",
  KeyS: "brake",
  KeyA: "left",
  KeyD: "right",
  ShiftLeft: "boost",
  ShiftRight: "boost",
  Space: "handbrake",
};

export function useDrive(
  sectors: readonly { position: number }[],
  active: boolean,
  reduced: boolean,
  view3D: boolean,
) {
  const car = useRef(startCar());
  const [automatic, setAutomatic] = useState(!reduced),
    [paused, setPaused] = useState(reduced);
  const [sector, setSector] = useState(0),
    [lap, setLap] = useState(1);
  const [pit, setPit] = useState<number | null>(null),
    [tool, setTool] = useState(0);
  const [camera, setCamera] = useState<CameraMode>("orbit");
  const [pressed, setPressed] = useState<Set<Input>>(new Set());
  const keys = useRef(new Map<string, Input>());
  const stage = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLDivElement>(null),
    gauge = useRef<HTMLSpanElement>(null),
    battery = useRef<HTMLSpanElement>(null);
  const [resetCount, resetScene] = useState(0),
    [idle, setIdle] = useState(false);
  const [reaction, react] = useState(0);
  const moving =
    active &&
    pit === null &&
    !paused &&
    (!idle || automatic || pressed.has("throttle") || pressed.has("boost"));
  const audio = useTrackAudio(car, moving, sector, lap);
  const clear = useCallback(() => {
    keys.current.clear();
    setPressed(new Set());
  }, []);
  const release = useCallback((source: string) => {
    if (keys.current.delete(source)) setPressed(new Set(keys.current.values()));
  }, []);
  function driveNow() {
    if (automatic && view3D && !reduced && camera === "orbit")
      setCamera("chase");
    setAutomatic(false);
    setPaused(false);
  }
  function press(source: string, input: Input) {
    if (!active || pit !== null || keys.current.has(source)) return;
    keys.current.set(source, input);
    setPressed(new Set(keys.current.values()));
    driveNow();
  }
  function mode(auto: boolean) {
    clear();
    if (auto) {
      setAutomatic(true);
      setPaused(false);
    } else driveNow();
  }
  function pause() {
    clear();
    setPaused((p) => !p);
  }
  function cycle() {
    setCamera(cameras[(cameras.indexOf(camera) + 1) % cameras.length]);
  }
  function enter(index: number) {
    clear();
    setTool(0);
    setPit(index);
    // Park without advancing the lap. The garage animates the final roll-in.
    const c = car.current;
    c.speed = c.lateral = c.steer = c.acceleration = 0;
    c.braking = c.skid = c.boosted = c.locked = false;
    c.charge = 1;
    setIdle(true);
  }
  function leave() {
    clear();
    setPit(null);
  }
  function honk() {
    audio.honk();
    react((n) => n + 1);
  }
  function reset() {
    clear();
    car.current = startCar();
    setLap(1);
    setSector(0);
    setPit(null);
    setTool(0);
    setCamera("orbit");
    setAutomatic(false);
    setPaused(true);
    setIdle(false);
    react(0);
    resetScene((n) => n + 1);
  }
  useEffect(() => {
    if (reduced) {
      clear();
      setPaused(true);
      setAutomatic(false);
    }
  }, [reduced, clear]);
  const down = useEffectEvent((e: KeyboardEvent) => {
    if (
      e.defaultPrevented ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.isComposing ||
      document.querySelector("[cmdk-root],dialog[open]")
    )
      return;
    if (
      e.target instanceof HTMLElement &&
      (e.target.isContentEditable ||
        e.target.closest('input,select,textarea,[role="dialog"]') ||
        (e.code === "Space" && e.target.closest("button,a")))
    )
      return;
    if (e.code === "KeyP" || (e.code === "Escape" && pit !== null)) {
      e.preventDefault();
      if (!e.repeat) {
        if (pit !== null) leave();
        else enter(sector);
      }
      return;
    }
    if (e.code === "KeyR") {
      if (!e.repeat) reset();
      return;
    }
    if (pit !== null) return;
    if (e.code === "KeyC" && view3D) {
      if (!e.repeat) cycle();
      return;
    }
    if (e.code === "KeyH") {
      if (!e.repeat) honk();
      return;
    }
    const input = bindings[e.code];
    if (!input) return;
    if (input !== "boost") {
      e.preventDefault();
      // Move keyboard focus off the last clicked button so Space can brake.
      if (!e.repeat) stage.current?.focus({ preventScroll: true });
    }
    if (!e.repeat) press(e.code, input);
  });
  useEffect(() => {
    if (!active) {
      clear();
      return;
    }
    const onDown = (e: KeyboardEvent) => down(e);
    const onUp = (e: KeyboardEvent) => release(e.code);
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", clear);
    };
  }, [active, release, clear]);
  useEffect(() => {
    let frame = 0,
      previous = performance.now();
    const c = car.current;
    let lastSector = sectorAt(c.progress, sectors),
      lastLap = c.lap;
    const instruments = () => {
      if (meter.current)
        meter.current.style.transform = "scaleX(" + c.speed / boostSpeed + ")";
      if (battery.current)
        battery.current.style.transform = "scaleX(" + c.charge + ")";
      if (gauge.current)
        gauge.current.textContent = String(Math.round(c.speed * 10.8)).padStart(
          3,
          "0",
        );
    };
    instruments();
    if (!moving) return;
    setIdle(false);
    const tick = (now: number) => {
      advance(c, pressed, automatic, (now - previous) / 1000);
      previous = now;
      const current = sectorAt(c.progress, sectors);
      if (lastSector !== current) {
        setSector(current);
        lastSector = current;
      }
      if (lastLap !== c.lap) {
        setLap(c.lap);
        lastLap = c.lap;
      }
      instruments();
      if (
        !automatic &&
        c.speed === 0 &&
        c.charge === 1 &&
        ((!pressed.has("throttle") && !pressed.has("boost")) ||
          pressed.has("brake") ||
          pressed.has("handbrake"))
      ) {
        c.acceleration = 0;
        c.skid = false;
        setIdle(true);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [moving, automatic, pressed, sectors, resetCount, pit, view3D]);
  return {
    car,
    stage,
    meter,
    gauge,
    battery,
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
    pit,
    tool,
    setTool,
    enter,
    leave,
    camera,
    setCamera,
    cycle,
    reduced,
    view3D,
    honk,
    reaction,
    wave: () => react((n) => n + 1),
    radio: audio.radio,
    sound: audio.sound,
    toggleSound: audio.toggleSound,
  };
}
export type Drive = ReturnType<typeof useDrive>;
