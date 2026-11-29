import assert from "node:assert/strict";
import test from "node:test";
import { verifyPoppy, verifyWba } from "../src/signatures.ts";
import { handle } from "../src/worker.ts";

const now = new Date("2026-11-28T12:00:00Z");
const timestamp = now.getTime() / 1000;
const origin = "https://lab.crawlerpolicy.com";
const endpoint = `${origin}/poppy/results`;
const signer = "https://agent.example";
const client = `${signer}/poppy/agent.json`;
const encoder = new TextEncoder();
const ecImport = { name: "ECDSA", namedCurve: "P-256" };
const ecSign = { name: "ECDSA", hash: "SHA-256" };

async function keys(algorithm) {
  const { publicKey, privateKey } = await crypto.subtle.generateKey(algorithm, true, ["sign", "verify"]);
  return { jwk: await crypto.subtle.exportKey("jwk", publicKey), privateKey };
}

async function fingerprint(jwk) {
  const names = jwk.kty === "RSA" ? ["e", "kty", "n"] : jwk.kty === "EC"
    ? ["crv", "kty", "x", "y"]
    : ["crv", "kty", "x"];
  const fields = Object.fromEntries(names.map((name) => [name, jwk[name]]));
  return Buffer.from(await crypto.subtle.digest("SHA-256", encoder.encode(JSON.stringify(fields))))
    .toString("base64url");
}

function lookup(expected, jwk) {
  return async (id) => id === expected ? { identity: "fixture-agent", keys: [jwk], version: "fixture-key-set" } : undefined;
}

async function signedWba(key, options = {}) {
  const {
    legacy = false, target = true, expires = timestamp + 80,
    poppy, signingTarget = endpoint, label = "agent", explicitAlgorithm = true, signerId = signer,
  } = options;
  const url = new URL(signingTarget);
  const agent = JSON.stringify(signerId);
  const agentComponent = legacy ? '"signature-agent"' : `"signature-agent";key="${label}"`;
  const components = [['"@authority"', url.host], [agentComponent, agent]];
  if (target) components.push(['"@method"', "GET"], ['"@path"', url.pathname]);
  if (poppy) components.push(['"poppy-session"', poppy]);
  const input = `(${components.map(([name]) => name).join(" ")})` +
    `;created=${timestamp - 2};keyid="${await fingerprint(key.jwk)}"` +
    `${explicitAlgorithm ? ';alg="ed25519"' : ""};expires=${expires};tag="web-bot-auth"`;
  const base = [...components, ['"@signature-params"', input]].map(([name, value]) => `${name}: ${value}`).join("\n");
  const signature = Buffer.from(await crypto.subtle.sign("Ed25519", key.privateKey, encoder.encode(base))).toString("base64");
  const headers = {
    "Signature-Agent": legacy ? agent : `${label}=${agent}`,
    "Signature-Input": `${label}=${input}`,
    "Signature": `${label}=:${signature}:`,
  };
  if (poppy) Object.assign(headers, { "Poppy-Version": "1.0", "Poppy-Session": poppy });
  return headers;
}

async function signedJwt(header, claims, key, sign = ecSign) {
  const body = [header, claims].map((value) => Buffer.from(JSON.stringify(value)).toString("base64url")).join(".");
  const proof = await crypto.subtle.sign(sign, key.privateKey, encoder.encode(body));
  return `${body}.${Buffer.from(proof).toString("base64url")}`;
}

async function poppyFixture({ header = {}, claims = {}, delegation = {}, useRsa = false, clientId = client } = {}) {
  const rsaImport = {
    name: "RSA-PSS", hash: "SHA-384", modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]),
  };
  const operator = await keys(useRsa ? rsaImport : ecImport);
  const delegated = await keys(ecImport);
  operator.jwk.kid = "fixture-operator-key";
  const delegatedProof = await signedJwt({
    typ: "poppy-delegation+jwt", kid: operator.jwk.kid, alg: useRsa ? "PS384" : "ES256",
  }, {
    iss: clientId, cnf: { jwk: delegated.jwk }, iat: timestamp - 600, exp: timestamp + 600,
    jti: "test-delegation-id", ...delegation,
  }, operator, useRsa ? { name: "RSA-PSS", saltLength: 48 } : ecSign);
  const proof = await signedJwt({
    typ: "poppy-session+jwt", kid: await fingerprint(delegated.jwk), alg: "ES256",
    poppy_dlg: delegatedProof, ...header,
  }, {
    iss: clientId, aud: origin, sid: "test_session", sub: "test-subject", htm: "GET",
    htu: endpoint, iat: timestamp - 1, jti: "test-session-jti", ...claims,
  }, delegated);
  return { proof, lookup: lookup(clientId, operator.jwk), operator };
}

