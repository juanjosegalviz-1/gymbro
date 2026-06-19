import { describe, expect, it } from 'vitest'

import { CANCEL_ACTIVE_WORKOUT_SQL, WORKOUT_OPTION_SCOPE_SQL } from './db'

describe('workout option scope', () => {
  it('requires the selected block to belong to the active session routine', () => {
    expect(WORKOUT_OPTION_SCOPE_SQL).toContain('rb.routine_id = session.routine_id')
    expect(WORKOUT_OPTION_SCOPE_SQL).toContain('session.id = ?')
  })
})

describe('cancel active workout', () => {
  it('only marks an active session as cancelled', () => {
    expect(CANCEL_ACTIVE_WORKOUT_SQL).toContain("status = 'cancelled'")
    expect(CANCEL_ACTIVE_WORKOUT_SQL).toContain("status = 'active'")
    expect(CANCEL_ACTIVE_WORKOUT_SQL).toContain('id = ?')
  })
})
