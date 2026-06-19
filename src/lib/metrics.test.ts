import { describe, expect, it } from 'vitest'

import {
  convertWeightToKg,
  createProgressPoints,
  estimateOneRepMax,
  setVolumeKg,
} from './metrics'

describe('strength metrics', () => {
  it('normalizes kilograms and pounds while keeping plate loads separate', () => {
    expect(convertWeightToKg(100, 'kg')).toBe(100)
    expect(convertWeightToKg(220, 'lb')).toBeCloseTo(99.79, 2)
    expect(convertWeightToKg(3, 'plates')).toBeNull()
  })

  it('calculates estimated one-rep max and set volume', () => {
    expect(estimateOneRepMax(100, 10)).toBeCloseTo(133.33, 2)
    expect(setVolumeKg(100, 'kg', 10)).toBe(1000)
    expect(setVolumeKg(100, 'plates', 10)).toBeNull()
  })

  it('creates one best progress point per workout date', () => {
    const points = createProgressPoints([
      { completedAt: '2026-06-01T12:00:00Z', weight: 100, unit: 'kg', reps: 8 },
      { completedAt: '2026-06-01T12:00:00Z', weight: 90, unit: 'kg', reps: 12 },
      { completedAt: '2026-06-08T12:00:00Z', weight: 105, unit: 'kg', reps: 8 },
    ])

    expect(points).toHaveLength(2)
    expect(points[0]).toMatchObject({ date: '2026-06-01', bestWeightKg: 100 })
    expect(points[1].estimatedOneRepMaxKg).toBeGreaterThan(points[0].estimatedOneRepMaxKg)
  })
})
