"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { Call } from "@/lib/db/schema";

export default function CallDetailPage() {
  const params = useParams();
  const callId = params.id as string;
  const [call, setCall] = React.useState<Call | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchCall = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/call/${callId}`);
        if (!response.ok) {
          if (response.status === 404) {
            setError("Call not found");
          } else {
            setError("Failed to load call details");
          }
          return;
        }
        const data = await response.json();
        setCall(data);
      } catch (err) {
        console.error("Error fetching call:", err);
        setError("Failed to load call details");
      } finally {
        setLoading(false);
      }
    };

    if (callId) {
      fetchCall();
    }
  }, [callId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-foreground-muted">Loading call details...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !call) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-5xl mx-auto">
          <Link
            href="/dashboard"
            className="inline-flex items-center text-primary-400 hover:text-primary-300 mb-6"
          >
            ← Back to Dashboard
          </Link>
          <div className="bg-background-light p-6 rounded-lg border border-red-500/20">
            <h1 className="text-2xl font-bold text-foreground mb-2">Error</h1>
            <p className="text-foreground-muted">{error || "Call not found"}</p>
          </div>
        </div>
      </div>
    );
  }

  const rawPayload =
    typeof call.raw_payload === "string"
      ? JSON.parse(call.raw_payload)
      : call.raw_payload;

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-5xl mx-auto">
        <Link
          href="/dashboard"
          className="inline-flex items-center text-primary-400 hover:text-primary-300 mb-6 transition-colors"
        >
          ← Back to Dashboard
        </Link>

        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary-500 to-accent-500 bg-clip-text text-transparent">
            Call Details
          </h1>
          <p className="text-foreground-muted">
            Vapi Call ID: {call.vapi_call_id}
          </p>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-background-light p-4 rounded-lg border border-primary-500/20">
            <div className="text-sm text-foreground-muted mb-1">Status</div>
            <div
              className={`text-lg font-semibold ${
                call.success ? "text-green-400" : "text-red-400"
              }`}
            >
              {call.success ? "Success" : "Failed"}
            </div>
          </div>
          <div className="bg-background-light p-4 rounded-lg border border-primary-500/20">
            <div className="text-sm text-foreground-muted mb-1">Sentiment</div>
            <div className="text-lg font-semibold text-foreground capitalize">
              {call.sentiment}
            </div>
          </div>
          <div className="bg-background-light p-4 rounded-lg border border-primary-500/20">
            <div className="text-sm text-foreground-muted mb-1">Duration</div>
            <div className="text-lg font-semibold text-foreground">
              {call.duration_seconds}s
            </div>
          </div>
          <div className="bg-background-light p-4 rounded-lg border border-primary-500/20">
            <div className="text-sm text-foreground-muted mb-1">Confidence</div>
            <div className="text-lg font-semibold text-foreground">
              {call.confidence
                ? `${(call.confidence * 100).toFixed(0)}%`
                : "N/A"}
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Call Information */}
            <div className="bg-background-light p-6 rounded-lg border border-primary-500/20">
              <h2 className="text-xl font-semibold mb-4 text-foreground">
                Call Information
              </h2>
              <div className="space-y-3">
                <div>
                  <div className="text-sm text-foreground-muted mb-1">
                    Call ID
                  </div>
                  <div className="text-foreground font-mono text-sm">
                    {call.id}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-foreground-muted mb-1">
                    Vapi Call ID
                  </div>
                  <div className="text-foreground font-mono text-sm">
                    {call.vapi_call_id}
                  </div>
                </div>
                {call.assistant_id && (
                  <div>
                    <div className="text-sm text-foreground-muted mb-1">
                      Assistant ID
                    </div>
                    <div className="text-foreground font-mono text-sm">
                      {call.assistant_id}
                    </div>
                  </div>
                )}
                {call.ended_reason && (
                  <div>
                    <div className="text-sm text-foreground-muted mb-1">
                      Ended Reason
                    </div>
                    <div className="text-foreground capitalize">
                      {call.ended_reason}
                    </div>
                  </div>
                )}
                {call.failure_reason && (
                  <div>
                    <div className="text-sm text-foreground-muted mb-1">
                      Failure Reason
                    </div>
                    <div className="text-red-400">{call.failure_reason}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Timestamps */}
            <div className="bg-background-light p-6 rounded-lg border border-primary-500/20">
              <h2 className="text-xl font-semibold mb-4 text-foreground">
                Timestamps
              </h2>
              <div className="space-y-3">
                <div>
                  <div className="text-sm text-foreground-muted mb-1">
                    Created At
                  </div>
                  <div className="text-foreground">
                    {new Date(call.created_at).toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-foreground-muted mb-1">
                    Started At
                  </div>
                  <div className="text-foreground">
                    {new Date(call.started_at).toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-foreground-muted mb-1">
                    Ended At
                  </div>
                  <div className="text-foreground">
                    {new Date(call.ended_at).toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-foreground-muted mb-1">
                    Analyzed At
                  </div>
                  <div className="text-foreground">
                    {new Date(call.analyzed_at).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Transcript */}
            <div className="bg-background-light p-6 rounded-lg border border-primary-500/20">
              <h2 className="text-xl font-semibold mb-4 text-foreground">
                Transcript
              </h2>
              <div className="bg-background-lighter p-4 rounded-lg border border-primary-500/10">
                <pre className="text-sm text-foreground whitespace-pre-wrap font-sans">
                  {call.transcript}
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* Raw Payload */}
        <div className="bg-background-light p-6 rounded-lg border border-primary-500/20">
          <h2 className="text-xl font-semibold mb-4 text-foreground">
            Raw Payload
          </h2>
          <div className="bg-background-lighter p-4 rounded-lg border border-primary-500/10 overflow-x-auto">
            <pre className="text-xs text-foreground-muted font-mono">
              {JSON.stringify(rawPayload, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
