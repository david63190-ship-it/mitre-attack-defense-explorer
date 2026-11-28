import { Plus, TrendingUp } from 'lucide-react'

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

export default function BiggestWins({ wins, exposedCount, onEnable, onSelectTechnique }) {
  return (
    <section aria-labelledby="biggest-wins-title" className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <h2 id="biggest-wins-title" className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-slate-300">
        <TrendingUp className="h-4 w-4 text-emerald-400" aria-hidden="true" /> Biggest wins
      </h2>
      <p className="mt-1 text-xs text-slate-400">
        The controls you haven&rsquo;t ticked that would remove the most red from the matrix.
      </p>

      {wins.length === 0 ? (
        <p className="mt-3 text-sm text-emerald-300">
          {exposedCount === 0
            ? 'Nothing left to add: every technique has at least one control.'
            : `No control in this set can reduce the ${plural(exposedCount, 'technique')} still exposed. Click a red technique in the matrix to see why.`}
        </p>
      ) : (
        <ol className="mt-3 grid gap-3 md:grid-cols-3">
          {wins.map((w, i) => (
            <li key={w.control.id} className="flex flex-col rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-xs font-semibold text-slate-400">#{i + 1}</div>
              <div className="font-semibold text-white">{w.control.label}</div>
              <p className="mt-0.5 text-sm text-slate-300">
                {w.clearsExposed > 0 && (
                  <span className="text-rose-200">Clears {plural(w.clearsExposed, 'exposed technique')}</span>
                )}
                {w.clearsExposed > 0 && w.upgradesPartial > 0 && ', '}
                {w.upgradesPartial > 0 && (
                  <span className="text-amber-200">
                    {w.clearsExposed > 0 ? 'strengthens' : 'Strengthens'} {w.upgradesPartial} partial
                  </span>
                )}
              </p>
              {w.exposedIds.length > 0 && (
                <p className="mt-1 text-xs text-slate-400">
                  Would clear:{' '}
                  {w.exposedIds.map((id, j) => (
                    <span key={id}>
                      {j > 0 && ', '}
                      <button type="button" onClick={() => onSelectTechnique(id)}
                        className="font-mono text-sky-300 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
                        {id}<span className="sr-only">: open technique details</span>
                      </button>
                    </span>
                  ))}
                </p>
              )}
              <p className="mt-2 text-xs text-slate-400">{w.control.description}</p>
              <button type="button" onClick={() => onEnable(w.control.id)}
                className="mt-auto inline-flex w-fit items-center gap-1 self-start rounded-md border border-emerald-500/60 px-2.5 py-1 text-xs font-medium text-emerald-200 hover:bg-emerald-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Enable this control<span className="sr-only">: {w.control.label}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
