import assert from "node:assert/strict";
import test from "node:test";
import { verifyReverseDns } from "../src/rdns.ts";

const bot = { id: "fixture-spider", rdns: ["example.com"] };
const date = new Date("2026-11-28T08:00:00Z");
const resolver = "https://cloudflare-dns.com/dns-query";

function fixture(handler) {
  const queries = [];
  const fetch = async (target, options) => {
    assert.equal(target.origin + target.pathname, resolver);
    assert.equal(options.redirect, "error");
    assert.equal(options.headers.Accept, "application/dns-json");
    assert.ok(options.signal instanceof AbortSignal);
    const name = target.searchParams.get("name");
    const type = Number(target.searchParams.get("type"));
    queries.push({ name, type });
    const reply = handler(name, type);
    if (reply instanceof Response) return reply;
    return new Response(JSON.stringify({
      Status: 0, TC: false, Question: [{ name: name + ".", type }],
      Answer: reply.map(({ data, owner = name, recordType = type }) => ({
        name: owner + ".", type: recordType, data,
      })),
    }), { headers: { "Content-Type": "application/dns-json" } });
  };
  return { fetch, queries };
}

test("confirms a vetted IPv4 hostname with two fixed resolver requests", async () => {
  const mock = fixture((name, type) => type === 12
    ? [{ data: "SPIDER1.EXAMPLE.COM." }]
    : [{ data: "192.0.2.10" }, { data: "192.0.2.11" }]);
  const result = await verifyReverseDns(bot, "192.0.2.10", mock.fetch, date);
  assert.match(result.sourceVersion, /^fcrdns-v1:[a-f0-9]{64}$/);
  assert.deepEqual(mock.queries, [
    { name: "10.2.0.192.in-addr.arpa", type: 12 },
    { name: "spider1.example.com", type: 1 },
  ]);

  const other = await verifyReverseDns(bot, "192.0.2.11", mock.fetch, date);
  assert.deepEqual(result, other);
  const tomorrow = new Date("2026-11-29T08:00:00Z");
  assert.notDeepEqual(result, await verifyReverseDns(bot, "192.0.2.10", mock.fetch, tomorrow));
});

test("confirms equivalent IPv6 spellings and IPv4-mapped client addresses", async () => {
  const ipv6 = fixture((name, type) => type === 12
    ? [{ data: "ipv6.example.com." }]
    : [{ data: "2001:0db8:0:0:0:0:0:0042" }]);
  assert.ok(await verifyReverseDns(bot, "2001:db8::42", ipv6.fetch, date));
  assert.equal(ipv6.queries[0].name, "2.4.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.8.b.d.0.1.0.0.2.ip6.arpa");
  assert.equal(ipv6.queries[1].type, 28);

  const ipv4 = fixture((name, type) => type === 12
    ? [{ data: "ipv4.example.com." }]
    : [{ data: "192.0.2.10" }]);
  assert.ok(await verifyReverseDns(bot, "::ffff:192.0.2.10", ipv4.fetch, date));
  assert.equal(ipv4.queries[0].name, "10.2.0.192.in-addr.arpa");
  assert.equal(ipv4.queries[1].type, 1);
});

test("declines suffix lookalikes and an unrelated reverse answer before a forward query", async () => {
  for (const answer of [
    { data: "notexample.com." },
    { data: "example.com.other.net." },
    { data: "spider.example.com.", owner: "11.2.0.192.in-addr.arpa" },
  ]) {
    const mock = fixture(() => [answer]);
    assert.equal(await verifyReverseDns(bot, "192.0.2.10", mock.fetch), undefined);
    assert.equal(mock.queries.length, 1);
  }
});

test("requires a forward answer from the same owner that maps back to the client", async () => {
  for (const answer of [
    { data: "192.0.2.99" },
    { data: "192.0.2.10", owner: "unrelated.example.com" },
    { data: "192.0.2.10", recordType: 5 },
  ]) {
    const mock = fixture((name, type) => type === 12 ? [{ data: "spider.example.com." }] : [answer]);
    assert.equal(await verifyReverseDns(bot, "192.0.2.10", mock.fetch), undefined);
    assert.equal(mock.queries.length, 2);
  }
});

test("fails closed on a resolver error, malformed reply, and an unsupported profile", async () => {
  for (const response of [
    new Response("", { status: 503 }),
    new Response("not json"),
    new Response(JSON.stringify({ Status: 3, TC: false, Answer: [] })),
    new Response("", { status: 302, headers: { Location: "https://another.example" } }),
    new Response("x".repeat(17_000)),
  ]) {
    const mock = fixture(() => response);
    assert.equal(await verifyReverseDns(bot, "192.0.2.10", mock.fetch), undefined);
    assert.equal(mock.queries.length, 1);
  }

  const mock = fixture(() => assert.fail("No DNS request expected"));
  assert.equal(await verifyReverseDns({ ...bot, rdns: [] }, "192.0.2.10", mock.fetch), undefined);
  assert.equal(await verifyReverseDns(bot, "not-an-ip", mock.fetch), undefined);
  assert.equal(mock.queries.length, 0);
});
