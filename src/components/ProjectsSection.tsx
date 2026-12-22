import Image from "next/image";
import {
  Bot,
  Headset,
  Laptop,
  LockKeyhole,
  Monitor,
  Workflow,
} from "lucide-react";
import type { ReactElement } from "react";
import { useLanguage, type Translations } from "@/contexts/LanguageContext";
import ProjectAtlas from "./ProjectAtlas";
import { featured, source } from "@/lib/projects";

type Project = {
  id: keyof Translations["projects"]["items"];
  visual: string | ReactElement;
  stack?: string;
  confidential?: boolean;
  repo?: string;
  demo?: string;
};

const others: Project[] = [
  {
    id: "hodgson",
    visual: "Hodgson.jpg",
    stack: "Unity Web · C#",
    repo: "hk-mock-driving-test",
    demo: "https://hodgson-driving-test.vercel.app/",
  },
  {
    id: "markSix",
    visual: "MarkSix.jpg",
    stack: "Unity Web · C#",
    repo: "unity-mark-six",
    demo: "https://iamtlcs.github.io/unity-mark-six/",
  },
  {
    id: "agenticWorkflows",
    confidential: true,
    visual: (
      <svg viewBox="0 0 300 130" className="project-sketch" aria-hidden>
        <Workflow x={30} y={41} size={48} />
        <path d="M88 65H133V32H190M133 65V98H190" />
        <circle cx={133} cy={65} r={4} fill="currentColor" />
        <Bot x={201} y={9} size={46} color="#98ffcc" />
        <Headset x={201} y={76} size={44} />
      </svg>
    ),
  },
  {
    id: "remoteDev",
    stack: "WireGuard · SSH · WSL",
    visual: (
      <svg viewBox="0 0 300 130" className="project-sketch" aria-hidden>
        <Laptop x={20} y={39} size={52} />
        <path d="M80 60H121M179 60H220M80 70H121M179 70H220" />
        <LockKeyhole x={129} y={42} size={42} color="#98ffcc" />
        <Monitor x={228} y={39} size={52} />
      </svg>
    ),
  },
  {
    id: "stateMachine",
    visual: "FanoutConcurrency.png",
    stack: "AWS Step Functions · Lambda · SQS",
    confidential: true,
  },
  {
    id: "algoTrading",
    visual: "AlgoTradingCompetition.png",
    stack: "Python · MACD",
  },
  {
    id: "artClassification",
    visual: "ArtClassification.png",
    stack: "Python · PyTorch · CNN",
    repo: "image-classification",
  },
  {
    id: "thisWebsite",
    visual: "FrontendDev.png",
    stack: "Next.js · React · TypeScript · Tailwind CSS",
    repo: "iamtlcs-personal-website",
  },
];

export default function ProjectsSection() {
  const { t } = useLanguage();
  return (
    <section className="project-page">
      <h1>{t.projects.title}</h1>
      <ProjectAtlas />
      <section className="chapter archive">
        <h2>{t.portfolio.more}</h2>
        {others.map(({ id, visual, repo, demo, stack, confidential }, i) => {
          const item = t.projects.items[id];
          return (
            <details key={id}>
              <summary className="line-item">
                <em>{String(featured.length + i + 1).padStart(2, "0")}</em>
                <span>{item.title}</span>
                <small>{confidential ? t.projects.confidential : stack}</small>
                <span className="expand" aria-hidden>
                  +
                </span>
              </summary>
              <div className="project-detail">
                {typeof visual === "string" ? (
                  <Image
                    src={`/projects/${visual}`}
                    width={600}
                    height={350}
                    alt=""
                    sizes="(max-width:720px) 90vw, 380px"
                  />
                ) : (
                  visual
                )}
                <div>
                  <p>{item.description}</p>
                  {stack && (
                    <small className={confidential ? undefined : "mobile-stack"}>
                      {stack}
                    </small>
                  )}
                  {repo && (
                    <div className="project-links">
                      {demo && (
                        <a
                          className="text-link"
                          href={demo}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {t.projects.demo} ↗
                        </a>
                      )}
                      <a
                        className="text-link"
                        href={source(repo)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {t.portfolio.code} ↗
                      </a>
                    </div>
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
