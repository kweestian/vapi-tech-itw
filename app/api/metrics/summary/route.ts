import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import type { MetricsSummary } from "@/types";
import { subDays, format } from "date-fns";

export async function GET(request: NextRequest) {
  try {
    const searchParams = await request.nextUrl.searchParams;
    const startDateParam = searchParams.get("start_date");
    const endDateParam = searchParams.get("end_date");

    const endDate = endDateParam
      ? new Date(endDateParam)
      : new Date();
    const startDate = startDateParam
      ? new Date(startDateParam)
      : subDays(endDate, 30);

    const result = await db.query<{
      date: string;
      success_rate: number;
      avg_duration_seconds: number;
      total_calls: number;
    }>(
      `SELECT 
        DATE(created_at) as date,
        AVG(CASE WHEN success THEN 1.0 ELSE 0.0 END) * 100 as success_rate,
        AVG(duration_seconds) as avg_duration_seconds,
        COUNT(*) as total_calls
      FROM calls
      WHERE created_at >= $1 AND created_at <= $2
      GROUP BY DATE(created_at)
      ORDER BY date DESC`,
      [startDate, endDate],
    );

    const summary: MetricsSummary[] = result.rows.map((row) => ({
      date: format(new Date(row.date), "yyyy-MM-dd"),
      success_rate: parseFloat(row.success_rate.toString()),
      avg_duration_seconds: parseFloat(row.avg_duration_seconds.toString()),
      total_calls: parseInt(row.total_calls.toString(), 10),
    }));

    return NextResponse.json(summary);
  } catch (error) {
    console.error("Error fetching metrics summary:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

