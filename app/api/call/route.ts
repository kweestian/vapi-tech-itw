import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import type { Call } from "@/lib/db/schema";
import type { PaginatedResponse, CallFilters } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const searchParams = await request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = Math.min(
      parseInt(searchParams.get("limit") || "20", 10),
      100
    );
    const success = searchParams.get("success");
    const sentiment = searchParams.get("sentiment");

    const filters: CallFilters = {
      page,
      limit,
    };

    if (success !== null) {
      filters.success = success === "true";
    }
    if (sentiment) {
      filters.sentiment = sentiment as "positive" | "neutral" | "negative";
    }

    // Build WHERE clause
    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (filters.success !== undefined) {
      conditions.push(`success = $${paramIndex}`);
      params.push(filters.success);
      paramIndex++;
    }

    if (filters.sentiment) {
      conditions.push(`sentiment = $${paramIndex}`);
      params.push(filters.sentiment);
      paramIndex++;
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    // Get total count
    const countResult = await db.query<{ count: string }>(
      `SELECT COUNT(*) as count FROM calls ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count, 10);

    // Get paginated results
    const offset = (page - 1) * limit;
    params.push(limit, offset);

    const callsResult = await db.query<Call>(
      `SELECT * FROM calls ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${
        paramIndex + 1
      }`,
      params
    );

    const response: PaginatedResponse<Call> = {
      data: callsResult.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching calls:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
