# 実装計画

## 概要

このドキュメントでは、ハイブリッドアプローチに基づくbuzzmiruの段階的な実装計画を記載しています。

## 📋 進捗管理について

このドキュメントは**進捗管理ツール**としても機能します：

### チェックボックスの使い方
- `- [ ]` → 未完了タスク
- `- [x]` → 完了済みタスク

### 進捗管理フロー
1. **Phase開始時**: 該当Phaseの「タスクチェックリスト」を確認
2. **タスク実行中**: 詳細な実装手順を「タスク」セクションで確認
3. **タスク完了時**: チェックリストの該当項目を `- [x]` に更新
4. **Phase完了時**: 「完了条件」をすべて満たしているか確認

### 例
```markdown
### タスクチェックリスト
- [x] Next.jsプロジェクト初期化  ← 完了
- [x] 必要なパッケージをインストール  ← 完了
- [ ] Supabaseアカウント作成  ← 未完了（次に取り組む）
```

**重要**: タスク完了後は必ずチェックボックスを更新してください。これにより、プロジェクトの進捗が一目でわかります。

---

## Phase 1: 環境構築（Day 1）

### 目標
Next.jsプロジェクトとSupabaseの初期設定を完了し、モックデータで開発できる状態にする

### タスクチェックリスト
- [x] Next.jsプロジェクト初期化
- [x] 必要なパッケージをインストール
- [x] Supabaseアカウント作成
- [x] 環境変数設定
- [x] TypeScript型定義作成
- [x] Supabaseクライアント作成

### タスク

#### 1-1. Next.jsプロジェクト初期化

```bash
# プロジェクト作成
npx create-next-app@latest buzzmiru

# 質問への回答
✔ Would you like to use TypeScript? … Yes
✔ Would you like to use ESLint? … Yes
✔ Would you like to use Tailwind CSS? … Yes
✔ Would you like to use `src/` directory? … No
✔ Would you like to use App Router? … Yes
✔ Would you like to customize the default import alias (@/*)? … Yes
✔ What import alias would you like configured? … @/*

# プロジェクトに移動
cd buzzmiru
```

#### 1-2. 必要なパッケージをインストール

```bash
# Supabaseクライアント
npm install @supabase/supabase-js

# その他の依存関係（必要に応じて）
npm install axios date-fns
```

#### 1-3. Supabaseアカウント作成

**手順**: `docs/database-setup.md` 参照

1. Supabaseアカウント作成
2. プロジェクト作成（buzzmiru）
3. APIキー取得
4. テーブル作成（tweets）
5. モックデータ挿入（10件）

#### 1-4. 環境変数設定

**手順**: `docs/env-variables.md` 参照

```bash
# .env.localファイル作成
touch .env.local
```

`.env.local`に以下を記載：

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

#### 1-5. TypeScript型定義作成

```typescript
// lib/types.ts
export interface Tweet {
  id: string
  text: string
  author_id: string
  author_name: string
  author_username: string
  author_icon: string | null
  like_count: number
  retweet_count: number
  quote_count: number
  reply_count: number
  created_at: string
  fetched_at: string
  lang: string
  category: string | null
  buzz_reason: string | null
  sentiment: string | null
  analyzed_at: string | null
}

export interface Filters {
  category?: string
  sentiment?: string
  sortBy: 'like_count' | 'retweet_count' | 'created_at'
  order: 'asc' | 'desc'
}
```

#### 1-6. Supabaseクライアント作成

```typescript
// lib/supabase.ts
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export function createClient() {
  return createSupabaseClient(supabaseUrl, supabaseAnonKey)
}
```

#### 完了条件
- ✅ Next.jsプロジェクトが起動する（`npm run dev`）
- ✅ Supabaseにモックデータが10件以上保存されている
- ✅ 環境変数が正しく設定されている

---

## Phase 2: バックエンド基盤（Day 2-3）

### 目標
ツイート取得APIを実装し、フィルタ・ソート・ページネーション機能を完成させる

### タスクチェックリスト
- [x] `/api/tweets` GETエンドポイント実装
- [x] フィルタ機能実装（category, sentiment）
- [x] ソート機能実装（like_count, created_at, retweet_count）
- [x] ページネーション実装（offset, limit）
- [x] APIテスト実行

### タスク

#### 2-1. `/api/tweets` GETエンドポイント実装

```typescript
// app/api/tweets/route.ts
import { createClient } from '@/lib/supabase'
import { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)

  const category = searchParams.get('category')
  const sentiment = searchParams.get('sentiment')
  const sortBy = searchParams.get('sortBy') || 'like_count'
  const order = searchParams.get('order') || 'desc'
  const limit = parseInt(searchParams.get('limit') || '50')
  const offset = parseInt(searchParams.get('offset') || '0')

  const supabase = createClient()

  let query = supabase
    .from('tweets')
    .select('*', { count: 'exact' })

  // フィルタ適用
  if (category) query = query.eq('category', category)
  if (sentiment) query = query.eq('sentiment', sentiment)

  // ソート
  query = query.order(sortBy, { ascending: order === 'asc' })

  // ページネーション
  query = query.range(offset, offset + limit - 1)

  const { data, error, count } = await query

  if (error) {
    console.error('Supabase error:', error)
    return Response.json({ success: false, error: error.message }, { status: 500 })
  }

  return Response.json({
    success: true,
    data: data || [],
    total: count || 0,
    hasMore: count ? offset + limit < count : false
  })
}
```

