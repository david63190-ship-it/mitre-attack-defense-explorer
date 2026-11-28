const STATUS_STYLES = {
  exposed: 'border-rose-500/70 bg-rose-950/60 hover:bg-rose-900/60 text-rose-50',
  partial: 'border-amber-400/70 bg-amber-950/50 hover:bg-amber-900/50 text-amber-50',
  mitigated: 'border-emerald-500/70 bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-50',
}
const STATUS_LABEL = { exposed: 'Exposed', partial: 'Partial', mitigated: 'Mitigated' }
const DOT = { exposed: 'bg-rose-400', partial: 'bg-amber-300', mitigated: 'bg-emerald-400' }

export default function MatrixGrid({ tactics, techniques, coverage, onSelect, highlightTactic }) {
  const ordered = [...tactics].sort((a, b) => a.order - b.order)
  return (
    <div className="overflow-x-visible rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 md:overflow-x-auto md:pb-3" id="matrix" role="region" aria-label="ATT&CK matrix, scrollable horizontally on wide screens" tabIndex={0}>
      <div className="flex flex-col gap-4 md:flex-row md:gap-3">
        {ordered.map((tac) => {
          const items = techniques.filter((t) => t.tactic_ids[0] === tac.id)
          const hl = highlightTactic === tac.id
          return (
            <section key={tac.id} id={`tactic-${tac.id}`} tabIndex={-1} aria-labelledby={`h-${tac.id}`}
              className={`w-full shrink-0 rounded-xl border p-2 focus:outline-none md:w-56 ${hl ? 'border-sky-400 ring-2 ring-sky-400/50' : 'border-slate-800'} bg-slate-900/50`}>
              <header className="mb-2 px-1">
                <h3 id={`h-${tac.id}`} className="text-sm font-bold text-white">{tac.name}</h3>
                <p className="text-xs text-slate-400">{tac.id} · {items.length} technique{items.length === 1 ? '' : 's'}</p>
              </header>
              <ul className="space-y-2">
                {items.map((t) => {
                  const c = coverage.byTechnique[t.id]
                  return (
                    <li key={t.id}>
                      <button type="button" onClick={() => onSelect(t.id)} aria-haspopup="dialog"
                        aria-label={`${t.id} ${t.name}: ${STATUS_LABEL[c.status]}, ${c.count} active control${c.count === 1 ? '' : 's'}. Open details`}
                        className={`w-full rounded-lg border p-2.5 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${STATUS_STYLES[c.status]}`}>
                        <span className="block font-mono text-xs">{t.id}</span>
                        <span className="block text-sm font-semibold leading-snug">{t.name}</span>
                        <span className="mt-1.5 flex items-center gap-1.5 text-xs">
                          <span className={`h-2 w-2 rounded-full ${DOT[c.status]}`} aria-hidden="true" />
                          {STATUS_LABEL[c.status]} · {c.count} control{c.count === 1 ? '' : 's'}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
