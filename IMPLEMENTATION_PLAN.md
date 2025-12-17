# Wellpath Voice Analytics - Implementation Plan

## Project Overview

Next.js 15 App Router application for analyzing Vapi call transcripts and storing metrics in PostgreSQL.

## File Structure

```
wellpath-voice-analytics/
├── app/
│   ├── api/
│   │   ├── end-of-call-report/
│   │   │   └── route.ts              # POST webhook handler
│   │   ├── call/
│   │   │   └── route.ts              # GET paginated calls
│   │   └── metrics/
│   │       ├── summary/
│   │       │   └── route.ts          # GET daily aggregated metrics
│   │       └── breakdown/
│   │           └── route.ts          # GET grouped breakdown
│   ├── dashboard/
│   │   └── page.tsx                  # Main dashboard UI
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── db/
│   │   ├── client.ts                 # PostgreSQL client
│   │   ├── migrations/
│   │   │   ├── 001_initial_schema.sql
│   │   │   └── 002_campaign_mapping.sql
│   │   └── schema.ts                 # Database types
│   ├── ai/
│   │   └── analyzer.ts               # LLM transcript analysis
│   ├── validators/
│   │   └── webhook.ts                # Zod schemas
│   └── utils/
│       └── campaign.ts               # Campaign mapping utilities
├── components/
│   ├── ui/                           # shadcn components
│   ├── dashboard/
│   │   ├── calls-table.tsx
│   │   ├── metrics-summary.tsx
│   │   └── metrics-breakdown.tsx
│   └── layout/
│       └── header.tsx
├── types/
│   └── index.ts                      # Shared TypeScript types
├── .env.example
├── .env.local
├── package.json
├── tsconfig.json
├── next.config.ts
└── tailwind.config.ts
```

## Implementation Details

### 1. Database Schema

- `sentiment` ENUM type: 'positive', 'neutral', 'negative'
- `calls` table with all specified columns
- `campaign_mappings` table for assistant_id -> campaign_name

### 2. Webhook Handler (`POST /end-of-call-report`)

- Validate incoming payload with Zod
- Extract transcript and metadata
- Call LLM via Vercel AI SDK to analyze:
  - success (boolean)
  - failure_reason (string | null)
  - sentiment (enum)
  - confidence (0-1 float)
- Calculate duration from started_at/ended_at
- Store in PostgreSQL (idempotent - check vapi_call_id)
- Return 200 with success status

### 3. API Endpoints

**GET /call**

- Query params: page, limit, success, sentiment
- Returns paginated list of calls
- Filter by success boolean and sentiment enum

**GET /metrics/summary**

- Query params: start_date, end_date (optional, defaults to last 30 days)
- Returns daily aggregated:
  - success_rate (percentage)
  - avg_duration_seconds
  - total_calls
  - date

**GET /metrics/breakdown**

- Returns grouped counts:
  - by sentiment
  - by assistant_id (campaign)
  - by failure_reason
- Includes campaign names from mapping table

### 4. Dashboard Page

- Uses shadcn UI components
- Tailwind v4 styling
- Displays:
  - Metrics summary cards
  - Calls table with pagination
  - Breakdown charts/visualizations
  - Filters for date range, success, sentiment

### 5. LLM Analysis Prompt

Extract structured data from transcript:

- Determine if call was successful
- Identify failure reason if unsuccessful
- Assess sentiment (positive/neutral/negative)
- Provide confidence score (0-1)

### 6. Error Handling

- Idempotent webhook processing (check existing vapi_call_id)
- Safe parsing with Zod validation
- Clear error messages
- Sentry integration for exceptions

## Dependencies

- next@15.x
- react@19.x
- typescript
- @vercel/ai (for LLM)
- zod (validation)
- @vercel/postgres or pg (PostgreSQL)
- @sentry/nextjs (error tracking)
- tailwindcss@4.x
- shadcn/ui components

## Environment Variables

- DATABASE_URL (PostgreSQL connection string)
- AI_API_KEY (OpenAI/Anthropic API key for Vercel AI SDK)
- SENTRY_DSN (optional, for error tracking)
