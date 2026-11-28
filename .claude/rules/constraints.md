# Non-negotiable constraints

1. **100% static architecture.** No backend, no database, no runtime external API calls.
   All data loads from `/data/attack_mvp.json` (same origin). No analytics, no CDNs, no web fonts from third parties.
2. **Security headers required.** `public/_headers` (Cloudflare Pages) must set:
   - strict `Content-Security-Policy` — no `unsafe-eval`, self-hosted assets only (`'self'`)
   - `Strict-Transport-Security`
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Referrer-Policy: strict-origin-when-cross-origin`
3. **MITRE attribution required.** Include "This project makes use of ATT&CK®. © The MITRE Corporation."
   and an educational-only disclaimer in BOTH the footer UI and the JSON `meta`.
4. **No live deployment.** Do NOT run `wrangler pages deploy` or push to Git. Stop after `npm run build` succeeds locally.
5. The data builder must be self-contained and succeed offline (no network downloads).
