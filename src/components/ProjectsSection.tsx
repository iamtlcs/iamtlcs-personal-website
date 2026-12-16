import Image from "next/image";
import { useLanguage } from "@/contexts/LanguageContext";
import ProjectAtlas from "./ProjectAtlas";
import { source } from "@/lib/projects";

const others = [
  {
    id: "stateMachine",
    image: "FanoutConcurrency",
    stack: "AWS Step Functions · Lambda · SQS",
    repo: null,
  },
  {
    id: "algoTrading",
    image: "AlgoTradingCompetition",
    stack: "Python · MACD",
    repo: null,
  },
  {
    id: "algoTradingResearch",
    image: "AlgoTradingSelfResearch",
    stack: "Pandas · NumPy · Matplotlib",
    repo: null,
  },
  {
    id: "artClassification",
    image: "ArtClassification",
    stack: "Python · PyTorch · CNN",
    repo: "image-classification",
  },
  {
    id: "thisWebsite",
    image: "FrontendDev",
    stack: "Next.js · React · TypeScript · Tailwind CSS",
    repo: "iamtlcs-personal-website",
  },
] as const;

export default function ProjectsSection() {
  const { t } = useLanguage();
  return (
    <section className="project-page">
      <h1>{t.projects.title}</h1>
      <ProjectAtlas />
      <section className="chapter archive">
        <h2>{t.portfolio.more}</h2>
        {others.map(({ id, image, repo, stack }, i) => {
          const item = t.projects.items[id];
          return (
            <details key={id}>
              <summary className="line-item">
                <em>0{i + 4}</em>
                <span>{item.title}</span>
                <small>
                  {id === "stateMachine" ? t.projects.confidential : stack}
                </small>
                <span className="expand" aria-hidden>
                  +
                </span>
              </summary>
              <div className="project-detail">
                <Image
                  src={`/projects/${image}.png`}
                  width={600}
                  height={350}
                  alt=""
                  sizes="(max-width:720px) 90vw, 380px"
                />
                <div>
                  <p>{item.description}</p>
                  <small>{stack}</small>
                  {repo && (
                    <a
                      className="text-link"
                      href={source(repo)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t.portfolio.code} ↗
                    </a>
                  )}
                </div>
              </div>
            </details>
          );
        })}
      </section>
    </section>
  );
}
