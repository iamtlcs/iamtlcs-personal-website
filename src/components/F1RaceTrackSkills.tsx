"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { ErrorBoundary } from "react-error-boundary";
import { X, ArrowUpRight, Terminal } from "lucide-react";
import { getSectors, type Sector, type SkillWithIcon } from "@/lib/sectors";
import { useDrive, type Drive } from "@/hooks/useDrive";
import { useLanguage } from "@/contexts/LanguageContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { TrackMap, RouteInset } from "./TrackMap";
import { TrackControls } from "./TrackControls";

const TrackScene = dynamic(() => import("./TrackScene"), {
  ssr: false,
  loading: () => <Loading />,
});
function Loading() {
  const { t } = useLanguage();
  return <p role="status">{t.skills.graphicsLoading}</p>;
}

function SkillIcon({ skill, size }: { skill: SkillWithIcon; size: number }) {
  const [imageError, setImageError] = useState(false);
  return (
    <div
      className="m-1 flex shrink-0 items-center justify-center p-0.5"
      style={{ width: size, height: size }}
      aria-hidden
    >
      {skill.image && !imageError ? (
        <Image
          src={skill.image}
          data-skill={skill.name}
          alt=""
          width={size}
          height={size}
          className="size-full object-contain"
          onError={() => setImageError(true)}
        />
      ) : skill.icon === "terminal" ? (
        <Terminal size={size * 0.8} strokeWidth={2.5} />
      ) : (
        <i
          className={skill.icon}
          style={{ fontSize: size * 0.75, lineHeight: 1 }}
        />
      )}
    </div>
  );
}

function SkillDetails({
  sector,
  close,
  enter,
}: {
  enter: () => void;
  sector: Sector;
  close: () => void;
}) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    el.showModal();
    return () => {
      el.close();
      document.body.style.overflow = previous;
    };
  }, []);
  return (
    <dialog
      className="skill-dialog"
      ref={dialog}
      aria-labelledby="skill-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="skill-content">
        <button
          className="dismiss"
          aria-label={t.skills.drive.close}
          onClick={close}
        >
          <X />
        </button>
        <div className="eyebrow">{t.skills.title}</div>
        <h2 id="skill-dialog-title">{sector.name}</h2>
        <p>{sector.description}</p>
        <ul>
          {sector.skills.map((skill) => (
            <li key={skill.name}>
              <SkillIcon skill={skill} size={29} />
              {skill.name}
            </li>
          ))}
        </ul>
        <button className="pit-button" onClick={enter}>
          {t.skills.drive.pit} <ArrowUpRight size={17} />
        </button>
      </div>
    </dialog>
  );
}

