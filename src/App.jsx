import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Shield } from 'lucide-react'
import useCoverageCalc, { computeBiggestWins } from './hooks/useCoverageCalc.js'
import PresetBar from './components/PresetBar.jsx'
import HowToUse from './components/HowToUse.jsx'
import BiggestWins from './components/BiggestWins.jsx'
import ShareLink from './components/ShareLink.jsx'
import ControlChecklist from './components/ControlChecklist.jsx'
import CoverageBar from './components/CoverageBar.jsx'
import MatrixGrid from './components/MatrixGrid.jsx'
import TechniqueDrawer from './components/TechniqueDrawer.jsx'
import AttributionFooter from './components/AttributionFooter.jsx'

function readControlsFromUrl() {
  const raw = new URLSearchParams(window.location.search).get('controls')
  return raw ? raw.split(',').map((s) => s.trim()).filter(Boolean) : []
}

export default function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [activeIds, setActiveIds] = useState(() => new Set(readControlsFromUrl()))
  const [selectedId, setSelectedId] = useState(null)
  const [highlightTactic, setHighlightTactic] = useState(null)
  const backgroundRef = useRef(null)

  // While the drawer is open, make the rest of the page inert (unfocusable, hidden from screen readers).
  // Layout effect so inert is lifted before the drawer's cleanup returns focus to the card.
  useLayoutEffect(() => {
    const el = backgroundRef.current
    if (!el) return
    // The shared site menu and contact strip (SiteNav, rendered above App) are background too.
    for (const node of [el, document.getElementById('sdfstrip'), document.getElementById('sdfnav')].filter(Boolean)) {
      if (selectedId) {
        node.setAttribute('inert', '')
        node.setAttribute('aria-hidden', 'true')
      } else {
        node.removeAttribute('inert')
        node.removeAttribute('aria-hidden')
      }
    }
  }, [selectedId])

  useEffect(() => {
    fetch('/data/attack_mvp.json')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((json) => {
        setData(json)
        const valid = new Set(json.controls.map((c) => c.id))
        setActiveIds((prev) => new Set([...prev].filter((id) => valid.has(id))))
      })
      .catch((e) => setError(e.message))
  }, [])

  // Sync active controls to ?controls=... (bookmarkable/shareable posture)
  useEffect(() => {
    if (!data) return
    const params = new URLSearchParams(window.location.search)
    const ordered = data.controls.map((c) => c.id).filter((id) => activeIds.has(id))
    if (ordered.length) params.set('controls', ordered.join(','))
    else params.delete('controls')
    const qs = params.toString().replace(/%2C/gi, ',')
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`)
  }, [activeIds, data])

  const coverage = useCoverageCalc(data, activeIds)
  const biggestWins = useMemo(() => computeBiggestWins(data, activeIds, coverage), [data, activeIds, coverage])

  const toggle = useCallback((id) => {
    setActiveIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }, [])
  const enable = useCallback((id) => setActiveIds((prev) => new Set(prev).add(id)), [])
  const applyPreset = useCallback((ids) => setActiveIds(new Set(ids)), [])
  const closeDrawer = useCallback(() => setSelectedId(null), [])

  const jumpToTactic = useCallback((id) => {
    setHighlightTactic(id)
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const target = document.getElementById(`tactic-${id}`)
    target?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest', inline: 'center' })
    target?.focus({ preventScroll: true })
    window.setTimeout(() => setHighlightTactic((cur) => (cur === id ? null : cur)), 2500)
  }, [])

  const selected = useMemo(
    () => data?.techniques.find((t) => t.id === selectedId) ?? null,
    [data, selectedId],
  )

  if (error) {
    return <main className="p-6 text-rose-300">Could not load /data/attack_mvp.json ({error}).</main>
  }
  if (!data || !coverage) {
    return <main className="p-6 text-slate-400" role="status">Loading ATT&CK data…</main>
  }

  return (
    <>
    <a href="#matrix"
      className="sr-only rounded bg-sky-600 px-3 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50">
      Skip to ATT&CK matrix
    </a>
    <div ref={backgroundRef} className="mx-auto max-w-[1600px] px-4 py-6 md:px-6">
      <header className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-emerald-400" aria-hidden="true" />
          <div>
            <h1 className="text-2xl font-bold text-white">ATT&CK Defense Explorer</h1>
            <p className="text-sm text-slate-400">
              {data.controls.length} practical controls mapped to {data.techniques.length} MITRE ATT&CK® Enterprise v{data.meta.attack_version} techniques
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PresetBar activeIds={activeIds} onApply={applyPreset} />
          <ShareLink />
        </div>
      </header>

      <HowToUse />

      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:pr-1">
          <ControlChecklist
            controls={data.controls}
            activeIds={activeIds}
            onToggle={toggle}
            onSelectAll={() => applyPreset(data.controls.map((c) => c.id))}
            onClearAll={() => applyPreset([])}
          />
        </div>
        <main className="min-w-0 space-y-4">
          <CoverageBar coverage={coverage} onTacticClick={jumpToTactic} />
          <BiggestWins wins={biggestWins} exposedCount={coverage.totals.exposed} onEnable={enable} onSelectTechnique={setSelectedId} />
          <MatrixGrid
            tactics={data.tactics}
            techniques={data.techniques}
            coverage={coverage}
            onSelect={setSelectedId}
            highlightTactic={highlightTactic}
          />
        </main>
      </div>

      <AttributionFooter meta={data.meta} />
    </div>

    <TechniqueDrawer
        technique={selected}
        tactics={data.tactics}
        controls={data.controls}
        activeIds={activeIds}
        onEnable={enable}
        onClose={closeDrawer}
      />
    </>
  )
}
