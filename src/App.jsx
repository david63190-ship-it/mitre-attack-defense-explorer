import { useCallback, useEffect, useMemo, useState } from 'react'
import { Shield } from 'lucide-react'
import useCoverageCalc from './hooks/useCoverageCalc.js'
import PresetBar from './components/PresetBar.jsx'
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
    document.getElementById(`tactic-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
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
    return <main className="p-6 text-slate-400">Loading ATT&CK data…</main>
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 md:px-6">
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
        <PresetBar activeIds={activeIds} onApply={applyPreset} />
      </header>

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

      <TechniqueDrawer
        technique={selected}
        tactics={data.tactics}
        controls={data.controls}
        activeIds={activeIds}
        onEnable={enable}
        onClose={closeDrawer}
      />
    </div>
  )
}
