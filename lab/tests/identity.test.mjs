import assert from "node:assert/strict";
import test from "node:test";
import {
  connectingAddress, findPoppyProfile, findWbaProfile, freshSource, hasFreshIdentitySource, identityForNetwork,
  matchUserAgent, poppyKeys, refreshIdentitySources, registry, wbaKeys,
} from "../src/identity.ts";

const now = new Date("2026-11-28T12:00:00Z");
const keyDirectory = "https://chatgpt.com/.well-known/http-message-signatures-directory";
const museDirectory = "https://muse.ai/poppy/jwks.json";
const museClient = "https://muse.ai/poppy/agent.json";
const googleCommon = "https://developers.google.com/static/crawling/ipranges/common-crawlers.json";
const amazonDirectory = "https://developer.amazon.com/amazonbot/ip-addresses/";
const claudeSail = "https://claude.com/.well-known/sail";
const gptbotList = "https://openai.com/gptbot.json";
const searchList = "https://openai.com/searchbot.json";
const sharedClaude = "https://claude.com/crawling/bots.json";
const kimiList = "https://www.kimi.ai/policies/kimi-searchbot.json";

function source(data, version = "initial", fetchedAt = new Date(now.getTime() - 60_000)) {
  return { data, version, fetchedAt: fetchedAt.toISOString() };
}

const verifiedClaudeSail = `schema = "draft-kelley-webbotauth-sail-00"
modified = 2026-11-20T00:00:00Z
expires_after = 3600

[[prefix_sets]]
name = "agentic-browser-use"
exclusive = true
ipv4_prefixes = [
  "192.0.2.33", # a dedicated egress address
  "203.0.113.96/28",
]

[[services]]
name = "Claude-Agent"
exhaustive = true
prefix_sets = ["agentic-browser-use"]
`;

test("registry uses unique identities, known operators, and HTTPS provenance", () => {
  const operators = new Set(registry.operators.map(({ id }) => id));
  assert.equal(operators.size, registry.operators.length);
  assert.equal(new Set(registry.bots.map(({ id }) => id)).size, registry.bots.length);
  for (const bot of registry.bots) {
    assert.ok(operators.has(bot.operator), bot.id);
    assert.ok(bot.roles.length, bot.id);
    assert.ok(!bot.rep || /^[a-z_-]+$/i.test(bot.rep), bot.id);
    for (const source of [...bot.networks ?? [], ...bot.sources ?? []]) {
      assert.equal(new URL(source.url).protocol, "https:");
    }
  }
  for (const policy of registry.policies) {
    assert.ok(!registry.bots.some(({ ua }) => ua === policy.name));
  }
});

test("User-Agent is matched by complete token and conflicting claims are withheld", () => {
  assert.equal(matchUserAgent("Mozilla/5.0 (compatible; GPTBot/1.0; +https://openai.com/gptbot)")?.id, "gptbot");
  assert.equal(matchUserAgent("GoogleOther/1.0")?.id, "googleother");
  assert.equal(matchUserAgent("Mozilla/5.0 (+https://example.com/GPTBot)")?.id, undefined);
  assert.equal(matchUserAgent("GoogleOther-Image")?.id, undefined);
  assert.equal(matchUserAgent("A-GPTBot/1.0")?.id, undefined);
  assert.equal(matchUserAgent("GPTBot/1.0 OAI-SearchBot/1.0")?.id, undefined);
  assert.equal(matchUserAgent("Google-Extended/1.0")?.id, undefined);
});

test("address attribution handles valid IPv4, IPv6, embedded IPv4, and stale lists", () => {
  const sources = {
    [googleCommon]: source({ prefixes: [{ ipv4Prefix: "192.0.2.32/28" }, { ipv6Prefix: "2001:db8:1234::/48" }] }),
    [sharedClaude]: source(["203.0.113.21"]),
  };
  assert.equal(identityForNetwork("Googlebot/2.1", "192.0.2.47", sources, now)?.level, "product");
  assert.equal(identityForNetwork("GoogleOther/1.0", "::ffff:192.0.2.37", sources, now)?.bot.id, "googleother");
  assert.equal(identityForNetwork("GoogleOther/1.0", "2001:db8:1234:0::a", sources, now)?.level, "product");
  assert.equal(identityForNetwork("Googlebot/2.1", "192.0.2.48", sources, now)?.level, "claim");
  assert.equal(identityForNetwork("Googlebot/2.1", "192.0.2.48,203.0.113.100", sources, now)?.level, "claim");
  assert.equal(identityForNetwork("ClaudeBot/1.0", "203.0.113.21", sources, now)?.level, "operator");
  assert.equal(identityForNetwork("ClaudeBot/1.0", "203.0.113.21", sources, new Date("2026-12-02"))?.level, "claim");
});

