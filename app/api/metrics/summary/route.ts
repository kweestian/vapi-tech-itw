import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import type { MetricsSummary } from "@/types";
import { subDays, format } from "date-fns";

export async function GET(request: NextRequest) {
  try {
    const searchParams = await request.nextUrl.searchParams;
    const startDateParam = searchParams.get("start_date");
    const endDateParam = searchParams.get("end_date");

    const endDate = endDateParam ? new Date(endDateParam) : new Date();
    const startDate = startDateParam
      ? new Date(startDateParam)
      : subDays(endDate, 30);

    // Format dates as ISO strings for PostgreSQL
    const startDateISO = startDate.toISOString();
    const endDateISO = endDate.toISOString();

    console.log("Querying summary from", startDateISO, "to", endDateISO);

    // Use template literal syntax for @vercel/postgres
    const result = await db<{
      date: string;
      success_rate: number | null;
      avg_duration_seconds: number | null;
      total_calls: string;
    }>`SELECT 
        DATE(created_at) as date,
        AVG(CASE WHEN success THEN 1.0 ELSE 0.0 END) * 100 as success_rate,
        AVG(duration_seconds) as avg_duration_seconds,
        COUNT(*)::text as total_calls
      FROM calls
      GROUP BY DATE(created_at)
      ORDER BY date DESC`;

    console.log("Query result rows:", result.rows.length);

    const summary: MetricsSummary[] = result.rows.map((row) => ({
      date: format(new Date(row.date), "yyyy-MM-dd"),
      success_rate: row.success_rate
        ? parseFloat(row.success_rate.toString())
        : 0,
      avg_duration_seconds: row.avg_duration_seconds
        ? parseFloat(row.avg_duration_seconds.toString())
        : 0,
      total_calls: parseInt(row.total_calls, 10),
    }));

    return NextResponse.json(summary);
  } catch (error) {
    console.error("Error fetching metrics summary:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
