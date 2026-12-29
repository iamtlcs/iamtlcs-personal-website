import Image from "next/image";
import {
  ArrowDown,
  ArrowUpRight,
  Play,
  Bot,
  Headset,
  Workflow,
} from "lucide-react";
import { useEffect } from "react";
import { useLanguage, type Translations } from "@/contexts/LanguageContext";
import RemoteLab from "./RemoteLab";
import ProjectAtlas from "./ProjectAtlas";
import { featured, source } from "@/lib/projects";

type Project = {
  id: keyof Translations["projects"]["items"];
  visual: string;
  stack: string;
  confidential?: boolean;
  repo?: string;
};

const simulations = [
  {
    id: "hodgson",
    visual: "Hodgson.jpg",
    repo: "hk-mock-driving-test",
    demo: "https://hodgson-driving-test.vercel.app/",
  },
  {
    id: "markSix",
    visual: "MarkSix.jpg",
    repo: "unity-mark-six",
    demo: "https://iamtlcs.github.io/unity-mark-six/",
  },
] as const;

const archive: Project[] = [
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

const operationsNumber = simulations.length + 1;
const labNumber = operationsNumber + 1;
const atlasOffset = labNumber;
const archiveOffset = atlasOffset + featured.length;

export default function ProjectsSection() {
  const { t } = useLanguage();
  const labels = t.projects;
  const workflows = labels.items.agenticWorkflows;

  // The target may not exist yet when opening a link to a lazy-loaded section.
  useEffect(() => {
    const section = window.location.hash.slice(1);
    document.getElementById(section)?.scrollIntoView();
  }, []);

  return (
    <section className="project-page">
      <header className="programme-heading">
        <h1>{labels.title}</h1>
        <nav aria-label={labels.title}>
          <a href="#operations">
            {labels.operations}
            <ArrowDown size={15} />
          </a>
          <a href="#systems">
            {t.portfolio.selected}
            <ArrowDown size={15} />
          </a>
          <a href="#archive">
            {t.portfolio.more}
            <ArrowDown size={15} />
          </a>
        </nav>
      </header>
      <section className="simulators" aria-label={labels.demo}>
        {simulations.map(({ id, visual, repo, demo }, index) => {
          const item = labels.items[id];
          return (
            <article key={id}>
              <div className="sim-title">
                <span aria-hidden>0{index + 1}</span>
                <h2>{item.title}</h2>
              </div>
              <p>{item.description}</p>
              {id === "hodgson" ? (
                <video
                  className="sim-frame"
                  controls
                  playsInline
                  preload="none"
                  poster={`/projects/${visual}`}
                  src="/projects/four-drives.mp4"
                  width={1280}
                  height={720}
                  aria-label={labels.items.hodgson.video}
                >
                  <a href="/projects/four-drives.mp4">
                    {labels.items.hodgson.video}
                  </a>
                </video>
              ) : (
                <a
                  className="sim-frame"
                  href={demo}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.action}
                >
                  <Image
                    src={`/projects/${visual}`}
                    alt=""
                    width={720}
                    height={405}
                    sizes="(max-width:720px) 90vw, (min-width:1330px) 570px, 43vw"
                  />
                </a>
              )}
              <div className="sim-links">
                <a
                  className="sim-play sim-action"
                  target="_blank"
                  rel="noreferrer"
                  href={demo}
                >
                  <Play size={15} fill="currentColor" />
                  {item.action}
                </a>
                <a
                  className="text-link sim-source"
                  target="_blank"
                  rel="noreferrer"
                  href={source(repo)}
                  aria-label={t.portfolio.code + " · " + item.title}
                >
                  {t.portfolio.code} <ArrowUpRight size={16} />
                </a>
              </div>
            </article>
          );
        })}
      </section>
      <section className="chapter work-notes" id="operations">
        <h2>{labels.operations}</h2>
        <article className="project-detail">
          <svg viewBox="0 0 300 130" className="project-sketch" aria-hidden>
            <Workflow x={30} y={41} size={48} />
            <path d="M88 65H133V32H190M133 65V98H190" />
            <circle cx={133} cy={65} r={4} fill="currentColor" />
            <Bot x={201} y={9} size={46} color="#98ffcc" />
            <Headset x={201} y={76} size={44} />
          </svg>
          <div>
            <h3>
              <span className="project-no" aria-hidden>
                {String(operationsNumber).padStart(2, "0")}
              </span>
              {workflows.title}
            </h3>
            <p>{workflows.description}</p>
          </div>
        </article>
        <RemoteLab number={labNumber} />
      </section>
      <ProjectAtlas offset={atlasOffset} />
      <section className="chapter archive" id="archive">
        <h2>{t.portfolio.more}</h2>
        {archive.map(({ id, visual, repo, stack, confidential }, i) => {
          const item = t.projects.items[id];
          return (
            <details key={id}>
              <summary className="line-item">
                <em>{String(archiveOffset + i + 1).padStart(2, "0")}</em>
                <span>{item.title}</span>
                <small>{confidential ? t.projects.confidential : stack}</small>
                <span className="expand" aria-hidden>
                  +
                </span>
              </summary>
              <div className="project-detail">
                <Image
                  src={`/projects/${visual}`}
                  width={600}
                  height={350}
                  alt=""
                  sizes="(max-width:720px) 90vw, 380px"
                />
                <div>
                  <p>{item.description}</p>
                  <small className={confidential ? undefined : "mobile-stack"}>
                    {stack}
                  </small>
                  {repo && (
                    <div className="project-links">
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
