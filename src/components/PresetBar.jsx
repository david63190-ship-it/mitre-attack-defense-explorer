import { Layers } from 'lucide-react'

export const PRESETS = [
  { id: 'zero', label: 'Zero Controls', controls: [] },
  {
    id: 'home',
    label: 'Home Office Baseline',
    controls: ['ctrl-mfa', 'ctrl-pw-policy', 'ctrl-patching', 'ctrl-av-edr', 'ctrl-backups'],
  },
  {
    id: 'sme',
    label: 'Hardened SME Web App',
    controls: [
      'ctrl-mfa', 'ctrl-pw-policy', 'ctrl-least-priv', 'ctrl-vlan', 'ctrl-firewall',
      'ctrl-tls', 'ctrl-patching', 'ctrl-web-headers', 'ctrl-rate-limit', 'ctrl-backups',
    ],
  },
]

function sameSet(a, set) {
  return a.length === set.size && a.every((id) => set.has(id))
}

export default function PresetBar({ activeIds, onApply }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Control presets">
      <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
        <Layers className="h-4 w-4" aria-hidden="true" /> Presets
      </span>
      {PRESETS.map((p) => {
        const on = sameSet(p.controls, activeIds)
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onApply(p.controls)}
            aria-pressed={on}
            className={`rounded-full border px-3 py-1 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              on
                ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500'
            }`}
          >
            {p.label}
          </button>
        )
      })}
    </div>
  )
}
