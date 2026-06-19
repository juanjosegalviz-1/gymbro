PRAGMA foreign_keys = ON;

CREATE TABLE exercises (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  name_es TEXT,
  category TEXT,
  primary_muscles TEXT NOT NULL DEFAULT '[]',
  secondary_muscles TEXT NOT NULL DEFAULT '[]',
  equipment TEXT NOT NULL DEFAULT '[]',
  instructions TEXT NOT NULL DEFAULT '[]',
  image_url TEXT,
  license_name TEXT,
  license_url TEXT,
  license_author TEXT,
  source TEXT NOT NULL DEFAULT 'custom',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_exercises_name ON exercises(name);
CREATE INDEX idx_exercises_name_es ON exercises(name_es);
CREATE INDEX idx_exercises_category ON exercises(category);

CREATE TABLE routine_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE routine_blocks (
  id TEXT PRIMARY KEY,
  routine_id TEXT NOT NULL REFERENCES routine_templates(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  label TEXT NOT NULL,
  muscle_group TEXT,
  selection_mode TEXT NOT NULL DEFAULT 'single' CHECK(selection_mode = 'single'),
  UNIQUE(routine_id, position)
);

CREATE TABLE routine_block_options (
  id TEXT PRIMARY KEY,
  block_id TEXT NOT NULL REFERENCES routine_blocks(id) ON DELETE CASCADE,
  exercise_id TEXT NOT NULL REFERENCES exercises(id),
  position INTEGER NOT NULL,
  default_sets INTEGER NOT NULL DEFAULT 3 CHECK(default_sets BETWEEN 1 AND 20),
  notes TEXT NOT NULL DEFAULT '',
  UNIQUE(block_id, exercise_id)
);

CREATE TABLE workout_sessions (
  id TEXT PRIMARY KEY,
  routine_id TEXT REFERENCES routine_templates(id),
  started_at TEXT NOT NULL,
  completed_at TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'completed', 'cancelled')),
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_workout_sessions_completed ON workout_sessions(completed_at DESC);
CREATE INDEX idx_workout_sessions_status ON workout_sessions(status);

CREATE TABLE workout_exercises (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  block_id TEXT REFERENCES routine_blocks(id),
  exercise_id TEXT NOT NULL REFERENCES exercises(id),
  position INTEGER NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  UNIQUE(session_id, block_id)
);

CREATE INDEX idx_workout_exercises_exercise ON workout_exercises(exercise_id);

CREATE TABLE workout_sets (
  id TEXT PRIMARY KEY,
  workout_exercise_id TEXT NOT NULL REFERENCES workout_exercises(id) ON DELETE CASCADE,
  set_number INTEGER NOT NULL,
  weight REAL,
  unit TEXT NOT NULL DEFAULT 'kg' CHECK(unit IN ('kg', 'lb', 'plates')),
  reps INTEGER,
  rir REAL,
  is_failure INTEGER NOT NULL DEFAULT 0 CHECK(is_failure IN (0, 1)),
  completed INTEGER NOT NULL DEFAULT 0 CHECK(completed IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(workout_exercise_id, set_number)
);

CREATE INDEX idx_workout_sets_completed ON workout_sets(completed);
