import { createHash } from "node:crypto";

const origin = "https://lab.crawlerpolicy.com";
const allowedHosts = new Set(["wild.crawlerpolicy.com", "named.crawlerpolicy.com", "usage.crawlerpolicy.com"]);
const token = process.env.LAB_OPERATIONS_TOKEN;
if (!token) throw new Error("Set the lab operations secret");

const fetchFixed = (url, init = {}) => fetch(url, {
  ...init, redirect: "error", signal: AbortSignal.timeout(12_000),
});

function operations(path, body) {
  const headers = { "x-lab-token": token, "Content-Type": "application/json" };
  return fetchFixed(origin + path, body ? { headers, method: "POST", body: JSON.stringify(body) } : { headers });
}

async function probe(host, path) {
  const response = await fetchFixed(`https://${host}${path}`, {
    headers: { "x-lab-probe": token, "user-agent": "CrawlerPolicyLabVerifier/1.0" },
  });
  const receipt = response.headers.get("x-lab-receipt");
  if (response.status !== 200 || !receipt) throw new Error("Public probe lacked a 200 and receipt");
  return { receipt, body: await response.text() };
}

async function checkHost(entry) {
  if (!allowedHosts.has(entry.host) || !Array.isArray(entry.probes) || entry.probes.length !== 2
    || !entry.probes.every((path) => /^\/p\/[ab]\/[a-z0-9-]+\/[a-f0-9]{16}$/.test(path))) {
    throw new Error("Worker returned an unregistered host or probe");
  }
  let receipts = [];
  let hash = "";
  try {
    const [robots, ...pages] = await Promise.all([
      probe(entry.host, "/robots.txt"), ...entry.probes.map((path) => probe(entry.host, path)),
    ]);
    hash = createHash("sha256").update(robots.body).digest("hex");
    receipts = [robots, ...pages].map(({ receipt }) => receipt);
  } catch {
    // Store a failed checkpoint when possible. Missing checkpoints also suppress conclusions.
  }
  const result = await operations("/_ops/checkpoint", {
    host: entry.host, round_id: entry.round_id, robots_sha256: hash, receipts,
  });
  const got = result.ok && (await result.json()).ok === true && hash === entry.robots_sha256;
  console.log(`${entry.host} ${got ? "verified" : "coverage gap"}`);
  return got || !entry.active;
}

async function checkFirewall() {
  const expected = process.env.LAB_WAF_RULE_ID;
  if (!expected) return true;
  const started = new Date();
  const headers = { "user-agent": "CrawlerPolicyLabVerifier/1.0" };
  const [control, blocked] = await Promise.all([
    fetchFixed(origin + "/enforcement/control", { headers }),
    fetchFixed(origin + "/enforcement/blocked", { headers }),
  ]);
  if (control.status !== 200 || blocked.status !== 403) {
    console.error("WAF control did not return the expected 200 / 403");
    return false;
  }
  const ray = blocked.headers.get("cf-ray")?.split("-")[0];
  const analyticsToken = process.env.LAB_CF_ANALYTICS_TOKEN;
  const zone = process.env.LAB_CF_ZONE_ID;
  if (!ray || !analyticsToken || !zone) return true;

  const response = await fetchFixed("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${analyticsToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `query LabWaf($zone: string!, $start: Time, $end: Time) {
        viewer { zones(filter: {zoneTag: $zone}) {
          firewallEventsAdaptive(limit: 100, orderBy: [datetime_DESC], filter: {
            datetime_gt: $start, datetime_lt: $end, clientRequestHTTPHost: "lab.crawlerpolicy.com",
            clientRequestPath: "/enforcement/blocked"
          }) {
            action, source, clientRequestHTTPHost, clientRequestPath, datetime, rayName, ruleId
          }
        } }
      }`,
      variables: {
        zone,
        start: new Date(started.getTime() - 24 * 3600_000).toISOString(),
        end: new Date().toISOString(),
      },
    }),
  });
  if (!response.ok) throw new Error("Cloudflare analytics request failed");
  const data = await response.json();
  if (data.errors?.length) throw new Error("Cloudflare analytics query failed");
  const matches = data.data?.viewer?.zones?.[0]?.firewallEventsAdaptive?.filter((entry) =>
    entry.clientRequestHTTPHost === "lab.crawlerpolicy.com" && entry.clientRequestPath === "/enforcement/blocked"
    && entry.action === "block" && entry.source === "firewallCustom"
    && entry.ruleId === expected) ?? [];
  const event = matches.find((entry) => entry.rayName === ray) ?? matches[0];
  if (event) {
    const stored = await operations("/_ops/waf-evidence", {
      ray: event.rayName, observed_at: event.datetime, host: event.clientRequestHTTPHost, path: event.clientRequestPath,
      rule_id: event.ruleId, source: event.source, action: event.action,
    });
    if (!stored.ok) throw new Error("Worker refused the confirmed WAF event");
    console.log("WAF Security Event confirmed and stored");
  } else {
    console.log("WAF returned 403. A matching sampled Security Event is not available yet.");
  }
  return true;
}

const manifest = await operations("/_ops/manifest");
if (!manifest.ok) throw new Error("Lab manifest unavailable");
const entries = await manifest.json();
if (!Array.isArray(entries) || entries.length !== allowedHosts.size) throw new Error("Incomplete lab manifest");
const checks = await Promise.all([...entries.map(checkHost), checkFirewall()]);
if (checks.some((result) => !result)) process.exitCode = 1;