function poppyRequest(proof, destination = endpoint, version = "1.0") {
  return new Request(destination, {
    headers: { "Poppy-Session": proof, "Poppy-Version": version },
  });
}

test("WBA verifies both operator formats and distinguishes authority from target coverage", async () => {
  const operator = await keys("Ed25519");
  const trusted = lookup(signer, operator.jwk);
  for (const legacy of [true, false]) {
    const headers = await signedWba(operator, { legacy, explicitAlgorithm: legacy });
    const result = await verifyWba(new Request(endpoint, { headers }), trusted, now);
    assert.equal(result.status, "valid");
    assert.equal(result.identity, "fixture-agent");
    assert.equal(result.targetBound, true);
    assert.equal((await verifyWba(new Request(`${origin}/another`, { headers }), trusted, now)).status, "invalid");
  }

  const headers = await signedWba(operator, { target: false });
  const result = await verifyWba(new Request(endpoint, { headers }), trusted, now);
  assert.equal(result.status, "valid");
  assert.equal(result.targetBound, false);
});

test("WBA distinguishes absent proof, expiry, unknown key, and mismatched dictionary label", async () => {
  const operator = await keys("Ed25519");
  const trusted = lookup(signer, operator.jwk);
  const headers = await signedWba(operator);
  const expired = await signedWba(operator, { expires: timestamp });
  assert.equal((await verifyWba(new Request(endpoint), trusted, now)).status, "absent");
  assert.equal((await verifyWba(new Request(endpoint, { headers }), async () => undefined, now)).status, "unavailable");
  assert.equal((await verifyWba(new Request(endpoint, { headers: expired }), trusted, now)).status, "invalid");
  const mismatched = { ...headers, "Signature-Agent": `other="${signer}"` };
  assert.equal((await verifyWba(new Request(endpoint, { headers: mismatched }), trusted, now)).status, "invalid");
});

test("Poppy accepts a signed-out session and protects per-user fingerprints", async () => {
  const fixture = await poppyFixture();
  const result = await verifyPoppy(poppyRequest(fixture.proof), fixture.lookup, now);
  assert.equal(result.status, "valid");
  assert.equal(result.version, "1.0");
  assert.equal(result.keyFingerprint, await fingerprint(fixture.operator.jwk));
  assert.deepEqual(result.replay, {
    client, jti: "test-session-jti", expiresAt: timestamp + 60,
  });
  assert.equal((await verifyPoppy(poppyRequest(fixture.proof, `${endpoint}?format=json`), fixture.lookup, now)).status, "valid");
  assert.equal((await verifyPoppy(poppyRequest(fixture.proof, `${origin}/other`), fixture.lookup, now)).status, "invalid");
  assert.equal((await verifyPoppy(poppyRequest(fixture.proof, endpoint, "0.4"), fixture.lookup, now)).reason, "version");
  assert.equal((await verifyPoppy(poppyRequest(fixture.proof, endpoint, "2.0"), fixture.lookup, now)).reason, "version");
  const compatible = await verifyPoppy(poppyRequest(fixture.proof, endpoint, "1.3"), fixture.lookup, now);
  assert.equal(compatible.status, "valid");
  assert.equal(compatible.version, "1.3");
  assert.equal((await verifyPoppy(poppyRequest(fixture.proof), async () => undefined, now)).status, "unavailable");
});

