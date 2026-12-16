import { useLanguage } from "@/contexts/LanguageContext";
import PuddingRun from "./Pudding";
import { Profile, Portrait } from "./Profile";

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
            <span>Simon</span> <em>Cheung</em>
          </h1>
          <p className="lede">{p.intro}</p>
          <button className="text-link" onClick={() => navigate("contact")}>
            {p.write} ↗
          </button>
        </div>
        <Portrait priority />
        <PuddingRun />
      </section>
      <Profile />
    </>
  );
}
