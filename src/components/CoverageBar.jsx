import { ShieldCheck, ShieldAlert } from 'lucide-react'

export default function CoverageBar({ coverage, onTacticClick }) {
  const { percentCovered, totals, total, topExposedTactics } = coverage
  const pct = (n) => `${(n / total) * 100}%`
  return (
    <section aria-label="Coverage summary" className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-emerald-400" aria-hidden="true" />
          <div>
            <div className="text-3xl font-bold tabular-nums text-white" aria-live="polite" aria-atomic="true">
              {percentCovered}%<span className="sr-only"> covered, {totals.exposed} of {total} techniques exposed</span>
            </div>
            <div className="text-xs uppercase tracking-wide text-slate-400">Covered (partial + mitigated)</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-6 w-6 text-rose-400" aria-hidden="true" />
          <div>
            <div className="text-3xl font-bold tabular-nums text-rose-300">{totals.exposed}</div>
            <div className="text-xs uppercase tracking-wide text-slate-400">Exposed of {total} techniques</div>
          </div>
        </div>
        <dl className="flex gap-4 text-sm">
          <div><dt className="text-slate-400">Mitigated</dt><dd className="font-semibold text-emerald-300">{totals.mitigated}</dd></div>
          <div><dt className="text-slate-400">Partial</dt><dd className="font-semibold text-amber-300">{totals.partial}</dd></div>
          <div><dt className="text-slate-400">Exposed</dt><dd className="font-semibold text-rose-300">{totals.exposed}</dd></div>
        </dl>
      </div>

      <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800" role="img"
        aria-label={`${totals.mitigated} mitigated, ${totals.partial} partial, ${totals.exposed} exposed`}>
        <div className="bg-emerald-500 transition-all" style={{ width: pct(totals.mitigated) }} />
        <div className="bg-amber-400 transition-all" style={{ width: pct(totals.partial) }} />
        <div className="bg-rose-500 transition-all" style={{ width: pct(totals.exposed) }} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-slate-400">Most exposed tactics:</span>
        {topExposedTactics.length === 0 && <span className="text-emerald-300">None, every technique has at least one control.</span>}
        {topExposedTactics.map((t) => (
          <button key={t.id} type="button" onClick={() => onTacticClick(t.id)}
            className="rounded-full border border-rose-500/60 bg-rose-500/10 px-2.5 py-0.5 text-rose-200 hover:bg-rose-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
            {t.name} <span className="font-semibold">({t.count})</span>
            <span className="sr-only"> exposed. Jump to tactic</span>
          </button>
        ))}
      </div>
    </section>
  )
}
