export const featured = [
  {
    id: "ecsBlueGreen",
    name: "blue",
    short: "ecs",
    repo: "ecs-bluegreen",
    stack: "AWS ECS / Terraform",
    topic: "flow0",
    note: "note0",
  },
  {
    id: "urlShortener",
    name: "short",
    short: "url",
    repo: "url-shortener",
    stack: "Lambda / DynamoDB",
    topic: "flow1",
    note: "note1",
  },
  {
    id: "shell",
    name: "shell",
    short: "cshell",
    repo: "make-my-own-shell",
    stack: "C / Unix",
    topic: "flow2",
    note: "note2",
  },
] as const;
export function source(repo: string) {
  return "https://github.com/iamtlcs/" + repo;
}
