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

/**
 * Rank the controls that are NOT active by how much they would improve coverage if switched on.
 * Primary: exposed techniques it would clear (0 -> 1 control). Secondary: partial techniques it would
 * lift to mitigated (1 -> 2). Ties keep the dataset's control order. Controls that help nothing are left out.
 */
export function computeBiggestWins(data, activeIds, coverage, limit = 3) {
  if (!data || !coverage) return []
  const order = Object.fromEntries(data.controls.map((c, i) => [c.id, i]))
  const wins = []
  for (const c of data.controls) {
    if (activeIds.has(c.id)) continue
    const mids = new Set(c.mitigates_mitre_ids)
    let clearsExposed = 0
    let upgradesPartial = 0
    const exposedIds = []
    for (const t of data.techniques) {
      if (!t.mitigation_ids.some((m) => mids.has(m))) continue
      const s = coverage.byTechnique[t.id]?.status
      if (s === 'exposed') { clearsExposed += 1; exposedIds.push(t.id) }
      else if (s === 'partial') upgradesPartial += 1
    }
    if (clearsExposed + upgradesPartial > 0) wins.push({ control: c, clearsExposed, upgradesPartial, exposedIds })
  }
  wins.sort((a, b) =>
    b.clearsExposed - a.clearsExposed || b.upgradesPartial - a.upgradesPartial || order[a.control.id] - order[b.control.id])
  return wins.slice(0, limit)
}
