import { CheckSquare, XSquare } from 'lucide-react'

const CATEGORY_ORDER = ['Identity', 'Network', 'Endpoint', 'Web/Cloud', 'Resilience', 'Human']

export default function ControlChecklist({ controls, activeIds, onToggle, onSelectAll, onClearAll }) {
  const groups = CATEGORY_ORDER.map((cat) => ({
    cat,
    items: controls.filter((c) => c.category === cat),
  })).filter((g) => g.items.length)

  return (
    <aside aria-label="Defensive controls" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">
          Controls <span className="text-slate-400" aria-label={`${activeIds.size} of ${controls.length} selected`}>({activeIds.size}/{controls.length})</span>
        </h2>
        <div className="flex gap-1">
          <button type="button" onClick={onSelectAll}
            className="flex items-center gap-1 rounded border border-slate-700 px-2 py-1 text-xs text-slate-200 hover:border-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
            <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" /> Select All<span className="sr-only"> controls</span>
          </button>
          <button type="button" onClick={onClearAll}
            className="flex items-center gap-1 rounded border border-slate-700 px-2 py-1 text-xs text-slate-200 hover:border-rose-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
            <XSquare className="h-3.5 w-3.5" aria-hidden="true" /> Clear All<span className="sr-only"> controls</span>
          </button>
        </div>
      </div>
      {groups.map((g) => (
        <fieldset key={g.cat} className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
          <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-400">{g.cat}</legend>
          <ul className="space-y-2">
            {g.items.map((c) => (
              <li key={c.id}>
                <label className="flex cursor-pointer items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-500"
                    checked={activeIds.has(c.id)}
                    onChange={() => onToggle(c.id)}
                  />
                  <span>
                    <span className="font-medium text-slate-100">{c.label}</span>
                    <span className="block text-xs text-slate-400">
                      <span className="sr-only">ATT&CK mitigations </span>{c.mitigates_mitre_ids.join(', ')}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      ))}
    </aside>
  )
}
