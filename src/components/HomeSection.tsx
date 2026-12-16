import { useLanguage } from "@/contexts/LanguageContext";
import { Profile, Portrait } from "./Profile";
import { featured, source } from "@/lib/projects";

export default function HomeSection({
  navigate,
}: {
  navigate: (page: string) => void;
}) {
  const {
    t: { portfolio: p },
  } = useLanguage();
  return (
    <>
      <section className="journal-hero">
        <div>
          <p className="eyebrow">{p.role}</p>
          <h1>
            Simon <em>Cheung</em>
          </h1>
          <p className="lede">{p.intro}</p>
          <button className="text-link" onClick={() => navigate("contact")}>
            {p.write} ↗
          </button>
        </div>
        <Portrait priority />
      </section>
      <section className="chapter selected">
        <div className="section-head">
          <h2>{p.selected}</h2>
          <button className="text-link" onClick={() => navigate("projects")}>
            {p.all} →
          </button>
        </div>
        {[featured[0], featured[2], featured[1]].map((item, i) => (
          <a
            className="line-item"
            key={item.id}
            href={source(item.repo)}
            target="_blank"
            rel="noreferrer"
          >
            <em>0{i + 1}</em>
            <span>{p[item.name]}</span>
            <small>{item.stack}</small>
            <span aria-hidden>↗</span>
          </a>
        ))}
      </section>
      <Profile />
    </>
  );
}
