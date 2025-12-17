import { NextRequest, NextResponse } from "next/server";
import { vapiWebhookSchema } from "@/lib/validators/webhook";
import { analyzeTranscript } from "@/lib/ai/analyzer";
import { db } from "@/lib/db/client";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate payload and normalize timestamps
    const validationResult = vapiWebhookSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Invalid payload",
          details: validationResult.error.errors,
        },
        { status: 400 }
      );
    }

    const payload = validationResult.data;
    const vapiCallId = payload.id;

    // Analyze transcript first (approach A: analyze inline before insert)
    let analysis;
    try {
      analysis = await analyzeTranscript(payload.transcript, {
        assistantId: payload.assistantId,
        endedReason: payload.endedReason,
      });
    } catch (error) {
      console.error("Error analyzing transcript:", error);
      return NextResponse.json(
        {
          error: "Failed to analyze transcript",
          message: error instanceof Error ? error.message : "Unknown error",
        },
        { status: 500 }
      );
    }

    // Check if call already exists (idempotency)
    const existingCall = await db.query<{ id: string }>(
      `SELECT id FROM calls WHERE vapi_call_id = $1`,
      [vapiCallId]
    );

    if (existingCall.rows.length > 0) {
      // Update existing record instead of creating duplicate
      const updateResult = await db.query<{ id: string }>(
        `UPDATE calls SET
          assistant_id = $2,
          updated_at = $3,
          started_at = $4,
          ended_at = $5,
          ended_reason = $6,
          transcript = $7,
          raw_payload = $8,
          success = $9,
          failure_reason = $10,
          sentiment = $11,
          confidence = $12,
          analyzed_at = now()
        WHERE vapi_call_id = $1
        RETURNING id`,
        [
          vapiCallId,
          payload.assistantId || null,
          payload.updatedAt,
          payload.startedAt,
          payload.endedAt,
          payload.endedReason || null,
          payload.transcript,
          JSON.stringify(body),
          analysis.success,
          analysis.failure_reason,
          analysis.sentiment,
          analysis.confidence,
        ]
      );

      return NextResponse.json(
        {
          message: "Call updated successfully",
          call_id: updateResult.rows[0].id,
          updated: true,
        },
        { status: 200 }
      );
    }

    // Insert new record
    const result = await db.query<{ id: string }>(
      `INSERT INTO calls (
        vapi_call_id,
        assistant_id,
        created_at,
        updated_at,
        started_at,
        ended_at,
        ended_reason,
        transcript,
        raw_payload,
        success,
        failure_reason,
        sentiment,
        confidence
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING id`,
      [
        vapiCallId,
        payload.assistantId || null,
        payload.createdAt,
        payload.updatedAt,
        payload.startedAt,
        payload.endedAt,
        payload.endedReason || null,
        payload.transcript,
        JSON.stringify(body),
        analysis.success,
        analysis.failure_reason,
        analysis.sentiment,
        analysis.confidence,
      ]
    );

    const callId = result.rows[0].id;

    return NextResponse.json(
      {
        message: "Call processed successfully",
        call_id: callId,
        updated: false,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error processing webhook:", error);

    // Handle database errors
    if (error instanceof Error) {
      // Check for common database constraint violations
      if (
        error.message.includes("violates") ||
        error.message.includes("constraint")
      ) {
        return NextResponse.json(
          {
            error: "Database constraint violation",
            message: error.message,
          },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
