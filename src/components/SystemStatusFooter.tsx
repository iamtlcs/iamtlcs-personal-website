import type { DeploymentInfo } from "@/lib/deployment";

export default function SystemStatusFooter({
  deployment,
  year,
}: {
  deployment: DeploymentInfo;
  year: number;
}) {
  const {
    gitCommitSha: sha,
    gitProvider,
    gitRepoOwner,
    gitRepoSlug,
    gitBranch,
    gitCommitMessage,
  } = deployment;
  return (
    <footer className="colophon">
      <div>© {year} Simon Cheung Tak Leung</div>
      <div className="socials">
        <a href="https://github.com/iamtlcs">GitHub ↗</a>
        <a href="https://linkedin.com/in/iamtlcs">LinkedIn ↗</a>
        <a href="https://www.linkedin.com/in/iamtlcs">Email ↗</a>
      </div>
      <div className="build-meta">
        {deployment.platform !== deployment.delivery
          ? deployment.platform + " · "
          : ""}
        {deployment.delivery}{" "}
        {sha && !["unknown", "local"].includes(sha) && (
          <a
            href={`https://${gitProvider}.com/${gitRepoOwner}/${gitRepoSlug}/commit/${sha}`}
            title={gitCommitMessage || undefined}
          >
            {" "}
            · {gitBranch} / {sha.slice(0, 7)} ↗
          </a>
        )}
      </div>
    </footer>
  );
}
