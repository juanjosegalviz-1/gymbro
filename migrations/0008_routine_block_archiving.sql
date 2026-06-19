ALTER TABLE routine_blocks ADD COLUMN active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0, 1));

CREATE INDEX idx_routine_blocks_active
ON routine_blocks(routine_id, active, position);
