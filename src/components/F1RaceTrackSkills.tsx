"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { ErrorBoundary } from "react-error-boundary";
import { X, ArrowUpRight, Terminal } from "lucide-react";
import { getSectors, type Sector, type SkillWithIcon } from "@/lib/sectors";
import { useDrive } from "@/hooks/useDrive";
import { useLanguage } from "@/contexts/LanguageContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { TrackMap } from "./TrackMap";
import { TrackControls } from "./TrackControls";
import { trackStyle } from "@/lib/trackStyle";

const TrackScene = dynamic(() => import("./TrackScene"), {
  ssr: false,
  loading: () => <Loading />,
});
function Loading() {
  const { t } = useLanguage();
  return <p role="status">{t.skills.graphicsLoading}</p>;
}

interface SkillIconProps {
  skill: SkillWithIcon;
  size?: number;
  className?: string;
}

function SkillIcon({ skill, size = 40, className = "" }: SkillIconProps) {
  const [imageError, setImageError] = React.useState(false);
  const isFontAwesome = /^(fab|fas|far|fal)(:| fa-)/.test(skill.icon);

  // Container style for consistent sizing
  const containerStyle: React.CSSProperties = {
    width: `${size}px`,
    height: `${size}px`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    margin: "4px",
    padding: "2px",
  };

  if (skill.icon === "fas:terminal") {
    return (
      <div style={containerStyle}>
        <Terminal size={size * 0.8} strokeWidth={2.5} aria-hidden />
      </div>
    );
  }

  // If image failed to load, use Font Awesome icon as fallback
  if (imageError) {
    const faClass = skill.faIcon || getDefaultFAIcon(skill.name);
    return (
      <div style={containerStyle}>
        <i
          className={`${faClass} `}
          style={{ fontSize: `${size * 0.75}px`, lineHeight: 1 }}
        />
      </div>
    );
  }

  // If it's a Font Awesome icon (not an image path), use it directly
  if (isFontAwesome) {
    let faClass: string;
    // Parse Font Awesome format: "fab:react" -> "fab fa-react"
    const match = skill.icon.match(/^(fab|fas|far|fal):(.+)$/);
    if (match) {
      const [, prefix, iconName] = match;
      faClass = `${prefix} fa-${iconName}`;
    } else {
      faClass = skill.icon; // Already a valid FA class
    }

    return (
      <div style={containerStyle}>
        <i
          className={`${faClass} `}
          style={{ fontSize: `${size * 0.75}px`, lineHeight: 1 }}
        />
      </div>
    );
  }

  // Priority: Try to load image first (if it's an image path)
  // Image paths typically start with '/' or are relative paths
  if (skill.icon.startsWith("/") || skill.icon.includes(".")) {
    return (
      <div style={containerStyle}>
        <Image
          src={skill.icon}
          data-skill={skill.name}
          alt=""
          width={size}
          height={size}
          className={`object-contain ${className}`}
          style={{
            width: "100%",
            height: "100%",
            maxWidth: "100%",
            maxHeight: "100%",
          }}
          onError={() => setImageError(true)}
        />
      </div>
    );
  }

  // Final fallback: use Font Awesome icon
  const faClass = skill.faIcon || getDefaultFAIcon(skill.name);
  return (
    <div style={containerStyle}>
      <i
        className={`${faClass} `}
        style={{ fontSize: `${size * 0.75}px`, lineHeight: 1 }}
      />
    </div>
  );
}

// Helper function to get default Font Awesome icons for common skills
function getDefaultFAIcon(skillName: string): string {
  const iconMap: Record<string, string> = {
    Python: "fab fa-python",
    JavaScript: "fab fa-js-square",
    TypeScript: "fab fa-js-square",
    Go: "fab fa-golang",
    "Node.js": "fab fa-node-js",
    "React.js": "fab fa-react",
    "Next.js": "fas fa-arrow-right",
    "Express.js": "fas fa-server",
    "Tailwind CSS": "fas fa-wind",
    "MERN Stack": "fab fa-react",
    AWS: "fab fa-aws",
    Azure: "fas fa-cloud",
    GCP: "fas fa-cloud-meatball",
    "Alibaba Cloud": "fas fa-cloud-upload-alt",
    Kubernetes: "fas fa-dharmachakra",
    Docker: "fab fa-docker",
    Terraform: "fas fa-server",
    Ansible: "fas fa-robot",
    "GitHub Actions": "fab fa-github-alt",
    "Argo CD": "fas fa-ship",
    Prometheus: "fas fa-chart-line",
    Grafana: "fas fa-chart-bar",
    "Loki & Mimir": "fas fa-database",
    OTel: "fas fa-project-diagram",
    PostgreSQL: "fas fa-elephant",
    MongoDB: "fas fa-leaf",
    "LLM APIs": "fas fa-robot",
    "Hugging Face": "fas fa-hands-helping",
    PyTorch: "fab fa-python",
    TensorFlow: "fas fa-brain",
    Pandas: "fas fa-table",
    "Penetration Testing": "fas fa-user-secret",
    SIEM: "fas fa-shield-alt",
    "Incident Response": "fas fa-exclamation-triangle",
    "Digital Forensics": "fas fa-search",
  };

  return iconMap[skillName] || "fas fa-code";
}

function SkillDetails({
  sector,
  close,
}: {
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
      </div>
    </dialog>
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
  const [map, setMap] = useState(trackStyle.map);
  const available = supported === true && !failed;
  const useMap = map || !available;
  const trackRef = useRef<HTMLDivElement>(null);
  const [sceneActive, setSceneActive] = useState(true);
  const active = sceneActive && !selectedSector;
  const drive = useDrive(sectors, active, reducedMotion);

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
      </header>
      <div className="track-layout" ref={trackRef}>
        <div className={"track-stage " + (useMap ? "map-view" : "scene-view")}>
          {useMap ? (
            <TrackMap
              drive={drive}
              sectors={sectors}
              onSelect={setSelectedSector}
            />
          ) : (
            <ErrorBoundary fallback={<Loading />} onError={onFailure}>
              <TrackScene
                key={drive.resetCount}
                drive={drive}
                paint={trackStyle.paint}
                active={active}
                onFailure={onFailure}
                lowPower={compact || reducedMotion}
                compact={compact}
                sectors={sectors}
                onSectorClick={setSelectedSector}
              />
            </ErrorBoundary>
          )}
          {!useMap && <span className="orbit-tip">{labels.orbit}</span>}
        </div>
        <TrackControls
          drive={drive}
          active={sectors[drive.sector]}
          onExplore={() => setSelectedSector(sectors[drive.sector])}
        />
      </div>
      {(supported === false || failed) && (
        <p className="fallback" role="status">
          {t.skills.graphicsFallbackDescription}
        </p>
      )}
      {selectedSector && (
        <SkillDetails
          sector={selectedSector}
          close={() => setSelectedSector(null)}
        />
      )}
      <div className="sector-list">
        {sectors.map((sector, i) => (
          <button key={sector.id} onClick={() => setSelectedSector(sector)}>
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
    </section>
  );
}
