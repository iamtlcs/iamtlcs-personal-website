export const featured = [
  {
    id: "ecsBlueGreen",
    short: "ecs",
    repo: "ecs-bluegreen",
    stack: "AWS ECS / Terraform",
    topic: "flow0",
    note: "note0",
  },
  {
    id: "urlShortener",
    short: "url",
    repo: "url-shortener",
    stack: "Lambda / DynamoDB",
    topic: "flow1",
    note: "note1",
  },
] as const;
export function source(repo: string) {
  return "https://github.com/iamtlcs/" + repo;
}