test("retains Cloudflare IPv6 under pseudo-IP overwrite and excludes Worker subrequest addresses", () => {
  const headers = new Headers({ "cf-connecting-ip": "245.0.0.1", "cf-connecting-ipv6": "2001:db8::1" });
  assert.equal(connectingAddress(headers), "2001:db8::1");
  headers.set("cf-connecting-ip", "192.0.2.101");
  assert.equal(connectingAddress(headers), "192.0.2.101");
  headers.set("cf-worker", "another-zone.example");
  assert.equal(connectingAddress(headers), "");
  assert.equal(connectingAddress(new Headers({ "cf-connecting-ipv6": "2001:db8::1" })), "");
});

test("overlapping or shared network lists corroborate the operator without assigning a product", () => {
  const sources = {
    [gptbotList]: source({ prefixes: ["192.0.2.0/24"] }),
    [searchList]: source({ prefixes: ["192.0.2.10/32"] }),
    [kimiList]: source({ prefixes: ["203.0.113.21/32"] }),
  };
  assert.equal(identityForNetwork("GPTBot/1.0", "192.0.2.10", sources, now)?.level, "operator");
  assert.equal(identityForNetwork("GPTBot/1.0", "192.0.2.11", sources, now)?.level, "product");
  assert.equal(identityForNetwork("Kimi-SearchBot/1.0", "203.0.113.21", sources, now)?.level, "operator");
  assert.equal(hasFreshIdentitySource(matchUserAgent("Kimi-SearchBot/1.0"), sources, now), false);
});

test("refreshes pinned directories only, validates HTML, SAIL and key formats, and expires on source TTL", async () => {
  const expiry = new Date(now.getTime() + 3_600_000);
  const previous = {
    "https://unlisted.example/keys": source({ keys: [] }),
    [searchList]: source({ prefixes: ["203.0.113.21/32"] }),
  };
  const visited = [];
  const fixtures = {
    [googleCommon]: new Response(JSON.stringify({ prefixes: [{ ipv6Prefix: "2001:db8:1234::/48" }] })),
    [amazonDirectory]: new Response('<pre class="json"><code>{&quot;prefixes&quot;:[{&quot;ipv4Prefix&quot;:&quot;192.0.2.77&quot;}]}</code></pre>'),
    [keyDirectory]: new Response(JSON.stringify({ keys: [{ kty: "OKP", crv: "Ed25519", x: "AA", d: "strip" }] }), {
      headers: { "Cache-Control": "max-age=3601", Age: "1" },
    }),
    [museDirectory]: new Response(JSON.stringify({ keys: [{ kty: "EC", kid: "fixture", crv: "P-256", x: "AA", y: "AA" }] })),
    [museClient]: new Response(JSON.stringify({ client_id: museClient, jwks_uri: museDirectory })),
    [claudeSail]: new Response(verifiedClaudeSail),
    [searchList]: new Response('{"error":"schema drift"}'),
  };
  const refreshed = await refreshIdentitySources(previous, { now, fetch: async (url, init) => {
    assert.equal(init.redirect, "error");
    visited.push(url);
    return fixtures[url] ?? new Response(null, { status: 404 });
  } });
  assert.equal(new Set(visited).size, visited.length);
  assert.ok(visited.length < 50);
  assert.ok(!visited.some((url) => url.includes("unlisted.example")));
  assert.ok(!refreshed["https://unlisted.example/keys"]);
  assert.equal(refreshed[searchList], previous[searchList]);
  assert.match(refreshed[amazonDirectory].version, /^[0-9a-f]{64}$/);
  assert.equal(identityForNetwork("Amazonbot/0.1", "192.0.2.77", refreshed, now)?.level, "product");
  assert.equal(identityForNetwork("Claude-Agent/1.0", "203.0.113.99", refreshed, now)?.level, "product");
  assert.equal(freshSource(refreshed, claudeSail, expiry), undefined);
  assert.equal(wbaKeys(refreshed, "https://chatgpt.com/", now)?.identity, "chatgpt-work-browser");
  assert.equal(wbaKeys(refreshed, keyDirectory, now)?.keys[0].d, undefined);
  assert.equal(wbaKeys(refreshed, "https://chatgpt.com", expiry), undefined);
  assert.equal(poppyKeys(refreshed, museClient, now)?.identity, "meta-muse");
  assert.equal(poppyKeys({
    ...refreshed, [museClient]: source({ client_id: museClient, jwks_uri: "https://unlisted.example/keys" }),
  }, museClient, now), undefined);
  assert.equal(findPoppyProfile(`${museClient}?ignored=true`), undefined);
  assert.equal(findWbaProfile("https://chatgpt.com/other/key-set"), undefined);
});
