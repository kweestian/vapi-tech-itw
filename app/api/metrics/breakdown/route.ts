import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import type { MetricsBreakdown } from "@/types";

export async function GET(request: NextRequest) {
  try {
    // Get breakdown by sentiment
    const sentimentResult = await db.query<{
      sentiment: string;
      count: string;
    }>(
      `SELECT sentiment, COUNT(*) as count
       FROM calls
       GROUP BY sentiment
       ORDER BY count DESC`,
    );

    // Get breakdown by campaign (assistant_id)
    const campaignResult = await db.query<{
      assistant_id: string;
      campaign_name: string | null;
      count: string;
    }>(
      `SELECT 
         c.assistant_id,
         cm.campaign_name,
         COUNT(*) as count
       FROM calls c
       LEFT JOIN campaign_mappings cm ON c.assistant_id = cm.assistant_id
       WHERE c.assistant_id IS NOT NULL
       GROUP BY c.assistant_id, cm.campaign_name
       ORDER BY count DESC`,
    );

    // Get breakdown by failure reason
    const failureReasonResult = await db.query<{
      failure_reason: string;
      count: string;
    }>(
      `SELECT failure_reason, COUNT(*) as count
       FROM calls
       WHERE failure_reason IS NOT NULL
       GROUP BY failure_reason
       ORDER BY count DESC`,
    );

    const breakdown: MetricsBreakdown = {
      by_sentiment: sentimentResult.rows.map((row) => ({
        sentiment: row.sentiment as "positive" | "neutral" | "negative",
        count: parseInt(row.count, 10),
      })),
      by_campaign: campaignResult.rows.map((row) => ({
        assistant_id: row.assistant_id,
        campaign_name: row.campaign_name,
        count: parseInt(row.count, 10),
      })),
      by_failure_reason: failureReasonResult.rows.map((row) => ({
        failure_reason: row.failure_reason,
        count: parseInt(row.count, 10),
      })),
    };

    return NextResponse.json(breakdown);
  } catch (error) {
    console.error("Error fetching metrics breakdown:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

