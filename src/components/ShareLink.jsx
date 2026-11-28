import { useState } from 'react'
import { Check, Link2 } from 'lucide-react'

// Copies the current page address (which already holds ?controls=...) so a result can be shared.
// Clipboard access is local to the browser; nothing is sent anywhere.
export default function ShareLink() {
  const [state, setState] = useState('idle') // idle | copied | failed

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setState('copied')
    } catch {
      setState('failed')
    }
    window.setTimeout(() => setState('idle'), 2500)
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" onClick={copy}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-sm font-medium text-slate-200 hover:border-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
        {state === 'copied'
          ? <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          : <Link2 className="h-4 w-4" aria-hidden="true" />}
        {state === 'copied' ? 'Link copied' : 'Copy link to this result'}
      </button>
      <span role="status" className="text-xs text-slate-400">
        {state === 'failed' ? 'Copy failed. Copy the address bar instead.' : ''}
      </span>
    </span>
  )
}
