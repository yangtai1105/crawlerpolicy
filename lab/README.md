# Crawler Policy Lab operations

The apex and news archive use Astro on Vercel. Cloudflare runs four custom domains with separate jobs. [Worker configuration](./wrangler.example.jsonc)

| Host | Function |
| --- | --- |
| `wild.crawlerpolicy.com` | `User-agent: *` observation with two matched page groups |
| `named.crawlerpolicy.com` | Named crawler rules and matched pages |
| `usage.crawlerpolicy.com` | Google-Extended use preference with ordinary Google crawl access in both groups |
| `lab.crawlerpolicy.com` | Public snapshots, signed-out Poppy 1.0 discovery and API, and one WAF control |

## Local verification

Use Node 22 and the repository's pinned Python and site dependencies. The lab fixtures use local keys and synthetic requests.

```sh
node --experimental-strip-types --test lab/tests/*.test.mjs
site/node_modules/.bin/tsc -p lab/tsconfig.json
uv run pytest
uv run ruff check pipeline tests
npm --prefix site run check
npm --prefix site run build
git diff --check
```

`lab/scripts/check-public.mjs` exercises the deployed domains and writes authenticated checkpoints. Run it through the production workflow after rollout approval. The ordinary test commands use fixtures.

## Prepare the Cloudflare zone