function GaragePanel({ drive: d, sector }: { drive: Drive; sector: Sector }) {
  const {
    t: {
      skills: { drive: l, pitNotes },
    },
  } = useLanguage();
  const selected = sector.skills[d.tool];
  return (
    <div className="pit-panel">
      <div className="pit-heading">
        <strong>{sector.name}</strong>
        <button autoFocus onClick={d.leave} className="pit-button">
          {l.leave} <X size={16} />
        </button>
      </div>
      <p role="status">
        <strong>{selected.name}</strong> ·{" "}
        {pitNotes[selected.name as keyof typeof pitNotes]}
      </p>
      <p className="pit-instruction">{l.inspect}</p>
      <div className="parts-list">
        {sector.skills.map((s, i) => (
          <button
            key={s.name}
            aria-pressed={i === d.tool}
            onClick={() => d.setTool(i)}
          >
            <small>{String(i + 1).padStart(2, "0")}</small>
            <SkillIcon skill={s} size={25} />
            {s.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function F1RaceTrackSkills() {
  const { t } = useLanguage();
  const labels = t.skills.drive;
  const sectors = useMemo(() => getSectors(t), [t]);
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const compact = useMediaQuery("(max-width: 767px)");
  const supported = useWebGLSupport();
  const [failed, setFailed] = useState(false);
  const onFailure = useCallback(() => setFailed(true), []);
  const [map, setMap] = useState(false);
  const available = supported === true && !failed;
  const useMap = map || !available;
  const trackRef = useRef<HTMLDivElement>(null);
  const [sceneActive, setSceneActive] = useState(true);
  const active = sceneActive && !selectedSector;
  const drive = useDrive(sectors, active, reducedMotion, !useMap);
  const inPit = drive.pit !== null;
  const showMap = useMap && (!inPit || !available);
  const wasInPit = useRef(false);
  useEffect(() => {
    if (inPit) {
      trackRef.current?.scrollIntoView({ block: "nearest" });
    } else if (wasInPit.current) {
      trackRef.current
        ?.querySelector<HTMLButtonElement>(".pit-button")
        ?.focus({ preventScroll: true });
    }
    wasInPit.current = inPit;
  }, [inPit]);
  function visit(index: number) {
    setSelectedSector(null);
    drive.enter(index);
  }

  useEffect(() => {
    // Font Awesome is only used by skill fallbacks; never block the homepage on it.
    if (document.getElementById("skill-icon-font")) return;
    const stylesheet = document.createElement("link");
    stylesheet.id = "skill-icon-font";
    stylesheet.rel = "stylesheet";
    stylesheet.href =
      "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.3/css/all.min.css";
    document.head.appendChild(stylesheet);
  }, []);

  useEffect(() => {
    let inView = true;
    const update = () => setSceneActive(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    if (trackRef.current) observer.observe(trackRef.current);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <section className="skills-page">
      <header className="race-header">
        <div>
          <div className="eyebrow">{t.skills.subtitle}</div>
          <h1>{t.skills.title}</h1>
        </div>
        {!inPit && (
          <div className="view-switch" role="group" aria-label={labels.view}>
            <button aria-pressed={useMap} onClick={() => setMap(true)}>
              {labels.map}
            </button>
            <button
              aria-pressed={!useMap}
              disabled={!available}
              onClick={() => setMap(false)}
            >
              3D
            </button>
          </div>
        )}
      </header>
      <div className="track-layout" data-pit={inPit} ref={trackRef}>
        <div
          ref={drive.stage}
          tabIndex={-1}
          aria-label={labels.view}
          className={"track-stage " + (showMap ? "map-view" : "scene-view")}
        >
          {showMap ? (
            inPit ? null : (
              <TrackMap
                drive={drive}
                sectors={sectors}
                onSelect={setSelectedSector}
              />
            )
          ) : (
            <ErrorBoundary fallback={<Loading />} onError={onFailure}>
              <TrackScene
                key={drive.resetCount}
                drive={drive}
                active={active}
                onFailure={onFailure}
                lowPower={compact || reducedMotion}
                compact={compact}
                sectors={sectors}
                onSectorClick={setSelectedSector}
              />
            </ErrorBoundary>
          )}
          {!showMap && !inPit && drive.camera !== "orbit" && (
            <RouteInset drive={drive} />
          )}
          {!showMap && !inPit && drive.camera === "orbit" && (
            <span className="orbit-tip">{labels.orbit}</span>
          )}
        </div>
        {drive.pit !== null ? (
          <GaragePanel drive={drive} sector={sectors[drive.pit]} />
        ) : (
          <TrackControls
            drive={drive}
            active={sectors[drive.sector]}
            onExplore={() => setSelectedSector(sectors[drive.sector])}
          />
        )}
      </div>
      {(supported === false || failed) && (
        <p className="fallback" role="status">
          {t.skills.graphicsFallbackDescription}
        </p>
      )}
      {selectedSector && (
        <SkillDetails
          sector={selectedSector}
          enter={() =>
            visit(sectors.findIndex((s) => s.id === selectedSector.id))
          }
          close={() => setSelectedSector(null)}
        />
      )}
      {!inPit && (
        <div className="sector-list">
          {sectors.map((sector, i) => (
            <button
              key={sector.id}
              aria-current={i === drive.sector ? "step" : undefined}
              onClick={() => setSelectedSector(sector)}
            >
              <span className="sector-index">
                <span className="race-number">0{i + 1}</span>
                <sector.icon className="sector-icon" aria-hidden />
              </span>
              <span>
                <strong>{sector.name}</strong>
                <small>
                  {sector.skills.length} {t.common.technologies}
                </small>
              </span>
              <ArrowUpRight className="ms-auto shrink-0 size-5" aria-hidden />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
