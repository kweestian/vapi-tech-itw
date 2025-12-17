import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import type { AnalysisResult } from "@/types";

const analysisSchema = z.object({
  success: z.boolean().describe("Whether the call was successful"),
  failure_reason: z
    .string()
    .nullable()
    .describe("Reason for failure if unsuccessful, null if successful"),
  sentiment: z
    .enum(["positive", "neutral", "negative"])
    .describe("Overall sentiment of the call"),
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe("Confidence score for the analysis (0-1)"),
});

export async function analyzeTranscript(
  transcript: string,
  metadata?: {
    assistantId?: string;
    endedReason?: string;
  }
): Promise<AnalysisResult> {
  try {
    const result = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: analysisSchema,
      prompt: `Analyze the following phone call transcript and extract key metrics.

Transcript:
${transcript}

${metadata?.endedReason ? `Call ended reason: ${metadata.endedReason}` : ""}

Please determine:
1. Was the call successful? (Did it achieve its intended purpose?)
2. If unsuccessful, what was the failure reason?
3. What is the overall sentiment? (positive, neutral, or negative)
4. How confident are you in this analysis? (0-1 scale)

Return your analysis as structured data.`,
    });

    const analysis: AnalysisResult = {
      success: result.object.success,
      failure_reason: result.object.failure_reason,
      sentiment: result.object.sentiment,
      confidence: result.object.confidence,
    };

    return analysis;
  } catch (error) {
    console.error("Error analyzing transcript:", error);
    throw error;
  }
}
