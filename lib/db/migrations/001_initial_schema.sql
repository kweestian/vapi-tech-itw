-- Create sentiment enum type
CREATE TYPE sentiment AS ENUM ('positive', 'neutral', 'negative');

-- Create calls table
CREATE TABLE IF NOT EXISTS calls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vapi_call_id TEXT NOT NULL UNIQUE,
  assistant_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ NOT NULL,
  ended_reason TEXT,
  transcript TEXT NOT NULL,
  raw_payload JSONB,
  success BOOLEAN NOT NULL,
  failure_reason TEXT,
  sentiment sentiment NOT NULL,
  confidence DOUBLE PRECISION,
  duration_seconds INTEGER GENERATED ALWAYS AS (EXTRACT(EPOCH FROM (ended_at - started_at))) STORED,
  analyzed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create index on vapi_call_id for idempotency checks
CREATE INDEX IF NOT EXISTS idx_calls_vapi_call_id ON calls(vapi_call_id);

-- Create index on assistant_id for filtering
CREATE INDEX IF NOT EXISTS idx_calls_assistant_id ON calls(assistant_id);

-- Create index on created_at for date range queries
CREATE INDEX IF NOT EXISTS idx_calls_created_at ON calls(created_at);

-- Create index on success and sentiment for filtering
CREATE INDEX IF NOT EXISTS idx_calls_success_sentiment ON calls(success, sentiment);

