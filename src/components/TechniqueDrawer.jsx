import { useEffect, useRef } from 'react'
import { X, ExternalLink, ShieldCheck, Plus } from 'lucide-react'
import { controlsCovering, statusFor } from '../hooks/useCoverageCalc.js'

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'

const BADGE = {
  exposed: 'bg-rose-500/20 text-rose-200 border-rose-500/60',
  partial: 'bg-amber-500/20 text-amber-200 border-amber-400/60',
  mitigated: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/60',
}

export default function TechniqueDrawer({ technique, tactics, controls, activeIds, onEnable, onClose }) {
  const closeRef = useRef(null)
  const panelRef = useRef(null)
  const isOpen = Boolean(technique)

  // Move focus into the dialog on open and return it to the triggering element on close.
  useEffect(() => {
    if (!isOpen) return
    const previouslyFocused = document.activeElement
    closeRef.current?.focus()
    return () => {
      if (previouslyFocused && document.contains(previouslyFocused)) previouslyFocused.focus()
    }
  }, [isOpen])

  // Esc closes; Tab / Shift+Tab are trapped inside the panel.
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const focusable = [...panelRef.current.querySelectorAll(FOCUSABLE)].filter((el) => !el.disabled)
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const inside = panelRef.current.contains(document.activeElement)
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  if (!technique) return null
  const covering = controlsCovering(technique, controls)
  const active = covering.filter((c) => activeIds.has(c.id))
  const available = covering.filter((c) => !activeIds.has(c.id))
  const status = statusFor(active.length)
  const tacticNames = technique.tactic_ids.map((id) => tactics.find((t) => t.id === id)?.name ?? id)

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="drawer-title" aria-describedby="drawer-summary">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} aria-hidden="true" />
      <div ref={panelRef} className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col overflow-y-auto border-l border-slate-700 bg-slate-900 p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-sm text-slate-400">{technique.id}</p>
            <h2 id="drawer-title" className="text-xl font-bold text-white">{technique.name}</h2>
            <p className="mt-1 text-xs text-slate-400">{tacticNames.join(' · ')}</p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close technique details"
            className="rounded p-1 text-slate-300 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <span className={`mt-3 inline-block w-fit rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${BADGE[status]}`}>
          {status} · {active.length} active control{active.length === 1 ? '' : 's'}
        </span>

        <p id="drawer-summary" className="mt-4 text-sm leading-relaxed text-slate-200">{technique.plain_english}</p>
        <p className="mt-2 text-xs text-slate-400">Related ATT&CK mitigations: {technique.mitigation_ids.join(', ')}</p>

        <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-300">Active covering controls</h3>
        {active.length === 0 ? (
          <p className="mt-2 text-sm text-rose-300">None of your active controls cover this technique.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {active.map((c) => (
              <li key={c.id} className="flex items-start gap-2 rounded-lg border border-emerald-600/50 bg-emerald-950/40 p-2.5 text-sm">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                <span><span className="font-medium text-emerald-100">{c.label}</span>
                  <span className="block text-xs text-slate-400">{c.description}</span></span>
              </li>
            ))}
          </ul>
        )}

        <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-300">Controls that would also help</h3>
        {available.length === 0 ? (
          <p className="mt-2 text-sm text-slate-400">No further controls in this set cover this technique.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {available.map((c) => (
              <li key={c.id} className="rounded-lg border border-slate-700 bg-slate-800/60 p-2.5 text-sm">
                <div className="font-medium text-slate-100">{c.label}</div>
                <div className="text-xs text-slate-400">{c.description}</div>
                <button type="button" onClick={() => onEnable(c.id)}
                  className="mt-2 inline-flex items-center gap-1 rounded bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Enable this control<span className="sr-only">: {c.label}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <a href={technique.mitre_url} target="_blank" rel="noopener noreferrer"
          className="mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-sky-300 underline-offset-2 hover:underline">
          View {technique.id} on attack.mitre.org <ExternalLink className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>
  )
}
