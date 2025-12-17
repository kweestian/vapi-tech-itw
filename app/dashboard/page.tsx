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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
              <h3 className="text-lg font-semibold mb-4">By Campaign</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {breakdown?.by_campaign?.map((item) => (
                  <div key={item.assistant_id} className="flex justify-between">
                    <span className="truncate">
                      {item.campaign_name || item.assistant_id}
                    </span>
                    <span className="font-medium ml-2">{item.count}</span>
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
