import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import type { Call } from "@/lib/db/schema";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Use template literal syntax for @vercel/postgres
    const result = await db<Call>`SELECT * FROM calls WHERE id = ${id}::uuid`;

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Call not found" }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching call:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
