import rawRegistry from "../../../lab/registry.json";

export type Role = "training" | "search" | "agent";

interface Source {
  label: string;
  url: string;
}

export interface Operator {
  id: string;
  name: string;
  models: string[];
  sources: Source[];
  note?: string;
}

export interface Bot {
  id: string;
  operator: string;
  name: string;
  roles: Role[];
  kind: string;
  ua?: string;
  rep?: string;
  repScope: "applies" | "exception" | "unknown";
  sources?: Source[];
  note?: string;
  networks?: { url: string; scope: "product" | "operator"; selector?: string }[];
  wba?: { signer: string; jwks: string }[];
  poppy?: { client: string; jwks: string };
  rdns?: string[];
}

interface UsagePolicy {
  id: string;
  name: string;
  operator: string;
  note: string;
  sources: Source[];
  effective?: string;
}

export const registry = rawRegistry as {
  reviewed_at: string;
  operators: Operator[];
  bots: Bot[];
  policies: UsagePolicy[];
};

export const roles = [
  { id: "training", name: "Training bots", description: "Model training and dataset collection" },
  { id: "search", name: "RAG / Search bots", description: "Search indexes and live answer retrieval" },
  { id: "agent", name: "Agents", description: "User-directed fetchers and browser agents" },
] as const;

export const publicLab = "https://lab.crawlerpolicy.com";
export const labEndpoints = {
  summary: `${publicLab}/v1/summary.json`,
  evidence: `${publicLab}/v1/evidence.csv`,
  discovery: `${publicLab}/.well-known/poppy.json`,
};

export const experimentLinks = [
  { id: "wildcard", title: "Wildcard rules", url: "https://wild.crawlerpolicy.com", rule: "User-agent: *" },
  { id: "named", title: "Named rules", url: "https://named.crawlerpolicy.com", rule: "Named user-agent groups" },
  { id: "usage", title: "Google-Extended", url: "https://usage.crawlerpolicy.com", rule: "Content usage directive" },
] as const;

export function hasProductVerification(bot: Bot): boolean {
  return Boolean(bot.wba?.length || bot.poppy || bot.rdns?.length || bot.networks?.some((source) => source.scope === "product"));
}

export function verificationMethods(bot: Bot): string[] {
  return [
    ...(bot.wba?.length ? ["WBA"] : []),
    ...(bot.poppy ? ["Poppy"] : []),
    ...(bot.networks?.some((source) => source.scope === "product") ? ["Official IP"] : []),
    ...(bot.rdns?.length ? ["Official DNS"] : []),
    ...(bot.networks?.some((source) => source.scope === "operator") ? ["Operator IP"] : []),
  ];
}
