import { describe, expect, it } from 'vitest'

import { safeTokenEqual } from './auth'

describe('API access tokens', () => {
  it('accepts only an exact token match', async () => {
    await expect(safeTokenEqual('gymbro-secret', 'gymbro-secret')).resolves.toBe(true)
    await expect(safeTokenEqual('gymbro-secret', 'gymbro-wrong')).resolves.toBe(false)
    await expect(safeTokenEqual('gymbro-secret', '')).resolves.toBe(false)
  })
})
