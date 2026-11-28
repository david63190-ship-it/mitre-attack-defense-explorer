import { useState } from 'react'
import { HelpCircle, X } from 'lucide-react'
import { browserStorage, readHidden, writeHidden } from '../lib/howToUsePref.js'

const STEPS = [
  {
    title: 'Pick a starting point',
    body: 'Choose a preset (Zero, Home Office or Hardened SME), or tick the controls you have in the list on the left.',
  },
  {
    title: 'Read the matrix',
    body: null, // rendered with colour key below
  },
  {
    title: 'Click any technique',
    body: 'See what the attack is in plain English and which controls reduce it.',
  },
]

export default function HowToUse() {
  const [hidden, setHidden] = useState(() => readHidden(browserStorage()))

  const update = (value) => {
    setHidden(value)
    writeHidden(browserStorage(), value)
  }

  if (hidden) {
    return (
      <div className="mb-4">
        <button
          type="button"
          onClick={() => update(false)}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" /> How to use
        </button>
      </div>
    )
  }

  return (
    <section aria-labelledby="how-to-use-title" className="mb-5 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="flex items-start justify-between gap-3">
        <h2 id="how-to-use-title" className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-slate-300">
          <HelpCircle className="h-4 w-4 text-sky-400" aria-hidden="true" /> How to use
        </h2>
        <button
          type="button"
          onClick={() => update(true)}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" /> Hide<span className="sr-only"> how to use</span>
        </button>
      </div>
      <ol className="mt-3 grid gap-3 text-sm text-slate-300 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-2.5">
            <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">
              {i + 1}
            </span>
            <div>
              <div className="font-semibold text-white">{s.title}</div>
              {s.body ? (
                <p className="text-slate-400">{s.body}</p>
              ) : (
                <p className="text-slate-400">
                  <span className="font-medium text-emerald-300">Green</span> = mitigated (2+ controls),{' '}
                  <span className="font-medium text-amber-300">amber</span> = partial (1 control),{' '}
                  <span className="font-medium text-rose-300">red</span> = exposed (none).
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-3 border-t border-slate-800 pt-3 text-xs text-slate-400">
        <strong className="font-semibold text-slate-300">Educational only.</strong> This tool doesn&rsquo;t scan or connect
        to your website. Results are based only on the boxes you tick.
      </p>
    </section>
  )
}
