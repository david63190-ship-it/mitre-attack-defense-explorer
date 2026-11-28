import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import useCoverageCalc, { computeBiggestWins, computeCoverage, controlsCovering, statusFor } from './useCoverageCalc.js'
import { PRESETS } from '../components/PresetBar.jsx'

const data = JSON.parse(readFileSync(new URL('../../public/data/attack_mvp.json', import.meta.url), 'utf8'))
const preset = (id) => new Set(PRESETS.find((p) => p.id === id).controls)

// Small hand-built fixture so the rules are tested independently of the real dataset.
const fixture = {
  controls: [
    { id: 'a', mitigates_mitre_ids: ['M1'] },
    { id: 'b', mitigates_mitre_ids: ['M2'] },
    { id: 'c', mitigates_mitre_ids: ['M1', 'M3'] },
  ],
  tactics: [
    { id: 'TA1', name: 'One', order: 1 },
    { id: 'TA2', name: 'Two', order: 2 },
  ],
  techniques: [
    { id: 'T1', tactic_ids: ['TA1'], mitigation_ids: ['M1', 'M2'] },
    { id: 'T2', tactic_ids: ['TA2'], mitigation_ids: ['M3'] },
    { id: 'T3', tactic_ids: ['TA2', 'TA1'], mitigation_ids: ['M9'] },
  ],
}

describe('statusFor', () => {
  it('maps 0 / 1 / 2+ active controls to exposed / partial / mitigated', () => {
    expect(statusFor(0)).toBe('exposed')
    expect(statusFor(1)).toBe('partial')
    expect(statusFor(2)).toBe('mitigated')
    expect(statusFor(5)).toBe('mitigated')
  })
})

describe('controlsCovering', () => {
  it('returns controls whose mitigation IDs overlap the technique', () => {
    expect(controlsCovering(fixture.techniques[0], fixture.controls).map((c) => c.id)).toEqual(['a', 'b', 'c'])
    expect(controlsCovering(fixture.techniques[1], fixture.controls).map((c) => c.id)).toEqual(['c'])
    expect(controlsCovering(fixture.techniques[2], fixture.controls)).toEqual([])
  })

  it('counts a control once even if several of its IDs overlap', () => {
    const t = { id: 'Tx', mitigation_ids: ['M1', 'M3'] }
    expect(controlsCovering(t, fixture.controls).map((c) => c.id)).toEqual(['a', 'c'])
  })
})

describe('computeCoverage', () => {
  it('returns null while data is loading', () => {
    expect(computeCoverage(null, new Set())).toBeNull()
  })

  it('treats everything as exposed with no active controls', () => {
    const r = computeCoverage(fixture, new Set())
    expect(r.totals).toEqual({ exposed: 3, partial: 0, mitigated: 0 })
    expect(r.percentCovered).toBe(0)
  })

  it('only counts ACTIVE controls', () => {
    const r = computeCoverage(fixture, new Set(['a']))
    expect(r.byTechnique.T1).toEqual({ status: 'partial', count: 1, coveringIds: ['a'] })
    expect(r.byTechnique.T2.status).toBe('exposed')
  })

  it('marks 2+ active covering controls as mitigated and computes % covered', () => {
    const r = computeCoverage(fixture, new Set(['a', 'b', 'c']))
    expect(r.byTechnique.T1).toMatchObject({ status: 'mitigated', count: 3 })
    expect(r.byTechnique.T2).toMatchObject({ status: 'partial', count: 1 })
    expect(r.byTechnique.T3).toMatchObject({ status: 'exposed', count: 0 })
    expect(r.covered).toBe(2)
    expect(r.percentCovered).toBe(67)
  })

  it('ranks exposed tactics by count, then by tactic order, using the primary tactic only', () => {
    const r = computeCoverage(fixture, new Set())
    expect(r.topExposedTactics).toEqual([
      { id: 'TA2', name: 'Two', count: 2 },
      { id: 'TA1', name: 'One', count: 1 },
    ])
  })

  it('ignores unknown control IDs', () => {
    expect(computeCoverage(fixture, new Set(['nope'])).totals.exposed).toBe(3)
  })
})

describe('real dataset and presets', () => {
  it('has the expected shape', () => {
    expect(data.meta.attack_version).toBe('20.1')
    expect(data.controls).toHaveLength(14)
    expect(data.tactics).toHaveLength(11)
    expect(data.techniques).toHaveLength(26)
  })

  it('preset controls all exist in the data', () => {
    const ids = new Set(data.controls.map((c) => c.id))
    for (const p of PRESETS) for (const id of p.controls) expect(ids.has(id)).toBe(true)
  })

  it.each([
    ['zero', { exposed: 26, partial: 0, mitigated: 0 }, 0],
    ['home', { exposed: 11, partial: 11, mitigated: 4 }, 58],
    ['sme', { exposed: 6, partial: 9, mitigated: 11 }, 77],
  ])('%s preset gives the expected coverage', (id, totals, pct) => {
    const r = computeCoverage(data, preset(id))
    expect(r.totals).toEqual(totals)
    expect(r.percentCovered).toBe(pct)
  })

  it('all 14 controls still leave techniques with no in-scope mitigation exposed', () => {
    const r = computeCoverage(data, new Set(data.controls.map((c) => c.id)))
    const exposed = Object.entries(r.byTechnique).filter(([, v]) => v.status === 'exposed').map(([k]) => k)
    expect(exposed.sort()).toEqual(['T1087', 'T1686'])
  })
})

describe('useCoverageCalc hook', () => {
  it('returns the same result as computeCoverage when rendered', () => {
    let result
    function Probe() {
      result = useCoverageCalc(data, preset('home'))
      return null
    }
    renderToString(createElement(Probe))
    expect(result).toEqual(computeCoverage(data, preset('home')))
  })
})

describe('computeBiggestWins', () => {
  const run = (ids, limit) => {
    const active = new Set(ids)
    return computeBiggestWins(fixture, active, computeCoverage(fixture, active), limit)
  }

  it('ranks inactive controls by exposed techniques cleared', () => {
    // Nothing active: a clears T1, b clears T1, c clears T1 + T2.
    const wins = run([])
    expect(wins.map((w) => w.control.id)).toEqual(['c', 'a', 'b'])
    expect(wins[0]).toMatchObject({ clearsExposed: 2, upgradesPartial: 0, exposedIds: ['T1', 'T2'] })
  })

  it('uses partial -> mitigated upgrades as the tie-breaker and skips active controls', () => {
    // a active: T1 partial, T2 exposed. b upgrades T1; c clears T2 and upgrades T1.
    const wins = run(['a'])
    expect(wins.map((w) => w.control.id)).toEqual(['c', 'b'])
    expect(wins[0]).toMatchObject({ clearsExposed: 1, upgradesPartial: 1 })
    expect(wins[1]).toMatchObject({ clearsExposed: 0, upgradesPartial: 1 })
  })

  it('leaves out controls that would change nothing, and respects the limit', () => {
    expect(run(['a', 'b', 'c'])).toEqual([])
    expect(run([], 1).map((w) => w.control.id)).toEqual(['c'])
  })

  it('never suggests more than 3 by default on the real dataset, all genuinely inactive', () => {
    const active = preset('home')
    const wins = computeBiggestWins(data, active, computeCoverage(data, active))
    expect(wins.length).toBeLessThanOrEqual(3)
    for (const w of wins) expect(active.has(w.control.id)).toBe(false)
  })
})
