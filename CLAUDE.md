# MITRE ATT&CK Defense Explorer — Project Guide

Educational, 100% static web app that maps 14 practical defensive controls to 26 curated
MITRE ATT&CK® Enterprise (v20.1) techniques and shows coverage per technique.

Non-negotiable rules live in `.claude/rules/constraints.md`. Read them before changing anything.

## Stack
- React 18+ (function components + hooks), Vite, Tailwind CSS (v3, PostCSS), `lucide-react` icons
- Python 3 (standard library only) data builder: `scripts/build_attack_json.py`
- Hosting: Cloudflare Workers static assets (`wrangler.jsonc`, serves `dist/`), headers via `public/_headers`. Workers Builds: build `npm run build`, deploy `npx wrangler deploy`

## Folder layout
```
CLAUDE.md
.claude/rules/constraints.md
scripts/build_attack_json.py     # offline, self-contained; writes public/data/attack_mvp.json
public/_headers                  # Cloudflare Pages security headers
public/data/attack_mvp.json      # generated data (committed; regenerate with the script)
src/main.jsx, src/App.jsx, src/index.css
src/hooks/useCoverageCalc.js     # + useCoverageCalc.test.js (Vitest)
src/components/PresetBar.jsx, ControlChecklist.jsx, CoverageBar.jsx,
               MatrixGrid.jsx, TechniqueDrawer.jsx, AttributionFooter.jsx, HowToUse.jsx,
               BiggestWins.jsx (top 3 inactive controls by exposed cleared, then partial upgraded), ShareLink.jsx
src/lib/howToUsePref.js          # remembers 'hide How to use' in localStorage only (+ test)
```

## Static JSON schema (`/data/attack_mvp.json`)
```
meta:       { attack_version: "20.1", generated_at: ISO-8601, attribution, disclaimer, notes[] }
controls:   [{ id, label, category, description, mitigates_mitre_ids: ["M10xx"] }]   # 14
tactics:    [{ id, name, order }]                                                     # 11
techniques: [{ id, name, tactic_ids: ["TA00xx"], plain_english, mitigation_ids: ["M10xx"], mitre_url }]  # 26
```

## Coverage rules (`src/hooks/useCoverageCalc.js`)
For each technique, count ACTIVE controls whose `mitigates_mitre_ids` intersect `technique.mitigation_ids`.
- 0 → `exposed` (rose)   - 1 → `partial` (amber)   - 2+ → `mitigated` (emerald)
- `% Covered` = (partial + mitigated) / total techniques.
Active control IDs are synced to `?controls=id1,id2` for shareable postures.

## Commands
- `python3 scripts/build_attack_json.py` — regenerate data
- `npm run dev` — local dev server
- `npm test` — Vitest unit tests (coverage rules + presets)
- `npm run build` — tests, then production build to `dist/`, then `scripts/check_dist.mjs` (headers + data gate). Cloudflare Pages runs this, so a failure blocks the deploy.
- `npm run build:only` — Vite build without the gate (local debugging only)
- `npm run preview` — serve the built `dist/`
