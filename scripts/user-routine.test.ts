import { describe, expect, it } from 'vitest'
import { routines } from './user-routine.mjs'

describe('imported legs routine', () => {
  it('keeps three planned lying leg curl sets without inventing a third historical result', () => {
    const legs = routines.find((routine) => routine.id === 'legs')
    const hamstringBlock = legs?.blocks.find((block) => block.label === 'Curl femoral')
    const lyingCurl = hamstringBlock?.options.find((option) => option.name === 'Curl femoral acostado')

    expect(lyingCurl?.defaultSets).toBe(3)
    expect(lyingCurl?.sets).toEqual([
      { weight: 170, unit: 'lb', reps: 8 },
      { weight: 160, unit: 'lb', reps: 10 },
    ])
  })

  it('plans two ab crunch sets while preserving all three supplied historical results', () => {
    const legs = routines.find((routine) => routine.id === 'legs')
    const absBlock = legs?.blocks.find((block) => block.label === 'Abdomen')
    const absCrunch = absBlock?.options.find((option) => option.name === 'Abs crunch en maquina')

    expect(absCrunch?.defaultSets).toBe(2)
    expect(absCrunch?.sets).toHaveLength(3)
  })
})
