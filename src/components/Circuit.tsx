import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { getSectors } from "@/lib/sectors";

const route =
  "M216 111 167 65Q150 49 126 49H78C20 49 10 161 67 167L119 172Q145 175 162 159L267 61Q279 49 300 49H354Q392 49 395 86L397 118Q400 159 356 165L309 172Q283 176 265 158Z";

function TrackMap({ index }: { index: number }) {
  const offset = -100 * index;
  return (
    <svg viewBox="0 0 430 220" aria-hidden="true">
      <g transform="rotate(-11 215 110)" fill="none" strokeLinejoin="round">
        <path d={route} stroke="var(--line)" strokeWidth="27" />
        <path d={route} stroke="var(--paper)" strokeWidth="24" />
        <path d={route} stroke="var(--ink)" strokeWidth="15" />
        <path d={route} stroke="var(--paper)" strokeDasharray="6 6" />
        <path d="M187 136 240 86" stroke="var(--paper)" strokeWidth="24" />
        <path d="M185 137 242 84" stroke="var(--ink)" strokeWidth="15" />
        <path d="M185 137 242 84" stroke="var(--paper)" strokeDasharray="6 6" />
        <path
          d={route}
          pathLength="800"
          stroke="var(--spot)"
          strokeWidth="15"
          strokeDasharray="100 700"
          strokeDashoffset={offset}
        />
        <g
          strokeLinecap="round"
          strokeDasharray="0.01 799.99"
          strokeDashoffset={offset - 50}
        >
          <path
            d={route}
            pathLength="800"
            stroke="var(--paper)"
            strokeWidth="23"
          />
          <path
            d={route}
            pathLength="800"
            stroke="var(--spot)"
            strokeWidth="17"
          />
          <path
            d={route}
            pathLength="800"
            stroke="var(--paper)"
            strokeWidth="6"
          />
        </g>
        <g
          fontFamily="var(--mono)"
          fontSize="13"
          fill="currentColor"
          textAnchor="middle"
        >
          <text x="105" y="114">
            01–04
          </text>
          <text x="325" y="114">
            05–08
          </text>
        </g>
      </g>
    </svg>
  );
}
export default function Circuit({ openTrack }: { openTrack: () => void }) {
  const { t } = useLanguage();
  const [index, select] = useState(3);
  const sectors = getSectors(t);
  const active = sectors[index];
  return (
    <section className="programme">
      <div className="poster">
        <div>
          <p className="eyebrow">{t.portfolio.where}</p>
          <h1>
            Simon <span>Cheung</span>
          </h1>
          <p className="lede">{t.portfolio.intro}</p>
        </div>
        <div className="circuit">
          <div className="eyebrow">
            {t.header.skillsTrack}
            <span className="checker" />
          </div>
          <TrackMap index={index} />
          <div className="eyebrow">
            <span>{t.skills.subtitle}</span>
            <span>{t.portfolio.sectors}</span>
          </div>
        </div>
      </div>
      <div className="turns" role="group" aria-label={t.skills.title}>
        {sectors.map((s, i) => (
          <button
            key={s.id}
            aria-pressed={index === i}
            onClick={() => select(i)}
            aria-label={`0${i + 1} ${s.name}`}
          >
            0{i + 1}
          </button>
        ))}
      </div>
      <div className="sector-summary" aria-live="polite">
        <span className="race-number">0{index + 1}</span>
        <div>
          <h2>{active.name}</h2>
          <p>
            {active.skills
              .slice(0, 4)
              .map((s) => s.name)
              .join(" · ")}
          </p>
        </div>
        <button className="text-link" onClick={openTrack}>
          {t.portfolio.openTrack} →
        </button>
      </div>
    </section>
  );
}
