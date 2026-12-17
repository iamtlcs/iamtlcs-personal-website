import { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { radioMessage, type Car } from "@/lib/drive";

// The engine and chimes are synthesized locally. Only a user gesture opens audio.
export function useTrackAudio(
  car: React.RefObject<Car>,
  running: boolean,
  sector: number,
  lap: number,
) {
  const { language, t } = useLanguage();
  const radio = radioMessage(lap, t.skills.drive);
  const [sound, setSound] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  function context() {
    if (typeof AudioContext === "undefined") return null;
    const audio = (ctx.current ??= new AudioContext());
    if (audio.state === "suspended") void audio.resume();
    return audio;
  }
  function tone(
    audio: AudioContext,
    hz: number,
    start: number,
    length: number,
    level: number,
    type: OscillatorType = "sine",
  ) {
    const wave = audio.createOscillator(),
      volume = audio.createGain();
    wave.type = type;
    wave.frequency.value = hz;
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(level, start + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
    wave.connect(volume).connect(audio.destination);
    wave.start(start);
    wave.stop(start + length + 0.02);
  }
  function honk() {
    const audio = context();
    if (!audio) return;
    for (const hz of [392, 494])
      tone(audio, hz, audio.currentTime, 0.4, 0.08, "triangle");
  }
  function toggleSound() {
    if (sound || context()) setSound(!sound);
  }
  useEffect(
    () => () => {
      void ctx.current?.close();
      ctx.current = null;
    },
    [],
  );
  useEffect(() => {
    const a = ctx.current;
    if (!sound || !a || !running) return;
    const osc = a.createOscillator(),
      envelope = a.createGain();
    osc.type = "sawtooth";
    envelope.gain.value = 0;
    const filter = a.createBiquadFilter();
    filter.frequency.value = 480;
    osc.connect(filter).connect(envelope).connect(a.destination);
    osc.start();
    function update() {
      if (!a) return;
      const c = car.current;
      osc.frequency.setTargetAtTime(48 + c.speed * 17, a.currentTime, 0.08);
      envelope.gain.setTargetAtTime(0.034, a.currentTime, 0.05);
    }
    update();
    const timer = window.setInterval(update, 80);
    return () => {
      clearInterval(timer);
      envelope.gain.setTargetAtTime(0, a.currentTime, 0.018);
      osc.stop(a.currentTime + 0.12);
    };
  }, [car, running, sound]);
  useEffect(() => {
    const a = ctx.current;
    if (!a || !sound || !running || sector !== 0) return;
    const t = a.currentTime;
    tone(a, 940, t, 0.12, 0.04);
    tone(a, 660, t + 0.14, 0.12, 0.04);
  }, [sector, lap, sound, running]);
  // A radio call uses an installed local voice only. The caption is always available.
  useEffect(() => {
    if (!radio || !sound || !running || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    const voice = synth
      .getVoices()
      .find(
        (v) =>
          v.localService &&
          (language === "zh-HK"
            ? /^(yue|zh-HK)/i.test(v.lang)
            : v.lang.startsWith(language)),
      );
    if (!voice || synth.speaking || synth.pending) return;
    const line = new SpeechSynthesisUtterance(radio);
    line.voice = voice;
    line.lang = voice.lang;
    line.volume = 0.63;
    let playing = true;
    line.onend = line.onerror = () => {
      playing = false;
    };
    synth.speak(line);
    return () => {
      if (playing) synth.cancel();
    };
  }, [language, radio, sound, running]);
  return { sound, toggleSound, honk, radio };
}
