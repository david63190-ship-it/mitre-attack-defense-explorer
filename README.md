# ATT&CK Defense Explorer

Educational, 100% static React + Vite + Tailwind app mapping 14 practical defensive controls to 25 curated
MITRE ATT&CK® Enterprise v20.1 techniques. See `CLAUDE.md` for the stack, schema and coverage rules.

```bash
npm install
python3 scripts/build_attack_json.py   # regenerate public/data/attack_mvp.json (offline)
npm run dev                            # local dev server
npm run build                          # production build to dist/
```

This project makes use of ATT&CK®. © The MITRE Corporation. Educational use only.
