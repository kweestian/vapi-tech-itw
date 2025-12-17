export type Sentiment = "positive" | "neutral" | "negative";

export interface Call {
  id: string;
  vapi_call_id: string;
  assistant_id: string | null;
  created_at: Date;
  updated_at: Date;
  started_at: Date;
  ended_at: Date;
  ended_reason: string | null;
  transcript: string;
  raw_payload: unknown;
  success: boolean;
  failure_reason: string | null;
  sentiment: Sentiment;
  confidence: number | null;
  duration_seconds: number;
  analyzed_at: Date;
}

export interface CampaignMapping {
  id: string;
  assistant_id: string;
  campaign_name: string;
  created_at: Date;
  updated_at: Date;
}

