# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**buzzmiru** is a web application that automatically collects viral tweets from X (Twitter), analyzes them using AI (Grok API), and displays insights about why they went viral, including categorization and sentiment analysis.

**Target Users:** Marketers, SNS managers, trend analysts, content creators

## Tech Stack

- **Frontend:** React + Next.js 14.x (App Router)
- **Backend:** Next.js API Routes
- **Database:** Supabase (PostgreSQL)
- **AI Analysis:** xAI Grok API (primary), Google Gemini API (fallback)
- **Data Collection:** X API v2
- **Styling:** Tailwind CSS 3.x
- **Deployment:** Vercel

## Development Commands

### Initial Setup
```bash
# Create Next.js project
npx create-next-app@latest buzzmiru
# Select: TypeScript=Yes, ESLint=Yes, Tailwind=Yes, src/=No, App Router=Yes, @/* alias=Yes

# Install dependencies
npm install @supabase/supabase-js axios date-fns

# Start development server
npm run dev
```

### Development
```bash
npm run dev          # Start dev server at http://localhost:3000
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Run ESLint
```

### ⚠️ IMPORTANT: Claude Code Rules
**DO NOT run `npm run dev` automatically without explicit user permission.**
- User will manage the dev server manually
- Only run npm commands if explicitly requested by the user
- Do not restart or kill dev servers without permission

## Architecture & Data Flow

### High-Level Data Flow
1. **X API** → Fetches viral tweets (Japanese, min 1000 likes)
2. **Supabase Database** → Stores raw tweet data
3. **Grok API** → Analyzes tweets (category, buzz_reason, sentiment)
4. **Supabase Database** → Stores analysis results
5. **Next.js Frontend** → Displays analyzed tweets with filters and infinite scroll

### Database Schema

**Table: `tweets`**
- Primary data: `id`, `text`, `author_*` fields, engagement metrics (`like_count`, `retweet_count`, etc.)
- AI analysis: `category`, `buzz_reason`, `sentiment`, `analyzed_at`
- Key indexes: `idx_like_count`, `idx_created_at`, `idx_category`, `idx_sentiment`, `idx_analyzed_at`

### API Endpoints

#### `GET /api/tweets`
Fetch tweets with filters and pagination
- Query params: `category`, `sentiment`, `sortBy`, `order`, `limit`, `offset`
- Returns: Paginated tweet list with `hasMore` flag for infinite scroll

#### `POST /api/fetch-tweets`
Collect tweets from X API and save to Supabase
- Auth: Optional `CRON_SECRET` bearer token
- Handles deduplication via upsert

#### `POST /api/analyze-tweets`
Analyze tweets using Grok API with retry logic
- Fetches unanalyzed tweets (`analyzed_at IS NULL`)
- Retry: 3 attempts with exponential backoff (1s → 2s → 4s)
- Error handling: Retries on 429/500/503, skips on 400/401/404

### Component Structure

```
App
├── Header (sticky header with logo)
├── FilterBar (category, sentiment, sort controls)
└── TweetGrid (infinite scroll container)
    ├── TweetCard × N (individual tweet display)
    └── LoadingSpinner
```

**Key Implementation Details:**
- **Infinite Scroll:** Uses Intersection Observer API to detect scroll bottom
- **Responsive Grid:** 3 columns (desktop) → 2 columns (tablet) → 1 column (mobile)
- **State Management:** React hooks (useState, useEffect) - no external state library

## Development Strategy (Hybrid Approach)

The project follows a **phased implementation** to avoid blocking on API key approvals:

### Phase 1: Environment Setup (Day 1)
- Setup Supabase with mock data (50-100 tweets)
- Configure environment variables
- **Deliverable:** Working Supabase connection with test data

### Phase 2: Backend Foundation (Day 2-3)
- Implement `GET /api/tweets` with filters, sorting, pagination
- **Deliverable:** API returns mock data with proper filtering

### Phase 3: Frontend (Day 4-7)
- Build all components (Header, FilterBar, TweetCard, TweetGrid)
- Implement infinite scroll
- **Deliverable:** Fully functional UI with mock data (API keys not required)

### Phase 4: X API Integration (Week 2)
- Get X API credentials
- Implement `/api/fetch-tweets`
- Build admin panel for manual triggers
- **Deliverable:** Real tweet collection from X API

### Phase 5: AI Analysis (Week 3)
- Get Grok API credentials
- Implement `/api/analyze-tweets` with retry logic
- **Deliverable:** AI-analyzed tweets displayed in UI

