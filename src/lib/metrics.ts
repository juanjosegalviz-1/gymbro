import type { LoadUnit } from '../types'

const POUNDS_PER_KILOGRAM = 2.2046226218

export interface ProgressSet {
  completedAt: string
  weight: number
  unit: LoadUnit
  reps: number
}

export interface ProgressPoint {
  date: string
  bestWeightKg: number
  estimatedOneRepMaxKg: number
  volumeKg: number
}

export function convertWeightToKg(weight: number, unit: LoadUnit): number | null {
  if (unit === 'plates') return null
  return unit === 'kg' ? weight : weight / POUNDS_PER_KILOGRAM
}

export function estimateOneRepMax(weightKg: number, reps: number): number {
  if (reps <= 1) return weightKg
  return weightKg * (1 + reps / 30)
}

export function setVolumeKg(weight: number, unit: LoadUnit, reps: number): number | null {
  const weightKg = convertWeightToKg(weight, unit)
  return weightKg === null ? null : weightKg * reps
}

export function createProgressPoints(sets: ProgressSet[]): ProgressPoint[] {
  const byDate = new Map<string, ProgressPoint>()

  for (const set of sets) {
    const weightKg = convertWeightToKg(set.weight, set.unit)
    if (weightKg === null) continue

    const date = set.completedAt.slice(0, 10)
    const estimatedOneRepMaxKg = estimateOneRepMax(weightKg, set.reps)
    const volumeKg = weightKg * set.reps
    const current = byDate.get(date)

    if (!current) {
      byDate.set(date, { date, bestWeightKg: weightKg, estimatedOneRepMaxKg, volumeKg })
      continue
    }

    current.bestWeightKg = Math.max(current.bestWeightKg, weightKg)
    current.estimatedOneRepMaxKg = Math.max(current.estimatedOneRepMaxKg, estimatedOneRepMaxKg)
    current.volumeKg += volumeKg
  }

  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date))
}
