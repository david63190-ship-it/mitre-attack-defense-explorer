import { useMemo } from 'react'

/** Coverage status for a count of active covering controls. */
export function statusFor(count) {
  if (count >= 2) return 'mitigated'
  if (count === 1) return 'partial'
  return 'exposed'
}

/** Controls (from the given list) whose mitigates_mitre_ids overlap the technique's mitigation_ids. */
export function controlsCovering(technique, controls) {
  const mids = new Set(technique.mitigation_ids)
  return controls.filter((c) => c.mitigates_mitre_ids.some((m) => mids.has(m)))
}

/**
 * For each technique, count active controls whose mitigates_mitre_ids overlap technique.mitigation_ids.
 * 0 -> exposed, 1 -> partial, 2+ -> mitigated.
 */
export default function useCoverageCalc(data, activeIds) {
  return useMemo(() => computeCoverage(data, activeIds), [data, activeIds])
}

/** Pure coverage calculation (used by the hook and by tests). */
export function computeCoverage(data, activeIds) {
  if (!data) return null
  const active = data.controls.filter((c) => activeIds.has(c.id))
  const byTechnique = {}
  const totals = { exposed: 0, partial: 0, mitigated: 0 }
  const exposedByTactic = {}

  for (const t of data.techniques) {
    const covering = controlsCovering(t, active)
    const status = statusFor(covering.length)
    byTechnique[t.id] = { status, count: covering.length, coveringIds: covering.map((c) => c.id) }
    totals[status] += 1
    if (status === 'exposed') {
      const primary = t.tactic_ids[0]
      exposedByTactic[primary] = (exposedByTactic[primary] || 0) + 1
    }
  }

  const total = data.techniques.length
  const covered = totals.partial + totals.mitigated
  const tacticOrder = Object.fromEntries(data.tactics.map((t) => [t.id, t.order]))
  const topExposedTactics = Object.entries(exposedByTactic)
    .sort((a, b) => b[1] - a[1] || tacticOrder[a[0]] - tacticOrder[b[0]])
    .slice(0, 3)
    .map(([id, count]) => ({ id, count, name: data.tactics.find((t) => t.id === id)?.name ?? id }))

  return {
    byTechnique,
    totals,
    total,
    covered,
    percentCovered: total ? Math.round((covered / total) * 100) : 0,
    topExposedTactics,
  }
}
