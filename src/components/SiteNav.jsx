import { useEffect, useRef, useState } from 'react'
import '../sdfnav.css'

// Shared SharpDataFlow top menu, copied from www.sharpdataflow.com.au (03/12/2026).
// Re-implemented as React (no inline script) so it passes this site's strict CSP.
const WWW = 'https://www.sharpdataflow.com.au'

const MENUS = [
  { id: 'pss', label: 'PSS Solver', items: [
    ['PSS Solver', 'https://solver.sharpdataflow.com.au/'],
    ['Diagnostic Scorecard', 'https://dev10x.sharpdataflow.com.au/#diagnostic'],
    ['Forensic Audit', 'https://dev10x.sharpdataflow.com.au/#forensic-audit'],
    ['Contradiction Engine', 'https://dev10x.sharpdataflow.com.au/#contradiction-engine'],
    ['PSS Solver home', 'https://dev10x.sharpdataflow.com.au/'],
  ] },
  { id: 'samples', label: 'Samples', items: [
    ['Sample Explorer', `${WWW}/sample-explorer`],
    ['Meridian case summary', `${WWW}/meridian`],
    ['Request the sample pack', `${WWW}/#samples`],
  ] },
  { id: 'services', label: 'Services', items: [
    ['Client Health Check', `${WWW}/health-check`],
    ['Client Screener (batch)', 'https://healthcheck.sharpdataflow.com.au/'],
    ['How it works', `${WWW}/#how`],
    ['Process Map', `${WWW}/process-map`],
    ['Pricing', `${WWW}/#pricing`],
  ] },
  { id: 'businesstools', label: 'Business Tools', items: [
    ['Cash-Flow Diagnostic', 'https://tools.sharpdataflow.com.au/cash-flow/'],
    ['Café Margin Intelligence', 'https://tools.sharpdataflow.com.au/cafe/'],
    ['Ageing & Working Capital', 'https://ageing.sharpdataflow.com.au/'],
    ['Model Workbench', 'https://model.sharpdataflow.com.au/'],
    ['Calculator', `${WWW}/calculator`],
    ['Financial Calculators', `${WWW}/calculators/`],
    ['Industry Benchmarks', `${WWW}/benchmarks/`],
    ['Property Investment Model', 'https://property.sharpdataflow.com.au/'],
    ['Free Invoice', 'https://invoice.sharpdataflow.com.au/'],
    ['See all tools', 'https://tools.sharpdataflow.com.au/'],
  ] },
  { id: 'itsecurity', label: 'IT & Security', current: true, items: [
    ['Email & Domain Security Check', `${WWW}/security-check`],
    ['Essential Eight Self-Assessment', `${WWW}/essential-eight`],
    ['Computer Support Checker', 'https://tools.sharpdataflow.com.au/os-support/'],
    ['Device Refresh Planner', 'https://tools.sharpdataflow.com.au/device-refresh/'],
    ['MITRE ATT&CK (Educational)', '/', true],
  ] },
  { id: 'aboutmenu', label: 'About', right: true, items: [
    ['About', `${WWW}/#about`],
    ['FAQ', `${WWW}/#faq`],
    ['Contact', `${WWW}/#contact`],
    ['Site Map', `${WWW}/site-map`],
  ] },
]

const isDesktop = () => window.matchMedia('(min-width:1021px)').matches

const Chevron = () => (
  <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
)

export default function SiteNav() {
  const rootRef = useRef(null)
  const timer = useRef(null)
  const [openDd, setOpenDd] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  const closeAll = () => { setOpenDd(null); setMobileOpen(false) }

  useEffect(() => {
    const onDocClick = (e) => { if (rootRef.current && !rootRef.current.contains(e.target)) closeAll() }
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      const btn = rootRef.current?.querySelector('.sdfnav-dd>button[aria-expanded="true"]')
      closeAll()
      if (btn) btn.focus()
    }
    const onResize = () => { if (isDesktop()) setMobileOpen(false) }
    document.addEventListener('click', onDocClick)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('click', onDocClick)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
      clearTimeout(timer.current)
    }
  }, [])

  return (
    <>
    <div className="sdfstrip" id="sdfstrip"><div className="sdfstrip-in">
      <a href="mailto:info@sharpdataflow.com.au"><span className="sdfstrip-l">Email: </span>info@sharpdataflow.com.au</a>
      <a href="tel:+61435296096"><span className="sdfstrip-l">Phone: </span>0435 296 096</a>
    </div></div>
    <header className="sdfnav" id="sdfnav" ref={rootRef}>
      <div className="sdfnav-in">
        <a className="sdfnav-logo" href={`${WWW}/`}>Sharp<span>Data</span>Flow</a>
        <button type="button" className="sdfnav-toggle" aria-expanded={mobileOpen} aria-controls="sdfnav-links"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          onClick={(e) => { e.stopPropagation(); if (mobileOpen) closeAll(); else setMobileOpen(true) }}>
          <span></span><span></span><span></span>
        </button>
        <nav className={`sdfnav-links${mobileOpen ? ' open' : ''}`} id="sdfnav-links" aria-label="Main"
          onClick={(e) => { if (e.target.closest && e.target.closest('a')) closeAll() }}>
          {MENUS.map((m) => (
            <div key={m.id} className={`sdfnav-dd${m.current ? ' is-current' : ''}`}
              onMouseEnter={() => { if (isDesktop()) { clearTimeout(timer.current); setOpenDd(m.id) } }}
              onMouseLeave={() => { if (isDesktop()) { timer.current = setTimeout(() => setOpenDd((o) => (o === m.id ? null : o)), 180) } }}>
              <button type="button" aria-expanded={openDd === m.id} aria-controls={`sdfnav-m-${m.id}`}
                onClick={(e) => { e.stopPropagation(); setOpenDd((o) => (o === m.id && !isDesktop() ? null : m.id)) }}>
                {m.label} <Chevron />
              </button>
              <ul className={`sdfnav-menu${m.right ? ' is-right' : ''}`} id={`sdfnav-m-${m.id}`}>
                {m.items.map(([label, href, here]) => (
                  <li key={label}>
                    <a href={href} className={here ? 'is-current' : undefined} aria-current={here ? 'page' : undefined}>{label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <a href={`${WWW}/search`} className="sdfnav-cta">Ask the Site</a>
        </nav>
      </div>
    </header>
    </>
  )
}