#### 2-2. APIテスト

```bash
# 開発サーバー起動
npm run dev

# ブラウザまたはcurlでテスト
curl http://localhost:3000/api/tweets
curl http://localhost:3000/api/tweets?category=AI
curl http://localhost:3000/api/tweets?sortBy=created_at&order=desc
```

#### 完了条件
- ✅ `/api/tweets` がデータを返却する
- ✅ フィルタ（category, sentiment）が動作する
- ✅ ソート（like_count, created_at, retweet_count）が動作する
- ✅ ページネーション（offset, limit）が動作する

---

## Phase 3: フロントエンド（Day 4-7）

### 目標
モックデータを使用して、完全に動作するUIを実装する

### タスクチェックリスト
- [x] Header コンポーネント実装
- [x] FilterBar コンポーネント実装
- [x] TweetCard コンポーネント実装
- [x] TweetGrid コンポーネント実装（無限スクロール）
- [x] ホームページ統合
- [x] レスポンシブデザイン確認（デスクトップ3カラム、タブレット2カラム、モバイル1カラム）

### タスク

#### 3-1. Header コンポーネント

```typescript
// components/Header.tsx
export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-blue-600">
            buzzmiru
          </h1>
          <p className="text-sm text-gray-600">
            バズツイート分析ツール
          </p>
        </div>
      </div>
    </header>
  )
}
```

#### 3-2. FilterBar コンポーネント

詳細は `docs/component-specs.md` 参照

#### 3-3. TweetCard コンポーネント

詳細は `docs/component-specs.md` 参照

#### 3-4. TweetGrid コンポーネント（無限スクロール）

詳細は `docs/component-specs.md` 参照

#### 3-5. ホームページ統合

```typescript
// app/page.tsx
'use client'

import { useState, useEffect } from 'react'
import Header from '@/components/Header'
import FilterBar from '@/components/FilterBar'
import TweetGrid from '@/components/TweetGrid'
import { Tweet, Filters } from '@/lib/types'

export default function Home() {
  const [tweets, setTweets] = useState<Tweet[]>([])
  const [filters, setFilters] = useState<Filters>({
    sortBy: 'like_count',
    order: 'desc'
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchTweets()
  }, [filters])

  const fetchTweets = async () => {
    setIsLoading(true)
    const params = new URLSearchParams({
      sortBy: filters.sortBy,
      order: filters.order,
      ...(filters.category && { category: filters.category }),
      ...(filters.sentiment && { sentiment: filters.sentiment })
    })

    const response = await fetch(`/api/tweets?${params}`)
    const data = await response.json()

    if (data.success) {
      setTweets(data.data)
    }
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <FilterBar filters={filters} onFilterChange={setFilters} />
        <TweetGrid tweets={tweets} isLoading={isLoading} />
      </main>
    </div>
  )
}
```

#### 完了条件
- ✅ ホームページでツイート一覧が表示される
- ✅ フィルタバーでカテゴリ・感情フィルタが動作する
- ✅ 無限スクロールが動作する
- ✅ レスポンシブデザイン（デスクトップ3カラム、タブレット2カラム、モバイル1カラム）

---

## Phase 4: X API連携（Week 2）

### 目標
X APIからリアルツイートを取得し、Supabaseに保存する

### タスクチェックリスト
- [ ] X API申請・取得
- [ ] X APIクライアント実装（`lib/xapi.ts`）
- [ ] `/api/fetch-tweets` エンドポイント実装
- [ ] 管理画面作成（`app/admin/page.tsx`）
- [ ] リアルツイート100件取得テスト
- [ ] 動作確認

### タスク

#### 4-1. X API申請・取得

**手順**: `docs/requirement.md` の「X API取得手順」参照

#### 4-2. X APIクライアント実装

```typescript
// lib/xapi.ts
interface TweetData {
  id: string
  text: string
  author_id: string
  created_at: string
  public_metrics: {
    like_count: number
    retweet_count: number
    quote_count: number
    reply_count: number
  }
}

export async function fetchTweetsFromX(minLikes: number = 1000, maxResults: number = 100) {
  const params = new URLSearchParams({
    query: `lang:ja min_faves:${minLikes} -is:retweet`,
    max_results: maxResults.toString(),
    'tweet.fields': 'created_at,public_metrics,lang,author_id',
    'user.fields': 'name,username,profile_image_url',
    expansions: 'author_id'
  })

  const response = await fetch(
    `https://api.twitter.com/2/tweets/search/recent?${params}`,
    {
      headers: {
        'Authorization': `Bearer ${process.env.X_API_BEARER_TOKEN}`
      }
    }
  )

  if (!response.ok) {
    throw new Error(`X API Error: ${response.statusText}`)
  }

  return await response.json()
}
```

#### 4-3. `/api/fetch-tweets` エンドポイント実装

詳細は `docs/api-endpoints.md` 参照

#### 4-4. 管理画面作成

```typescript
// app/admin/page.tsx
'use client'

