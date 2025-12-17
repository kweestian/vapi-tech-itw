"use client";

import * as React from "react";
import type { Call, MetricsSummary, MetricsBreakdown } from "@/types";
import type { Sentiment } from "@/lib/db/schema";

export default function DashboardPage() {
  const [calls, setCalls] = React.useState<Call[]>([]);
  const [summary, setSummary] = React.useState<MetricsSummary[]>([]);
  const [breakdown, setBreakdown] = React.useState<MetricsBreakdown | null>(
    null
  );
  const [loading, setLoading] = React.useState(true);
  const [page, setPage] = React.useState(1);
  const [filters, setFilters] = React.useState<{
    success?: boolean;
    sentiment?: Sentiment;
  }>({});
  const [testJson, setTestJson] = React.useState("");
  const [testLoading, setTestLoading] = React.useState(false);
  const [testResult, setTestResult] = React.useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const fetchCalls = React.useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      });
      if (filters.success !== undefined) {
        params.append("success", filters.success.toString());
      }
      if (filters.sentiment) {
        params.append("sentiment", filters.sentiment);
      }

      const response = await fetch(`/api/call?${params}`);
      const data = await response.json();
      setCalls(data.data);
    } catch (error) {
      console.error("Failed to fetch calls:", error);
    }
  }, [page, filters]);

  const fetchSummary = React.useCallback(async () => {
    try {
      const response = await fetch("/api/metrics/summary");
      const data = await response.json();
      console.log("data", data);
      setSummary(data);
    } catch (error) {
      console.error("Failed to fetch summary:", error);
    }
  }, []);

  const fetchBreakdown = React.useCallback(async () => {
    try {
      const response = await fetch("/api/metrics/breakdown");
      const data = await response.json();
      setBreakdown(data);
    } catch (error) {
      console.error("Failed to fetch breakdown:", error);
    }
  }, []);

  const handleTestSubmit = React.useCallback(async () => {
    if (!testJson.trim()) {
      setTestResult({
        success: false,
        message: "Please paste JSON payload",
      });
      return;
    }

    setTestLoading(true);
    setTestResult(null);

    try {
      const payload = JSON.parse(testJson);
      const response = await fetch("/api/end-of-call-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setTestResult({
          success: true,
          message: data.message || "Success!",
        });
        // Refresh data after successful submission
        await Promise.all([fetchCalls(), fetchSummary(), fetchBreakdown()]);
      } else {
        setTestResult({
          success: false,
          message: data.error || data.message || "Failed to process",
        });
      }
    } catch (error) {
      setTestResult({
        success: false,
        message:
          error instanceof Error
            ? `Error: ${error.message}`
            : "Invalid JSON or network error",
      });
    } finally {
      setTestLoading(false);
    }
  }, [testJson, fetchCalls, fetchSummary, fetchBreakdown]);

  React.useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchCalls(), fetchSummary(), fetchBreakdown()]);
      setLoading(false);
    };
    loadData();
  }, [fetchCalls, fetchSummary, fetchBreakdown]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Voice Analytics Dashboard</h1>

        {/* Test Interface */}
        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <h2 className="text-xl font-semibold mb-4">Test Webhook Endpoint</h2>
          <p className="text-sm text-gray-600 mb-4">
            Paste JSON payload to test the /api/end-of-call-report endpoint
          </p>
          <div className="space-y-4">
            <textarea
              value={testJson}
              onChange={(e) => setTestJson(e.target.value)}
              placeholder='{"id": "call_123", "assistantId": "assistant_456", "createdAt": "2024-01-01T00:00:00Z", "updatedAt": "2024-01-01T00:05:00Z", "startedAt": "2024-01-01T00:00:00Z", "endedAt": "2024-01-01T00:05:00Z", "transcript": "Hello, this is a test call..."}'
              className="w-full h-48 p-3 border border-gray-300 rounded-lg font-mono text-sm"
            />
            <div className="flex gap-4 items-center">
              <button
                onClick={handleTestSubmit}
                disabled={testLoading || !testJson.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {testLoading ? "Processing..." : "Send Test Payload"}
              </button>
              <button
                onClick={() => {
                  setTestJson("");
                  setTestResult(null);
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Clear
              </button>
            </div>
            {testResult && (
              <div
                className={`p-4 rounded-lg ${
                  testResult.success
                    ? "bg-green-50 text-green-800 border border-green-200"
                    : "bg-red-50 text-red-800 border border-red-200"
                }`}
              >
                <p className="font-medium">{testResult.message}</p>
              </div>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {summary.length > 0 && (
            <>
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Total Calls (Last 30 Days)
                </h3>
                <p className="text-3xl font-bold">
                  {summary.reduce((acc, s) => acc + s.total_calls, 0)}
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Avg Success Rate
                </h3>
                <p className="text-3xl font-bold">
                  {(
                    summary.reduce((acc, s) => acc + s.success_rate, 0) /
                    summary.length
                  ).toFixed(1)}
                  %
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Avg Duration
                </h3>
                <p className="text-3xl font-bold">
                  {Math.round(
                    summary.reduce(
                      (acc, s) => acc + s.avg_duration_seconds,
                      0
                    ) / summary.length
                  )}
                  s
                </p>
              </div>
            </>
          )}
        </div>

        {/* Breakdown Section */}
        {breakdown && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-4">By Sentiment</h3>
              <div className="space-y-2">
                {breakdown?.by_sentiment?.map((item) => (
                  <div key={item.sentiment} className="flex justify-between">
                    <span className="capitalize">{item.sentiment}</span>
                    <span className="font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-4">By Failure Reason</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {breakdown?.by_failure_reason?.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span className="truncate">{item.failure_reason}</span>
                    <span className="font-medium ml-2">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h3 className="text-lg font-semibold mb-4">Filters</h3>
          <div className="flex gap-4 flex-wrap">
            <select
              value={filters.success?.toString() || ""}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  success:
                    e.target.value === ""
                      ? undefined
                      : e.target.value === "true",
                })
              }
              className="px-4 py-2 border rounded-lg"
            >
              <option value="">All Success States</option>
              <option value="true">Success</option>
              <option value="false">Failed</option>
            </select>
            <select
              value={filters.sentiment || ""}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  sentiment:
                    e.target.value === ""
                      ? undefined
                      : (e.target.value as Sentiment),
                })
              }
              className="px-4 py-2 border rounded-lg"
            >
              <option value="">All Sentiments</option>
              <option value="positive">Positive</option>
              <option value="neutral">Neutral</option>
              <option value="negative">Negative</option>
            </select>
            <button
              onClick={() => {
                setFilters({});
                setPage(1);
              }}
              className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Calls Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h3 className="text-lg font-semibold">Recent Calls</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Call ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Assistant
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Success
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Sentiment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Confidence
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {calls?.map((call) => (
                  <tr key={call.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono">
                      {call.vapi_call_id.slice(0, 8)}...
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {call.assistant_id || "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          call.success
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {call.success ? "Success" : "Failed"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="capitalize text-sm">
                        {call.sentiment}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {call.duration_seconds}s
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {call.confidence
                        ? (call.confidence * 100).toFixed(0) + "%"
                        : "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(call.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 border-t flex justify-between items-center">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600">Page {page}</span>
            <button
              onClick={() => setPage(page + 1)}
              disabled={calls?.length < 20}
              className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
