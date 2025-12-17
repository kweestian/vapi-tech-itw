import type { Sentiment } from "@/lib/db/schema";

export interface AnalysisResult {
  success: boolean;
  failure_reason: string | null;
  sentiment: Sentiment;
  confidence: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CallFilters {
  page?: number;
  limit?: number;
  success?: boolean;
  sentiment?: Sentiment;
}

export interface MetricsSummary {
  date: string;
  success_rate: number;
  avg_duration_seconds: number;
  total_calls: number;
}

export interface MetricsBreakdown {
  by_sentiment: Array<{
    sentiment?: Sentiment;
    count?: number;
  }>;
  by_campaign: Array<{
    assistant_id: string;
    campaign_name: string | null;
    count: number;
  }>;
  by_failure_reason: Array<{
    failure_reason: string;
    count: number;
  }>;
}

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
