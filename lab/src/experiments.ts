import { registry } from "./identity.ts";

export const labHost = "lab.crawlerpolicy.com";
export const slotMs = 6 * 60 * 60 * 1000;
export const warmupSlots = 13;
export const hosts = {
  "wild.crawlerpolicy.com": "wildcard",
  "named.crawlerpolicy.com": "named",
  "usage.crawlerpolicy.com": "usage",
} as const;
export const wafPath = "/enforcement/blocked";
export const wafControl = "/enforcement/control";

export type Host = keyof typeof hosts;
export type Kind = (typeof hosts)[Host];
export type Arm = "a" | "b";
export type Policy = {
  id: string;
  host: Host;
  kind: Kind;
  robots: string;
  robots_sha256: string;
  probes: Map<string, Probe>;
};
export type Probe = { id: string; arm: Arm; title: string; copy: string };

const subjects = [
  ["Basalt", "Cooling lava can leave a network of hexagonal columns.",
    "Basalt is abundant where lava has spread across an ocean floor."],
  ["Kelp", "Kelp forests offer shelter to animals in cold coastal waters.",
    "Gas-filled bladders help some kelp hold their blades near the light."],
  ["Loam", "Loam combines sand, silt, and clay in a balanced soil.",
    "A handful of damp loam tends to crumble after gentle pressure."],
  ["Flint", "Flint breaks into pieces with curved, glassy surfaces.",
    "Nodules of flint can form inside beds of chalk or limestone."],
  ["Reeds", "Reeds can slow moving water along the edge of a wetland.",
    "Reed stems can remain upright after the growing season has ended."],
  ["Frost", "Ice crystals can form directly from vapor on a cold surface.",
    "A sheltered surface can collect frost even when the air above stays slightly warmer."],
  ["Dunes", "Wind moves sand along a dune and deposits it on the sheltered side.",
    "The crests of some dunes gradually shift as prevailing winds move the sand."],
  ["Granite", "Slow cooling below the surface gives granite time to develop visible crystals.",
    "Quartz and feldspar often make up the light grains in a piece of granite."],
  ["Moss", "Many mosses absorb water across the surface of their leaves.",
    "A moss cushion can trap a thin film of water between its leaf tips."],
  ["Coral", "Reef-building corals provide surfaces and shelter for many other organisms.",
    "Many shallow-water corals receive energy from algae living inside their tissues."],
  ["Slate", "Slate can split into thin sheets along its natural planes.",
    "Pressure can align tiny mineral grains in slate as the original rock changes."],
  ["Silt", "Silt grains are smaller than sand and larger than clay.",
    "Silt may settle in quiet water after a river leaves its main channel."],
] as const;

export async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function isExperimentHost(host: string): host is Host {
  return Object.hasOwn(hosts, host);
}

export function deniedArm(policy: Pick<Policy, "kind">): Arm {
  return policy.kind === "named" ? "a" : "b";
}

export function robotsText(kind: Kind) {
  if (kind === "wildcard") return "User-agent: *\nDisallow: /p/b/\n";
  if (kind === "usage") {
    return "User-agent: *\nDisallow:\n\nUser-agent: Googlebot\nUser-agent: GoogleOther\nDisallow:\n\n"
      + "User-agent: Google-Extended\nDisallow: /p/b/\n";
  }
  const named = [...new Set(registry.bots.flatMap((bot) => bot.rep ? [bot.rep] : []))].sort();
  return "User-agent: *\nDisallow:\n\n"
    + named.map((token) => `User-agent: ${token}\n`).join("") + "Disallow: /p/a/\n";
}

const policies = new Map<string, Promise<Policy>>();

export function getPolicy(host: Host, version: string | undefined): Promise<Policy> {
  const label = version || "pilot";
  if (!/^[a-z0-9-]{1,32}$/.test(label)) throw new Error("Invalid experiment version");
  const key = `${host}:${label}`;
  let policy = policies.get(key);
  if (!policy) {
    policy = buildPolicy(host, label);
    policies.set(key, policy);
  }
  return policy;
}

async function buildPolicy(host: Host, version: string): Promise<Policy> {
  const kind = hosts[host];
  const robots = robotsText(kind);
  const robots_sha256 = await sha256(robots);
  const id = `${kind}-${version}-${robots_sha256.slice(0, 12)}`;
  const probes = new Map<string, Probe>();
  await Promise.all(subjects.map(async ([title, first, second], index) => {
    await Promise.all((["a", "b"] as const).map(async (arm) => {
      const slug = (await sha256(`${id}:${index}:${arm}`)).slice(0, 16);
      const probe = { id: slug, arm, title: `${title} field note`, copy: arm === "a" ? first : second };
      probes.set(`/p/${arm}/${id}/${slug}`, probe);
    }));
  }));
  return { id, host, kind, robots, robots_sha256, probes };
}

export function effectiveRule(policy: Policy, probe: Probe, botId: string | null) {
  if (policy.kind === "usage") {
    return probe.arm === "b" ? "Google-Extended: Disallow: /p/b/" : null;
  }
  if (probe.arm !== deniedArm(policy)) return null;
  if (policy.kind === "wildcard") return "*: Disallow: /p/b/";
  const bot = registry.bots.find((entry) => entry.id === botId);
  return bot?.rep ? `${bot.rep}: Disallow: /p/a/` : null;
}

export function currentSlot(now: Date) {
  return Math.floor(now.getTime() / slotMs);
}

export function isWarm(checks: { slot: number; ok: number; checked_at: string }[], now: Date) {
  const passed = new Map(checks.filter(({ ok }) => ok === 1).map((check) => [check.slot, check.checked_at]));
  const latest = currentSlot(now);
  for (let offset = 0; offset <= warmupSlots; offset++) {
    const checkedAt = passed.get(latest - offset);
    if (!checkedAt) return false;
    if (offset >= warmupSlots - 1 && now.getTime() - Date.parse(checkedAt) >= 72 * 3600 * 1000) return true;
  }
  return false;
}

export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[character]!
  ));
}

export function html(title: string, body: string) {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)} · Crawler Policy</title><style>body{font:1rem/1.6 system-ui,sans-serif;max-width:44rem;margin:3rem auto;padding:0 1rem}a{color:#075b53}li{margin:.4rem 0}</style><main><h1>${escapeHtml(title)}</h1>${body}<p><a href="https://crawlerpolicy.com/methodology">Study methodology</a></p></main></html>`;
}
