import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { vapiWebhookSchema } from "@/lib/validators/webhook";
import { analyzeTranscript } from "@/lib/ai/analyzer";
import { db } from "@/lib/db/client";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate payload
    const validationResult = vapiWebhookSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const payload = validationResult.data;
    const vapiCallId = payload.id;

    // Check if call already exists (idempotency)
    const existingCall = await db.query<{ id: string }>(
      `SELECT id FROM calls WHERE vapi_call_id = $1`,
      [vapiCallId]
    );

    if (existingCall.rows.length > 0) {
      return NextResponse.json(
        { message: "Call already processed", call_id: existingCall.rows[0].id },
        { status: 200 }
      );
    }

    // Analyze transcript
    const analysis = await analyzeTranscript(payload.transcript, {
      assistantId: payload.assistantId,
      endedReason: payload.endedReason,
    });

    // Insert into database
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
      { message: "Call processed successfully", call_id: callId },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error processing webhook:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