1. Review the four DNS names and their effective Cloudflare settings. Custom Domains require an active owned zone and an unused hostname or a matching existing Worker assignment. Review existing CNAME records before attaching a domain. The custom domains share the apex Cloudflare zone. Inspect Managed `robots.txt`, Bot Preference Sync, AI access policies, Bot Fight Mode, WAF, redirects, cache rules, Pseudo IPv4, and visitor IP transforms. Each experiment requires the exact Worker `robots.txt` bytes at the public HTTPS origin and both test pages reaching the Worker. Review bot-specific controls as well as the synthetic probe, since a healthy synthetic request cannot detect an AI-only block. Leave the affected experiment inactive if a compatible setting cannot be scoped to its own hostname. [Managed robots.txt](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/) · [AI access policies](https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/) · [Cloudflare headers](https://developers.cloudflare.com/fundamentals/reference/http-headers/)
2. In the correct Cloudflare account, create a D1 database named `crawler-policy-lab` and an ordinary KV namespace for snapshots and identity-source caches. Copy `lab/wrangler.example.jsonc` to the ignored `lab/wrangler.jsonc` and enter the returned IDs in the `DB` and `SNAPSHOTS` bindings. `LAB_ACTIVE_EXPERIMENTS` and `LAB_WAF_RULE_ID` start empty. `workers_dev`, deployment preview URLs, and Worker request logging are disabled in the example. [D1 commands](https://developers.cloudflare.com/workers/wrangler/commands/d1/) · [KV commands](https://developers.cloudflare.com/workers/wrangler/commands/kv/) · [Custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
3. Apply the checked-in migration to D1 and deploy the Worker with those bindings. Run the example commands from the repository root with an authenticated Wrangler CLI during an approved production setup.

   ```sh
   wrangler d1 create crawler-policy-lab
   wrangler kv namespace create crawler-policy-lab-snapshots
   cp lab/wrangler.example.jsonc lab/wrangler.jsonc
   # Fill in the resource IDs and review the configuration before continuing.
   wrangler d1 migrations apply crawler-policy-lab --remote --config lab/wrangler.jsonc
   wrangler deploy --config lab/wrangler.jsonc
   ```

4. Set Worker secrets with `wrangler secret put NAME --config lab/wrangler.jsonc` or the dashboard. Use independent secrets with sufficient entropy. Keep values in secret storage.

| Setting | Location and purpose |
| --- | --- |
| `LAB_OPERATIONS_TOKEN` | Same secret in Worker and GitHub for synthetic requests, checkpoints, and sampled WAF evidence |
| `LAB_REPLAY_SECRET` | Worker-only secret for short-lived Poppy guest session and replay digests |
| `NEWS_BUDGET_TOKEN` | Same secret in Worker and GitHub for the news evidence and daily model-call reservation |
| `GEMINI_API_KEY` | GitHub secret used by the news job. Source excerpts are the fallback when the model or reservation is unavailable |
| `LAB_CF_ANALYTICS_TOKEN` | Optional GitHub secret with **Zone Analytics Read** limited to the lab zone |
| `LAB_CF_ZONE_ID` | GitHub variable for the optional analytics read |
| `LAB_WAF_RULE_ID` | Same Worker variable and GitHub variable after the lab-only WAF rule is configured |
| `LAB_ACTIVE_EXPERIMENTS` | Worker variable. Comma-separated names from `wildcard`, `named`, `usage`. Empty pauses all three |
| `LAB_ROUND_VERSION` | Worker variable. Starts at `pilot`. Change when replacing a cohort or restarting a policy after intervention |
| `CRAWLER_LAB_ENABLED` | GitHub variable. Set to `true` to run the external checks |
| `LAB_NEWS_ENABLED` | GitHub variable. Set to `true` to let the default-branch news job publish |

## Roll out the experiments

- With `LAB_ACTIVE_EXPERIMENTS` empty, enable `CRAWLER_LAB_ENABLED` and review the first external check. The [workflow](../.github/workflows/lab-public-check.yml) runs at minute 17 every six hours UTC. It confirms the `200` responses for `/robots.txt` and both probe groups, compares the public policy body hash, and verifies three independent insert receipts for each host. Check `/v1/summary.json` after the first daily publish and use the Worker Cron history to confirm identity refresh and snapshot jobs succeeded.
- After the per-host security and response checks pass, add the corresponding names to `LAB_ACTIVE_EXPERIMENTS` and apply the Worker configuration. Each round opens its links after at least 72 elapsed hours of consecutive successful public checkpoints. Wait for 30 fully healthy UTC days and sufficient verified allowed-page samples before publishing an observation that is consistent with the rule. Identity-source expiry or a failed checkpoint reduces usable coverage.
- On `lab.crawlerpolicy.com`, verify `/.well-known/poppy.json` and its OpenAPI link. Use the local signature fixtures to verify Poppy-only, WBA-only and paired signed requests with lab-owned test keys. Production request evidence is based on natural traffic. A discovery fetch contributes only to the discovery count. A signed result uses the guest read-only `/poppy/results` operation, and public data is also available through the regular `/v1/summary.json` endpoint.
- Confirm the default branch contains the schedule retirement, then check GitHub Actions for the last scheduled runs and any in-flight legacy job. Confirm that Vercel is linked to the production branch and builds commits that change the repository's `content/news` directory. Set `LAB_NEWS_ENABLED=true` when the new publishing workflow may write to the default branch. The [workflow](../.github/workflows/lab-news.yml) runs at 08:12 UTC, commits only changes, and preserves one D1-backed model attempt per UTC day. A newly enabled source starts with a silent baseline.

## Optional WAF evidence

Add one **Block** custom rule scoped to the precise test host and path. Its control at `/enforcement/control` should still return `200`. Copy the new rule ID to both `LAB_WAF_RULE_ID` locations. The GraphQL query is optional. With the restricted analytics token and zone ID, the external check verifies the action, hostname, path, rule ID and sampled Security Event. The event for the current Ray ID is preferred, and an earlier matching event can establish that the rule acted at that earlier time. An HTTP `403` alone is a smoke-check result. [Custom rules](https://developers.cloudflare.com/waf/custom-rules/) · [Security Events](https://developers.cloudflare.com/waf/analytics/security-events/) · [Analytics permissions](https://developers.cloudflare.com/observability/logs/datasets/)

```text
(http.host eq "lab.crawlerpolicy.com" and http.request.uri.path eq "/enforcement/blocked")
```

## Monitor and roll back

- Worker cron refreshes all identity sources at 03:00 UTC. Key directories, pinned Poppy client metadata, and the SAIL address list refresh again at minutes 15 and 45. Source expiry continues to apply if a refresh fails. The small set of registered DNS profiles use forward-confirmed reverse DNS via Cloudflare's resolver during the request. DNS-confirmed requests can support a positive observation. A consistency result requires an independently monitored, fresh network or signer source for each closed slot.
- The daily 04:12 UTC report publishes to `/v1/summary.json`, `/v1/evidence.csv`, and `/v1/snapshots/YYYY-MM-DD.json`. D1 retains the observation window and short-lived replay state. Each host and six-hour slot has its own KV fault marker. Publication rechecks those markers before using stored probe results. If the report exceeds the pilot's 900 grouped observations per snapshot, it flags the truncation and suppresses consistency conclusions. Separate the timestamp of the last successful report from a current coverage gap.
- Pilot within the existing Cloudflare Pro zone and account free quotas. Check Worker CPU and request limits, D1 row use, and KV storage during preflight and at the 30-, 60-, and 90-day reviews. Test that signed requests and daily aggregation complete on the actual Worker tier. If limits or unexpected infrastructure interventions affect a cohort, remove its name from `LAB_ACTIVE_EXPERIMENTS` and treat the affected window as incomplete. [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) · [KV pricing](https://developers.cloudflare.com/kv/platform/pricing/)
- To pause experiment links and public probe pages, clear `LAB_ACTIVE_EXPERIMENTS` and apply the Worker configuration. To pause short news or checks, turn off the relevant GitHub opt-in variable. Revert the dedicated WAF rule and clear its ID to pause the enforcement demonstration. Preserve the D1 and KV resources and the published snapshots for audit. Roll back to a Worker release compatible with the existing database. Use a new `LAB_ROUND_VERSION` after policy drift to obtain fresh test paths and repeat preflight and warm-up.
