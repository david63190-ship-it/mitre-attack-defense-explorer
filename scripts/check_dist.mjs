// Post-build gate: fails the build (and therefore the Cloudflare Pages deploy)
// if the security headers or the ATT&CK data in dist/ are missing or wrong.
// Runs automatically as part of `npm run build`. Node built-ins only.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const errors = []
const check = (ok, msg) => { if (!ok) errors.push(msg) }

// 1. Security headers (constraints.md rule 2)
let headers = ''
try { headers = readFileSync(`${dist}_headers`, 'utf8') } catch { errors.push('dist/_headers is missing') }
const csp = (headers.match(/^\s*Content-Security-Policy:\s*(.+)$/im) || [])[1] || ''
check(csp, 'Content-Security-Policy header missing')
check(/default-src 'self'/.test(csp), "CSP must include default-src 'self'")
check(/script-src 'self'(;|$)/.test(csp), "CSP script-src must be 'self' only")
check(/frame-ancestors 'none'/.test(csp), "CSP must include frame-ancestors 'none'")
check(/object-src 'none'/.test(csp), "CSP must include object-src 'none'")
check(!/unsafe-eval|unsafe-inline/.test(csp), 'CSP must not allow unsafe-eval or unsafe-inline')
check(!/https?:\/\//.test(csp), 'CSP must not allow external origins')
check(/^\s*Strict-Transport-Security:\s*max-age=[1-9]/im.test(headers), 'Strict-Transport-Security missing')
check(/^\s*X-Content-Type-Options:\s*nosniff/im.test(headers), 'X-Content-Type-Options: nosniff missing')
check(/^\s*X-Frame-Options:\s*DENY/im.test(headers), 'X-Frame-Options: DENY missing')
check(/^\s*Referrer-Policy:\s*strict-origin-when-cross-origin/im.test(headers), 'Referrer-Policy missing')

// 2. index.html: no inline or external scripts
let html = ''
try { html = readFileSync(`${dist}index.html`, 'utf8') } catch { errors.push('dist/index.html is missing') }
for (const tag of html.match(/<script\b[^>]*>/gi) || []) {
  const src = (tag.match(/\bsrc="([^"]*)"/i) || [])[1]
  check(src && src.startsWith('/assets/'), `index.html has an inline or external script: ${tag}`)
}
check(!/<link[^>]+href="https?:\/\//i.test(html), 'index.html loads an external stylesheet or resource')

// 3. ATT&CK data integrity (constraints.md rule 3 + schema in CLAUDE.md)
let data = null
try { data = JSON.parse(readFileSync(`${dist}data/attack_mvp.json`, 'utf8')) } catch (e) { errors.push(`dist/data/attack_mvp.json unreadable: ${e.message}`) }
if (data) {
  const { meta = {}, controls = [], tactics = [], techniques = [] } = data
  check(/^\d+\.\d+$/.test(String(meta.attack_version)), 'meta.attack_version missing')
  check(String(meta.attribution).includes('© The MITRE Corporation'), 'meta.attribution must credit The MITRE Corporation')
  check(meta.disclaimer, 'meta.disclaimer missing')
  check(controls.length === 14, `expected 14 controls, got ${controls.length}`)
  check(tactics.length === 11, `expected 11 tactics, got ${tactics.length}`)
  check(techniques.length >= 25, `expected at least 25 techniques, got ${techniques.length}`)
  const tacticIds = new Set(tactics.map((t) => t.id))
  for (const c of controls) {
    check(/^ctrl-[a-z0-9-]+$/.test(c.id), `bad control id: ${c.id}`)
    check((c.mitigates_mitre_ids || []).every((m) => /^M\d{4}$/.test(m)), `bad mitigation id in ${c.id}`)
  }
  for (const t of techniques) {
    check(/^T\d{4}(\.\d{3})?$/.test(t.id), `bad technique id: ${t.id}`)
    const want = `https://attack.mitre.org/techniques/${t.id.replace('.', '/')}/`
    check(t.mitre_url === want, `${t.id} mitre_url must be ${want}, got ${t.mitre_url}`)
    check((t.tactic_ids || []).length && t.tactic_ids.every((id) => tacticIds.has(id)), `${t.id} has an unknown tactic`)
    check((t.mitigation_ids || []).every((m) => /^M\d{4}$/.test(m)), `bad mitigation id in ${t.id}`)
  }
}

if (errors.length) {
  console.error(`check_dist: ${errors.length} problem(s), refusing to ship this build:`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}
console.log('check_dist: security headers, index.html and ATT&CK data OK')