### Phase 6: Deployment (Week 4)
- Deploy to Vercel
- Setup Cron jobs (`vercel.json`)
- **Deliverable:** Production app with automated collection

## Environment Variables

Required environment variables (see `docs/env-variables.md` for details):

```bash
# Supabase (Phase 1)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# X API (Phase 4)
X_API_BEARER_TOKEN=

# Grok API (Phase 5 - Primary AI)
GROK_API_KEY=
GROK_API_URL=https://api.x.ai/v1/chat/completions

# Gemini API (Optional fallback)
GEMINI_API_KEY=
GEMINI_API_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent

# Cron Authentication (Phase 6)
CRON_SECRET=

# App Config
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## File Structure

```
buzzmiru/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Home page
│   ├── admin/page.tsx          # Admin panel (manual triggers)
│   └── api/
│       ├── tweets/route.ts     # GET tweets endpoint
│       ├── fetch-tweets/route.ts  # POST collect tweets
│       └── analyze-tweets/route.ts # POST analyze tweets
├── components/
│   ├── Header.tsx
│   ├── FilterBar.tsx
│   ├── TweetCard.tsx
│   ├── TweetGrid.tsx           # Infinite scroll implementation
│   └── LoadingSpinner.tsx
├── lib/
│   ├── supabase.ts             # Supabase client
│   ├── xapi.ts                 # X API client
│   ├── grok.ts                 # Grok API client (with retry)
│   └── types.ts                # TypeScript interfaces
└── docs/
    ├── README.md               # Documentation index
    ├── requirement.md          # Full requirements
    ├── database-setup.md       # Supabase setup guide
    ├── api-endpoints.md        # API specifications
    ├── env-variables.md        # Environment setup
    ├── implementation-plan.md  # Phase-by-phase guide
    ├── component-specs.md      # Component details
    └── mock-data.md            # Mock data generation
```

## Key Implementation Notes

### Grok API Retry Logic
Always implement retry with exponential backoff for Grok API calls:
- Max retries: 3 (total 4 attempts)
- Delays: 1s → 2s → 4s
- Retry on: 429, 500, 502, 503, ETIMEDOUT
- Skip on: 400, 401, 404
- On failure: Keep `analyzed_at = NULL` for future retry

### Infinite Scroll Pattern
```typescript
const observerTarget = useRef(null)

useEffect(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && hasMore && !isLoading) {
        loadMoreTweets()
      }
    },
    { threshold: 1.0 }
  )
  // ... observe observerTarget.current
}, [hasMore, isLoading])
```

### Cron Job Configuration
For Vercel deployment, create `vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/fetch-tweets",
      "schedule": "0 9 * * *"  // 9 AM daily
    },
    {
      "path": "/api/analyze-tweets",
      "schedule": "0 10 * * *"  // 10 AM daily
    }
  ]
}
```

## Documentation Reference

**IMPORTANT:** Always refer to `docs/` for detailed implementation guidance.

All detailed documentation is in `docs/`:
- **Getting Started:** Read `docs/README.md` first for navigation
- **Database Setup:** `docs/database-setup.md` - Step-by-step Supabase setup with SQL
- **API Specs:** `docs/api-endpoints.md` - Complete API specifications with code examples
- **Component Guide:** `docs/component-specs.md` - Full component implementations
- **Environment Variables:** `docs/env-variables.md` - All environment setup details
- **Mock Data:** `docs/mock-data.md` - Mock data generation scripts
- **Full Requirements:** `docs/requirement.md` - Comprehensive project requirements

### Implementation Workflow

1. **Before starting any phase:** Read the corresponding section in `docs/implementation-plan.md`
2. **During implementation:** Refer to the specific docs for details (API specs, component specs, etc.)
3. **After completing a task:** Check the checkbox in `docs/implementation-plan.md` to track progress
4. **When stuck:** Check the troubleshooting section in the relevant doc

### Progress Tracking

Use `docs/implementation-plan.md` as your progress tracker:
- Each phase has checkboxes `- [ ]` for tasks
- When you complete a task, update it to `- [x]` (checked)
- This helps track what's done and what's remaining
- Phase completion conditions are clearly defined in each section

Example:
```markdown
### Phase 1: 環境構築（Day 1）
- [x] Next.jsプロジェクト初期化
- [x] Tailwind CSS セットアップ
- [ ] Supabaseアカウント取得（5分）
- [ ] テーブル作成（tweets + INDEX）
```

Always update the implementation plan checkboxes as you work through tasks.
