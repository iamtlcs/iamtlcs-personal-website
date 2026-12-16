import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import Ride from "./Ride";

export default function MascotRun() {
  const { t } = useLanguage();
  const [run, replay] = useState(0);
  return (
    <div className="runway">
      <button
        type="button"
        className="mascot"
        title={t.portfolio.play}
        aria-label={t.portfolio.play}
        onClick={() => replay((n) => n + 1)}
      >
        <span key={run} aria-hidden className={run ? "ride encore" : "ride"}>
          <Ride />
          <svg className="kurimanju-heart" viewBox="0 0 24 24">
            <path
              fill="var(--spot)"
              d="M12 22C8 18 1 14 1 8 1 1 9 0 12 6 16 0 23 1 23 8c0 6-7 10-11 14Z"
            />
          </svg>
        </span>
      </button>
    </div>
  );
}
