-- Create campaign_mappings table for assistant_id -> campaign_name mapping
CREATE TABLE IF NOT EXISTS campaign_mappings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assistant_id TEXT NOT NULL UNIQUE,
  campaign_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create index on assistant_id for lookups
CREATE INDEX IF NOT EXISTS idx_campaign_mappings_assistant_id ON campaign_mappings(assistant_id);