import { useState } from 'react'

export default function AdminPage() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleFetchTweets = async () => {
    setLoading(true)
    const response = await fetch('/api/fetch-tweets', { method: 'POST' })
    const data = await response.json()
    setResult(data)
    setLoading(false)
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">管理画面</h1>

      <div className="space-y-4">
        <button
          onClick={handleFetchTweets}
          disabled={loading}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? '取得中...' : 'ツイート収集実行'}
        </button>

        {result && (
          <pre className="bg-gray-100 p-4 rounded-lg overflow-auto">
            {JSON.stringify(result, null, 2)}
          </pre>
        )}
      </div>
    </div>
  )
}
```

#### 完了条件
- ✅ X APIから実際のツイートを取得できる
- ✅ Supabaseにツイートが保存される
- ✅ 管理画面から手動実行できる

---

## Phase 5: AI分析（Week 3）

### 目標
Grok APIを使ってツイートを分析し、結果を保存する

### タスクチェックリスト
- [ ] Grok API取得
- [ ] Grok APIクライアント実装（`lib/grok.ts`）
- [ ] リトライロジック実装（3回、指数バックオフ）
- [ ] `/api/analyze-tweets` エンドポイント実装
- [ ] 管理画面にAI分析ボタン追加
- [ ] 動作確認

### タスク

#### 5-1. Grok API取得

**手順**: `docs/requirement.md` の「Grok API取得手順」参照

#### 5-2. Grok APIクライアント実装

```typescript
// lib/grok.ts
import { Tweet } from './types'

interface AnalysisResult {
  category: string
  buzz_reason: string
  sentiment: string
}

export async function analyzeWithGrok(tweet: Tweet): Promise<AnalysisResult> {
  const response = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.GROK_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'grok-3-mini',
      messages: [
        {
          role: 'system',
          content: `あなたはSNSのバズツイート分析の専門家です。
以下の形式でJSON形式の分析結果を返してください：
{
  "category": "カテゴリ（AI、テクノロジー、エンタメ、ビジネス、ライフスタイル、その他から選択）",
  "buzz_reason": "このツイートがバズった理由を50文字以内で説明",
  "sentiment": "感情（ポジティブ、ネガティブ、ニュートラルから選択）"
}`
        },
        {
          role: 'user',
          content: `以下のツイートを分析してください：

投稿者: ${tweet.author_name}
本文: ${tweet.text}
いいね数: ${tweet.like_count}
リツイート数: ${tweet.retweet_count}
投稿日時: ${tweet.created_at}`
        }
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    })
  })

  if (!response.ok) {
    throw new Error(`Grok API Error: ${response.statusText}`)
  }

  const data = await response.json()
  return JSON.parse(data.choices[0].message.content)
}
```

#### 5-3. リトライロジック実装

詳細は `docs/api-endpoints.md` 参照

#### 5-4. `/api/analyze-tweets` エンドポイント実装

詳細は `docs/api-endpoints.md` 参照

#### 完了条件
- ✅ Grok APIでツイートを分析できる
- ✅ 分析結果がSupabaseに保存される
- ✅ リトライロジックが動作する
- ✅ フロントエンドで分析結果が表示される

---

## Phase 6: デプロイ・運用（Week 4）

### 目標
本番環境にデプロイし、Cronジョブを設定する

### タスクチェックリスト
- [ ] GitHubリポジトリ作成・プッシュ
- [ ] Vercelアカウント作成
- [ ] Vercel連携
- [ ] 環境変数設定（Vercel）
- [ ] 本番デプロイ
- [ ] 動作確認
- [ ] `vercel.json`でCron設定
- [ ] X API Basic Tier移行検討

### タスク

#### 6-1. GitHubリポジトリ作成

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/buzzmiru.git
git push -u origin main
```

#### 6-2. Vercelデプロイ

1. [Vercel](https://vercel.com/)にログイン
2. New Project → Import Git Repository
3. GitHubリポジトリを選択
4. 環境変数を設定（`docs/env-variables.md` 参照）
5. Deploy

#### 6-3. Cron設定

**手順**: `docs/requirement.md` の「Cronジョブ設計」参照

`vercel.json` 作成：
```json
{
  "crons": [
    {
      "path": "/api/fetch-tweets",
      "schedule": "0 9 * * *"
    },
    {
      "path": "/api/analyze-tweets",
      "schedule": "0 10 * * *"
    }
  ]
}
```

#### 完了条件
- ✅ 本番環境でアプリケーションが動作する
- ✅ Cronジョブが設定されている
- ✅ すべてのAPIが正常に動作する

---

## 次のステップ

Phase 1から順番に実装を開始してください。各Phaseの詳細は、関連ドキュメントを参照してください。