test("Poppy rejects a stale session, bad authority, delegated key mismatch, and unauthorized headers", async () => {
  for (const overrides of [
    { claims: { iat: timestamp - 61 } },
    { claims: { aud: "https://other.example" } },
    { header: { kid: "wrong-fingerprint" } },
    { claims: { ath: "unexpected" } },
    { delegation: { exp: timestamp - 1 } },
  ]) {
    const fixture = await poppyFixture(overrides);
    assert.equal((await verifyPoppy(poppyRequest(fixture.proof), fixture.lookup, now)).status, "invalid");
  }
  const fixture = await poppyFixture();
  const request = poppyRequest(fixture.proof);
  request.headers.set("Authorization", "Bearer fixture");
  assert.equal((await verifyPoppy(request, fixture.lookup, now)).status, "invalid");
});

test("PS384 Poppy delegation and a WBA signature can verify independently on the same request", async () => {
  const fixture = await poppyFixture({ useRsa: true });
  const operator = await keys("Ed25519");
  const headers = await signedWba(operator, { poppy: fixture.proof });
  const request = new Request(endpoint, { headers });
  assert.equal((await verifyPoppy(request, fixture.lookup, now)).status, "valid");
  const wba = await verifyWba(request, lookup(signer, operator.jwk), now);
  assert.equal(wba.status, "valid");
  assert.ok(wba.covered.includes("poppy-session"));
  const replacement = new Request(endpoint, { headers: { ...headers, "Poppy-Session": "invalid.jwt.value" } });
  assert.equal((await verifyWba(replacement, lookup(signer, operator.jwk), now)).status, "invalid");
});

test("the live Worker handler records WBA-only, Poppy-only and dual-signed guest evidence", async () => {
  const muse = "https://muse.ai";
  const wbaUrl = `${muse}/.well-known/http-message-signatures-directory`;
  const clientId = `${muse}/poppy/agent.json`;
  const poppyUrl = `${muse}/poppy/jwks.json`;
  const operator = await keys("Ed25519");
  const guest = await poppyFixture({ clientId });
  const dual = await poppyFixture({ clientId, claims: { jti: "another-session-proof-id" } });
  const versioned = (data) => ({ data, fetchedAt: now.toISOString(), version: "fixture" });
  const sources = {
    [wbaUrl]: versioned({ keys: [operator.jwk] }),
    [clientId]: versioned({ client_id: clientId, jwks_uri: poppyUrl }),
    [poppyUrl]: versioned({ keys: [guest.operator.jwk] }),
  };
  // Both Poppy requests need the same trusted operator JWKS. Sign the second
  // request with the fixture's new operator and switch the test cache first.
  const events = [];
  const storedReplays = new Set();
  function envFor(keys) {
    return {
      LAB_REPLAY_SECRET: "fixture-replay-secret",
      SNAPSHOTS: { async get(key) { return key === "official-identity-sources" ? keys : null; } },
      DB: { prepare(sql) {
        return { bind(...values) {
          return { async run() {
            if (sql.startsWith("INSERT OR IGNORE INTO lab_replays")) {
              if (storedReplays.has(values[0])) return { meta: { changes: 0 } };
              storedReplays.add(values[0]);
            }
            const fields = /^INSERT INTO lab_events \(([^)]+)\)/.exec(sql);
            if (fields) events.push(Object.fromEntries(fields[1].split(",").map((field, index) => [field, values[index]])));
            return { meta: { changes: 1 } };
          } };
        } };
      } },
    };
  }
  const env = envFor(sources);
  const wba = await signedWba(operator, { signerId: muse, signingTarget: origin + "/" });
  assert.equal((await handle(new Request(origin + "/", { headers: wba }), env, now)).status, 200);
  assert.equal((await handle(poppyRequest(guest.proof), env, now)).status, 200);
  assert.equal((await handle(poppyRequest(guest.proof), env, now)).status, 400);
  const dualHeaders = await signedWba(operator, { signerId: muse, poppy: dual.proof });
  assert.equal((await handle(new Request(endpoint, { headers: dualHeaders }), envFor({
    ...sources, [poppyUrl]: versioned({ keys: [dual.operator.jwk] }),
  }), now)).status, 200);
  assert.deepEqual(events.map(({ identity, wba, poppy }) => [identity, wba, poppy]), [
    ["wba-target", "valid", "absent"], ["poppy-request", "absent", "valid"],
    ["unknown", "absent", "invalid"], ["poppy-request", "valid", "valid"],
  ]);
  assert.doesNotMatch(JSON.stringify(events), /test-subject|test_session|test-session-jti|eyJ[A-Za-z0-9_]{20}/);
});
