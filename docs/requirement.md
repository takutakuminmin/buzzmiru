# buzzmiru：要件定義書

## 📌 プロジェクト概要

### アプリケーション名
**buzzmiru（バズミル）**

### 目的
X（旧Twitter）のバズツイートを自動収集し、AI（Grok API）でバズ理由・カテゴリ・感情を分析して、ユーザーに見やすく表示するWebアプリケーション。

### ターゲットユーザー
- マーケター、SNS担当者
- トレンド分析に興味がある個人
- コンテンツクリエイター

---

## 🏗️ システムアーキテクチャ

### 技術スタック

| 層 | 技術 | バージョン | 用途 |
|---|---|---|---|
| フロントエンド | React + Next.js | 14.x (App Router) | SPA、UI表示 |
| バックエンド | Next.js API Routes | 14.x | API実装 |
| データベース | Supabase | 最新 | データ永続化 |
| AI分析 | xAI Grok API | grok-3-mini (初期) | バズ分析 |
| データ取得 | X API v2 | 最新 | ツイート収集 |
| スタイリング | Tailwind CSS | 3.x | レスポンシブUI |
| デプロイ | Vercel | - | ホスティング |

### アーキテクチャ図

```
┌─────────────┐
│   X API     │ ツイート取得（日本語、いいね数条件）
└──────┬──────┘
       │
       ↓
┌─────────────┐
│  Supabase   │ 生データ保存
│  Database   │
└──────┬──────┘
       │
       ↓
┌─────────────┐
│  Grok API   │ AI分析（バズ理由、カテゴリ、感情）
└──────┬──────┘
       │
       ↓
┌─────────────┐
│  Supabase   │ 分析結果保存
│  Database   │
└──────┬──────┘
       │
       ↓
┌─────────────┐
│  Next.js    │ フロントエンド表示
│  Frontend   │ （カードUI、フィルタ、ランキング）
└─────────────┘
```

---

## 🎯 開発戦略（ハイブリッドアプローチ）

### 基本方針

**モックデータで即座に開発開始 → 段階的にAPI連携**

このアプローチにより、APIキー取得の審査待ち時間を無駄にせず、並行して開発を進められます。

### 実装フロー

```
Phase 1（即座に開始）
├─ Next.jsプロジェクト初期化
├─ Supabaseアカウント取得（5分で完了）
├─ テーブル作成
├─ モックデータ50-100件をSupabaseに挿入
└─ 環境変数設定

Phase 2（並行開発）
├─ フロントエンド実装（Supabaseの実データ使用）
│  ├─ TweetCard, TweetGrid, FilterBar等
│  ├─ 無限スクロール実装
│  └─ レスポンシブデザイン
└─ 裏でX API申請（審査待ち）

Phase 3（X API取得後）
├─ X APIクライアント実装
├─ /api/fetch-tweets エンドポイント
├─ リアルツイート取得（100件からスタート）
└─ 手動トリガー用の管理画面

Phase 4（Grok API取得後）
├─ Grok APIクライアント実装
├─ /api/analyze-tweets エンドポイント
├─ リトライロジック実装（3回、指数バックオフ）
└─ エラーハンドリング

Phase 5（Vercelデプロイ）
├─ Vercelアカウント作成
├─ 環境変数設定
├─ デプロイ
└─ 動作確認

Phase 6（Cron設定・運用開始）
├─ Vercel Cron設定（1日1回 or 1日3回）
├─ X API Basic Tier移行検討（$100/月）
└─ 本番運用開始
```

### このアプローチの利点

- ✅ **即座に開発開始**：Supabaseは5分で取得可能
- ✅ **実データ構造でテスト**：フロントエンドは実際のDBから取得
- ✅ **API審査待ち時間を有効活用**：UI実装を先行
- ✅ **手戻り最小限**：最初から本番と同じデータ構造
- ✅ **段階的なリスク管理**：各フェーズで動作確認

---

## 💾 データベース設計

### Supabase テーブル定義

#### テーブル名: `tweets`

```sql
CREATE TABLE tweets (
  id TEXT PRIMARY KEY,                    -- ツイートID（X APIから取得）
  text TEXT NOT NULL,                     -- ツイート本文（引用表示用）
  author_id TEXT NOT NULL,                -- 投稿者ID
  author_name TEXT NOT NULL,              -- 投稿者表示名
  author_username TEXT NOT NULL,          -- 投稿者ユーザー名（@以降）
  author_icon TEXT,                       -- 投稿者アイコンURL
  like_count INTEGER DEFAULT 0,           -- いいね数
  retweet_count INTEGER DEFAULT 0,        -- リツイート数
  quote_count INTEGER DEFAULT 0,          -- 引用ツイート数
  reply_count INTEGER DEFAULT 0,          -- 返信数
  created_at TIMESTAMP NOT NULL,          -- ツイート投稿日時
  fetched_at TIMESTAMP DEFAULT NOW(),     -- データ取得日時
  lang TEXT DEFAULT 'ja',                 -- 言語コード

  -- AI分析結果
  category TEXT,                          -- カテゴリ（AI、テクノロジー、エンタメ等）
  buzz_reason TEXT,                       -- バズ理由の説明
  sentiment TEXT,                         -- 感情（ポジティブ、ネガティブ、ニュートラル）
  analyzed_at TIMESTAMP                   -- AI分析実行日時
);

-- インデックス作成
CREATE INDEX idx_like_count ON tweets(like_count DESC);
CREATE INDEX idx_created_at ON tweets(created_at DESC);
CREATE INDEX idx_category ON tweets(category);
CREATE INDEX idx_sentiment ON tweets(sentiment);
CREATE INDEX idx_analyzed_at ON tweets(analyzed_at);  -- 未分析ツイート検索用
```

#### カラム詳細

| カラム名 | 型 | NULL許可 | デフォルト | 説明 |
|---|---|---|---|---|
| id | TEXT | NO | - | ツイートの一意識別子 |
| text | TEXT | NO | - | ツイート本文（最大280文字） |
| author_id | TEXT | NO | - | 投稿者のユーザーID |
| author_name | TEXT | NO | - | 投稿者の表示名 |
| author_username | TEXT | NO | - | 投稿者のユーザー名 |
| author_icon | TEXT | YES | NULL | プロフィール画像URL |
| like_count | INTEGER | NO | 0 | いいね数 |
| retweet_count | INTEGER | NO | 0 | リツイート数 |
| quote_count | INTEGER | NO | 0 | 引用数 |
| reply_count | INTEGER | NO | 0 | 返信数 |
| created_at | TIMESTAMP | NO | - | ツイート投稿日時 |
| fetched_at | TIMESTAMP | NO | NOW() | DB保存日時 |
| lang | TEXT | NO | 'ja' | 言語コード |
| category | TEXT | YES | NULL | AI分析カテゴリ |
| buzz_reason | TEXT | YES | NULL | AI分析によるバズ理由 |
| sentiment | TEXT | YES | NULL | AI分析による感情 |
| analyzed_at | TIMESTAMP | YES | NULL | AI分析日時 |

---

## 🔌 API設計

### 1. X API データ取得

#### エンドポイント
`POST /api/fetch-tweets`

#### 目的
X APIから日本語のバズツイートを取得してSupabaseに保存

#### リクエスト
```json
{
  "minLikes": 1000,
  "lang": "ja",
  "maxResults": 100
}
```

#### レスポンス
```json
{
  "success": true,
  "count": 95,
  "message": "95件のツイートを取得しました"
}
```

#### 処理フロー
1. X API v2 の `GET /2/tweets/search/recent` を呼び出し
2. クエリ条件: `lang:ja min_faves:1000 -is:retweet`
3. 取得データをSupabaseの`tweets`テーブルに保存
4. 重複チェック（`id`が既存なら上書き）

#### X API リクエスト例
```javascript
const params = {
  query: 'lang:ja min_faves:1000 -is:retweet',
  max_results: 100,
  'tweet.fields': 'created_at,public_metrics,lang,author_id',
  'user.fields': 'name,username,profile_image_url',
  expansions: 'author_id'
}
```

---

### 2. Grok API による AI分析

#### エンドポイント
`POST /api/analyze-tweets`

#### 目的
Supabaseに保存されたツイートをGrok APIで分析し、結果を保存

#### リクエスト
```json
{
  "limit": 50,
  "unanalyzedOnly": true
}
```

#### レスポンス
```json
{
  "success": true,
  "analyzed": 48,
  "failed": 2,
  "message": "48件のツイートを分析しました"
}
```

#### 処理フロー
1. Supabaseから未分析ツイート（`analyzed_at IS NULL`）を取得
2. 各ツイートをGrok APIに送信
3. 分析結果を`category`, `buzz_reason`, `sentiment`, `analyzed_at`に保存

#### Grok API リクエスト例
```javascript
const grokRequest = {
  model: "grok-3-mini",
  messages: [
    {
      role: "system",
      content: `あなたはSNSのバズツイート分析の専門家です。
以下の形式でJSON形式の分析結果を返してください：
{
  "category": "カテゴリ（AI、テクノロジー、エンタメ、ビジネス、ライフスタイル、その他から選択）",
  "buzz_reason": "このツイートがバズった理由を50文字以内で説明",
  "sentiment": "感情（ポジティブ、ネガティブ、ニュートラルから選択）"
}`
    },
    {
      role: "user",
      content: `以下のツイートを分析してください：

投稿者: ${tweet.author_name}
本文: ${tweet.text}
いいね数: ${tweet.like_count}
リツイート数: ${tweet.retweet_count}
投稿日時: ${tweet.created_at}`
    }
  ],
  temperature: 0.3,
  response_format: { type: "json_object" }
}
```

#### Grok API レスポンス例
```json
{
  "category": "AI",
  "buzz_reason": "話題のAI画像生成ツールの実例を投稿し、視覚的インパクトが強い",
  "sentiment": "ポジティブ"
}
```

#### リトライロジック仕様

**設定:**
```typescript
const RETRY_CONFIG = {
  maxRetries: 3,           // 3回リトライ（初回含めて合計4回試行）
  baseDelay: 1000,         // 1秒
  maxDelay: 10000,         // 最大10秒
  backoffMultiplier: 2     // 指数バックオフ
}
```

**待ち時間:**
- 1回目失敗 → 1秒待機 → 2回目試行
- 2回目失敗 → 2秒待機 → 3回目試行
- 3回目失敗 → 4秒待機 → 4回目試行
- 4回目失敗 → エラーとして記録、`analyzed_at`はNULLのまま

**エラー種別ごとの処理:**
```typescript
// リトライすべきエラー
- 429 (Rate Limit) → リトライ
- 500, 502, 503 (Server Error) → リトライ
- ETIMEDOUT (Timeout) → リトライ

// リトライしないエラー（即スキップ）
- 400 (Bad Request) → スキップ（データ不正）
- 401 (Unauthorized) → 停止（APIキー無効、要確認）
- 404 (Not Found) → スキップ
```

**失敗時の対応:**
- `analyzed_at`はNULLのまま保持
- 次回の`/api/analyze-tweets`実行時に再度分析対象となる
- エラーログを記録（コンソール出力 or ログテーブル）

---

### 2-2. Gemini API による AI分析（代替案 - Grok API推奨）

**注意: このプロジェクトではGrok APIを第一候補として使用します。**
以下はGrok APIが利用できない場合の代替案です。

#### エンドポイント
`POST /api/analyze-tweets`（同じエンドポイント）

#### Gemini API設定

**APIキー取得:**
1. [Google AI Studio](https://makersuite.google.com/app/apikey)にアクセス
2. 「Get API Key」をクリック
3. APIキーをコピー → `GEMINI_API_KEY`

**モデル:**
- `gemini-1.5-flash`（高速・低コスト）
- `gemini-1.5-pro`（高精度）

#### Gemini API リクエスト例

```javascript
const geminiRequest = {
  contents: [
    {
      parts: [
        {
          text: `あなたはSNSのバズツイート分析の専門家です。
以下のツイートを分析し、JSON形式で結果を返してください：

{
  "category": "カテゴリ（AI、テクノロジー、エンタメ、ビジネス、ライフスタイル、その他から選択）",
  "buzz_reason": "このツイートがバズった理由を50文字以内で説明",
  "sentiment": "感情（ポジティブ、ネガティブ、ニュートラルから選択）"
}

【ツイート情報】
投稿者: ${tweet.author_name}
本文: ${tweet.text}
いいね数: ${tweet.like_count}
リツイート数: ${tweet.retweet_count}
投稿日時: ${tweet.created_at}`
        }
      ]
    }
  ],
  generationConfig: {
    temperature: 0.3,
    responseMimeType: "application/json"
  }
}

// API URL
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`
```

#### Gemini API レスポンス例
```json
{
  "candidates": [
    {
      "content": {
        "parts": [
          {
            "text": "{\"category\":\"AI\",\"buzz_reason\":\"話題のAI画像生成ツールの実例を投稿し、視覚的インパクトが強い\",\"sentiment\":\"ポジティブ\"}"
          }
        ]
      }
    }
  ]
}
```

**料金:**
- Gemini 1.5 Flash: 無料枠あり（1日1,500リクエスト）
- 開発段階では無料で利用可能

---

### 3. ツイート一覧取得

#### エンドポイント
`GET /api/tweets`

#### 目的
フロントエンドでの表示用にツイートデータを取得

#### クエリパラメータ
```
?category=AI&sentiment=ポジティブ&sortBy=like_count&order=desc&limit=50&offset=0
```

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|---|---|---|---|---|
| category | string | NO | - | カテゴリフィルタ |
| sentiment | string | NO | - | 感情フィルタ |
| sortBy | string | NO | like_count | ソート基準 |
| order | string | NO | desc | 並び順 |
| limit | number | NO | 50 | 取得件数 |
| offset | number | NO | 0 | オフセット |

#### レスポンス
```json
{
  "success": true,
  "data": [
    {
      "id": "1234567890",
      "text": "これはすごい！",
      "author_name": "山田太郎",
      "author_username": "yamada_taro",
      "author_icon": "https://...",
      "like_count": 1500,
      "retweet_count": 300,
      "created_at": "2025-10-29T10:00:00Z",
      "category": "AI",
      "buzz_reason": "視覚的インパクトが強く、有名アカウントが投稿",
      "sentiment": "ポジティブ"
    }
  ],
  "total": 1000,
  "hasMore": true
}
```

---

## ⏰ Cronジョブ設計

### 開発段階（手動トリガー）

初期開発では、Cronジョブではなく手動実行で進めます。

**実装方法:**
```typescript
// 管理画面（例: /admin ページ）
<button onClick={() => fetch('/api/fetch-tweets', { method: 'POST' })}>
  ツイート収集実行
</button>
<button onClick={() => fetch('/api/analyze-tweets', { method: 'POST' })}>
  AI分析実行
</button>
```

**メリット:**
- デバッグが容易
- API制限を気にせず手動制御
- Cronサービスの設定不要

---

### 本番環境（Vercel Cron Jobs）

Vercelデプロイ後、自動実行を設定します。

#### Vercel Cronの設定

**vercel.json を作成:**
```json
{
  "crons": [
    {
      "path": "/api/fetch-tweets",
      "schedule": "0 9,12,21 * * *"
    },
    {
      "path": "/api/analyze-tweets",
      "schedule": "0 * * * *"
    }
  ]
}
```

**スケジュール説明:**
- `0 9,12,21 * * *` → 毎日9時、12時、21時（JST）に実行
- `0 * * * *` → 毎時0分に実行

#### Vercel プラン別の制限

| プラン | Cron実行頻度 | 月額料金 |
|--------|------------|---------|
| Hobby（無料） | 1日1回まで | $0 |
| Pro | 月20回まで | $20 |
| Enterprise | 無制限 | カスタム |

**推奨設定（開発→本番）:**

1. **開発段階**: 手動実行のみ
2. **Vercel デプロイ直後**: 1日1回（無料プラン）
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
3. **本番運用（Pro Plan）**: 1日3回
4. **X API Basic Tier移行後**: 必要に応じて頻度を増やす

---

### 代替案：外部Cronサービス

Vercelの無料プランで制限がある場合、外部サービスを利用できます。

#### cron-job.org（無料）

1. [cron-job.org](https://cron-job.org/)でアカウント作成
2. Cronjob作成
   - URL: `https://your-app.vercel.app/api/fetch-tweets`
   - Schedule: `0 9,12,21 * * *`
3. リクエスト方法: POST

**メリット:**
- 完全無料
- 無制限の実行頻度
- Webhook通知機能

#### GitHub Actions（無料）

```yaml
# .github/workflows/fetch-tweets.yml
name: Fetch Tweets
on:
  schedule:
    - cron: '0 0,3,12 * * *'  # UTC時間（JSTは+9時間）
  workflow_dispatch:  # 手動実行も可能

jobs:
  fetch:
    runs-on: ubuntu-latest
    steps:
      - name: Call fetch-tweets API
        run: |
          curl -X POST https://your-app.vercel.app/api/fetch-tweets
      - name: Call analyze-tweets API
        run: |
          curl -X POST https://your-app.vercel.app/api/analyze-tweets
```

**メリット:**
- GitHubアカウントがあれば無料
- 月2,000分の無料枠
- ワークフロー履歴が見やすい

---

### セキュリティ対策

Cron実行用のエンドポイントには、認証を追加することを推奨します。

```typescript
// app/api/fetch-tweets/route.ts
export async function POST(request: Request) {
  // 認証トークンチェック
  const authHeader = request.headers.get('authorization');
  const expectedToken = process.env.CRON_SECRET;

  if (authHeader !== `Bearer ${expectedToken}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // ツイート取得処理...
}
```

**.env.local に追加:**
```bash
CRON_SECRET=your-random-secret-token-here
```

**Vercel環境変数に追加:**
Settings → Environment Variables → CRON_SECRET

---

## 🎨 フロントエンド設計

### ページ構成

#### 1. ホームページ (`/`)

**コンポーネント構成:**
```
App
├── Header（ロゴ、検索バー）
├── FilterBar（カテゴリ、感情、ソート選択）
└── TweetGrid
    ├── TweetCard × N
    └── LoadMoreButton
```

**レイアウト:**
- グリッドレイアウト（3カラム、タブレット2カラム、モバイル1カラム）
- 無限スクロール（Intersection Observer API使用）
- スティッキーヘッダー

**無限スクロール実装:**
```typescript
// 無限スクロールの実装例
const [tweets, setTweets] = useState<Tweet[]>([]);
const [offset, setOffset] = useState(0);
const [hasMore, setHasMore] = useState(true);
const [isLoading, setIsLoading] = useState(false);

// Intersection Observer でスクロール検知
const observerTarget = useRef(null);

useEffect(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && hasMore && !isLoading) {
        loadMoreTweets();
      }
    },
    { threshold: 1.0 }
  );

  if (observerTarget.current) {
    observer.observe(observerTarget.current);
  }

  return () => observer.disconnect();
}, [hasMore, isLoading]);

const loadMoreTweets = async () => {
  setIsLoading(true);
  const response = await fetch(`/api/tweets?limit=50&offset=${offset}`);
  const data = await response.json();

  setTweets(prev => [...prev, ...data.data]);
  setOffset(prev => prev + 50);
  setHasMore(data.hasMore);
  setIsLoading(false);
};
```

**ローディング表示:**
```tsx
{/* ツイートカード一覧 */}
{tweets.map(tweet => <TweetCard key={tweet.id} {...tweet} />)}

{/* 無限スクロール用のトリガー */}
<div ref={observerTarget} />

{/* ローディングスピナー */}
{isLoading && <LoadingSpinner />}

{/* すべて表示完了 */}
{!hasMore && <p>すべてのツイートを表示しました</p>}
```

---

### コンポーネント詳細

#### TweetCard コンポーネント

**Props:**
```typescript
interface TweetCardProps {
  id: string;
  text: string;
  authorName: string;
  authorUsername: string;
  authorIcon: string;
  likeCount: number;
  retweetCount: number;
  quoteCount: number;
  createdAt: string;
  category: string;
  buzzReason: string;
  sentiment: string;
}
```

**デザイン仕様:**
```
┌─────────────────────────────────────┐
│ 👤 @username  表示名      [カテゴリ] │
│                                     │
│ ツイート本文（そのまま引用表示）      │
│                                     │
│ ❤️ 1.5K  🔁 300  💬 150            │
│                                     │
│ 💡 バズ理由:                        │
│ 「視覚的インパクトが強く...」        │
│                                     │
│ 😊 感情: ポジティブ                 │
└─────────────────────────────────────┘
```

**スタイリング:**
- カード: `bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition`
- バズ理由: `text-gray-600 text-sm bg-blue-50 p-2 rounded`
- 感情バッジ: 
  - ポジティブ: `bg-green-100 text-green-800`
  - ネガティブ: `bg-red-100 text-red-800`
  - ニュートラル: `bg-gray-100 text-gray-800`

---

#### FilterBar コンポーネント

**Props:**
```typescript
interface FilterBarProps {
  onFilterChange: (filters: Filters) => void;
  categories: string[];
  sentiments: string[];
}

interface Filters {
  category?: string;
  sentiment?: string;
  sortBy: 'like_count' | 'retweet_count' | 'created_at';
  order: 'asc' | 'desc';
}
```

**UI要素:**
- カテゴリドロップダウン
- 感情フィルタボタングループ
- ソート選択（いいね順、新着順、リツイート順）
- リセットボタン

---

### 状態管理

```typescript
// グローバル状態（React Context or Zustand）
interface AppState {
  tweets: Tweet[];
  filters: Filters;
  isLoading: boolean;
  hasMore: boolean;
  error: string | null;
}

// アクション
- fetchTweets()
- applyFilters()
- loadMore()
- resetFilters()
```

---

## 🔑 APIキー取得TODO

### 現状：すべて未取得

開発を進めるには、以下のAPIキー・アカウントが必要です。優先順位順に記載します。

---

### 1. Supabase アカウント作成 ⭐ 最優先

**必要な理由:**
- データベースとして使用（ツイート保存、分析結果保存）
- 無料枠で十分スタート可能

**取得手順:**
1. [Supabase公式サイト](https://supabase.com/)にアクセス
2. 「Start your project」をクリック
3. GitHubアカウントでサインアップ（推奨）
4. 新規プロジェクト作成
   - Project name: `buzzmiru`
   - Database Password: 強力なパスワードを設定
   - Region: `Northeast Asia (Tokyo)` を選択
5. プロジェクト作成後、以下をメモ：
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key**（Settings → API） → `SUPABASE_SERVICE_ROLE_KEY`

**取得後の作業:**
- SQL Editorでテーブル作成（この要件定義書のSQL実行）

**コスト:**
- 無料枠: 500MB、50,000リクエスト/月
- 十分プロトタイプ開発可能

---

### 2. X API (Twitter API) アクセス権 ⭐ 高優先

**必要な理由:**
- ツイートデータの収集
- バズツイートの検索

**取得手順:**
1. [X Developer Portal](https://developer.twitter.com/)にアクセス
2. Twitterアカウントでログイン
3. 「Sign up for Free Account」
4. アカウント情報を入力
   - What's your name?
   - What country are you based in?
   - What's your use case? → 「Exploring the API」を選択
5. 利用目的を英語で説明（例文）:
   ```
   I'm building a web application to analyze trending tweets in Japan.
   The app will collect tweets with high engagement (likes, retweets),
   analyze them using AI, and display insights to users.
   This is for educational and research purposes.
   ```
6. 利用規約に同意
7. メール認証
8. Developer Portal → Projects & Apps → Create App
9. App作成後、以下をメモ：
   - **Bearer Token** → `X_API_BEARER_TOKEN`

**注意点:**
- **Free Tier制限:**
  - 月間1,500ツイート取得まで（2024年時点）
  - Read-only（読み取りのみ）
  - Rate limit: 15リクエスト/15分
- **開発段階の戦略:**
  - 最初は100件からスタート
  - プロトタイプには十分
  - 本番運用時はBasic Tier ($100/月) への移行を推奨
  - 移行タイミング：Vercelデプロイ後

**取得後の作業:**
- Bearer TokenをNext.jsの環境変数に設定

---

### 3. xAI Grok API アクセス権 ⭐ 高優先（第一候補）

**必要な理由:**
- AIによるバズ理由分析
- カテゴリ分類、感情分析
- **このプロジェクトのメインAI分析エンジン**

**取得手順:**
1. [xAI公式サイト](https://x.ai/)にアクセス
2. Grok APIのウェイトリスト登録
   - 2025年10月時点では一般公開済み
3. [xAI Console](https://console.x.ai/)にアクセス
4. アカウント作成（メールアドレス登録）
5. API Keys → Create New Key
6. 以下をメモ：
   - **API Key** → `GROK_API_KEY`
   - **API URL** → `https://api.x.ai/v1/chat/completions`

**推奨モデル:**
- **grok-3-mini**: 高速・低コスト（開発・本番推奨）
- **grok-3**: 高精度（必要に応じて）

**コスト:**
- Grok料金体系は公式サイトで確認
- プロトタイプ時は少量のリクエストで済むので数ドル程度
- 本番運用時も比較的低コスト

**取得後の作業:**
- API KeyをNext.jsの環境変数に設定
- APIリクエスト実装

**代替案（Grok APIが使えない場合のみ）:**
- **Google Gemini API** (無料枠あり)
- **OpenAI GPT-4** (有料だが安定)
- **Anthropic Claude API** (このChatbotと同じ会社)
- **ローカルLLM** (Ollama + Llama 3など、完全無料)

---

### 4. GitHub アカウント（既にある場合はスキップ）

**必要な理由:**
- コード管理
- Vercelデプロイ時に連携

**取得手順:**
1. [GitHub](https://github.com/)でアカウント作成
2. リポジトリ作成: `buzzmiru`
3. ローカルとリモートを連携

---

### 5. Vercel アカウント（デプロイ時）

**必要な理由:**
- Next.jsアプリの本番デプロイ
- 無料でホスティング可能

**取得手順:**
1. [Vercel公式サイト](https://vercel.com/)にアクセス
2. GitHubアカウントでサインアップ
3. GitHubリポジトリと連携
4. 環境変数設定（Supabase、X API、Grok APIのキー）

**コスト:**
- Hobby Plan（無料）で十分

---

## 📅 取得優先順位と開発戦略

### 🟢 今すぐ取得すべき（開発に必須）
1. **Supabase** - データベース必須
2. **GitHub** - コード管理

### 🟡 開発初期は不要（モックデータで代替可能）
3. **X API** - モックツイートデータで代替
4. **Grok API** - モック分析結果で代替（第一候補AI）

### 🔵 デプロイ時に必要
5. **Vercel** - ローカル開発中は不要

---

## 🎯 推奨スケジュール（ハイブリッドアプローチ）

### Day 1: 環境構築
- [ ] Next.jsプロジェクト初期化
- [ ] Supabaseアカウント取得（5分）
- [ ] テーブル作成 + モックデータ挿入（50-100件）
- [ ] 環境変数設定

### Day 2-3: バックエンド基盤
- [ ] Supabaseクライアント実装
- [ ] `/api/tweets` エンドポイント実装
- [ ] フィルタ・ソート・ページネーション機能
- [ ] モックデータで動作確認

### Day 4-7: フロントエンド実装
- [ ] コンポーネント作成（Header, FilterBar, TweetCard, TweetGrid）
- [ ] 無限スクロール実装
- [ ] レスポンシブデザイン

**🎉 ここまででプロトタイプ完成（APIキー不要）**

### Week 2: X API連携
- [ ] X API申請・取得（審査に数日かかる可能性あり）
- [ ] X APIクライアント実装
- [ ] `/api/fetch-tweets` エンドポイント実装
- [ ] 管理画面作成（手動トリガー）
- [ ] リアルツイート100件取得・動作確認

### Week 3: AI分析（Grok API）
- [ ] Grok API取得
- [ ] Grok APIクライアント実装（`lib/grok.ts`）
- [ ] `/api/analyze-tweets` エンドポイント実装
- [ ] リトライロジック実装（3回、指数バックオフ）
- [ ] AI分析実行・動作確認

### Week 4: デプロイ・運用
- [ ] GitHubリポジトリ作成・プッシュ
- [ ] Vercelアカウント作成・連携
- [ ] 環境変数設定（本番）
- [ ] デプロイ・動作確認
- [ ] Cron設定（1日1回）
- [ ] X API Basic Tier移行検討（$100/月）

---

## 🔐 環境変数設定

### `.env.local`

```bash
# Supabase（最優先）
NEXT_PUBLIC_SUPABASE_URL=_______________  # 未取得
NEXT_PUBLIC_SUPABASE_ANON_KEY=_______________  # 未取得
SUPABASE_SERVICE_ROLE_KEY=_______________  # 未取得

# X API（Phase 4で取得）
X_API_BEARER_TOKEN=_______________  # 未取得

# AI分析API（Phase 5で取得）
# xAI Grok API（第一候補・推奨）
GROK_API_KEY=_______________  # 未取得
GROK_API_URL=https://api.x.ai/v1/chat/completions

# Google Gemini API（代替案 - Grok APIが使えない場合のみ）
GEMINI_API_KEY=_______________  # 未取得（オプション）
GEMINI_API_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent

# Cron認証（Phase 6で設定）
CRON_SECRET=_______________  # ランダムな文字列を生成

# App Config
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 📦 プロジェクト構造

```
buzzmiru/
├── app/
│   ├── layout.tsx                    # ルートレイアウト
│   ├── page.tsx                      # ホームページ
│   ├── api/
│   │   ├── fetch-tweets/
│   │   │   └── route.ts             # X API取得
│   │   ├── analyze-tweets/
│   │   │   └── route.ts             # Grok AI分析
│   │   └── tweets/
│   │       └── route.ts             # ツイート取得API
│   └── globals.css                   # グローバルスタイル
├── components/
│   ├── TweetCard.tsx                 # ツイートカード
│   ├── TweetGrid.tsx                 # グリッドレイアウト
│   ├── FilterBar.tsx                 # フィルタバー
│   ├── Header.tsx                    # ヘッダー
│   └── LoadingSpinner.tsx            # ローディング
├── lib/
│   ├── supabase.ts                   # Supabaseクライアント
│   ├── xapi.ts                       # X API クライアント
│   ├── grok.ts                       # Grok API クライアント
│   └── types.ts                      # TypeScript型定義
├── utils/
│   ├── formatters.ts                 # 日付・数値フォーマット
│   └── validators.ts                 # バリデーション
├── .env.local                        # 環境変数
├── next.config.js                    # Next.js設定
├── tailwind.config.js                # Tailwind設定
├── tsconfig.json                     # TypeScript設定
└── package.json                      # 依存関係
```

---

## 🔄 データフロー詳細

### 1. ツイート収集フロー

```
[Cron Job / Manual Trigger]
          ↓
    POST /api/fetch-tweets
          ↓
    X API リクエスト
    (lang:ja min_faves:1000)
          ↓
    レスポンス取得
          ↓
    Supabase tweets テーブルに保存
    (analyzed_at = NULL)
          ↓
    成功レスポンス返却
```

### 2. AI分析フロー

```
[Cron Job / Manual Trigger]
          ↓
    POST /api/analyze-tweets
          ↓
    Supabase から未分析ツイート取得
    (WHERE analyzed_at IS NULL)
          ↓
    各ツイートを Grok API に送信
          ↓
    分析結果（category, buzz_reason, sentiment）
          ↓
    Supabase tweets テーブルを更新
    (analyzed_at = NOW())
          ↓
    成功レスポンス返却
```

### 3. フロントエンド表示フロー

```
[ユーザーがページアクセス]
          ↓
    GET /api/tweets?limit=50
          ↓
    Supabase から分析済みツイート取得
    (WHERE analyzed_at IS NOT NULL)
          ↓
    フィルタ・ソート適用
          ↓
    JSON レスポンス返却
          ↓
    React でカード表示
          ↓
    [ユーザーがフィルタ変更]
          ↓
    再度 GET /api/tweets（新条件）
```

---

## ⚙️ 実装の優先順位（ハイブリッドアプローチ）

### Phase 1: 環境構築（Day 1）
- [ ] Next.jsプロジェクト初期化
- [ ] Tailwind CSS セットアップ
- [ ] TypeScript 設定
- [ ] Supabaseアカウント取得（5分）
- [ ] Supabaseプロジェクト作成
- [ ] テーブル作成（tweets + INDEX）
- [ ] 環境変数設定（.env.local）
- [ ] モックデータ50-100件をSupabaseに挿入

**完了条件:** Supabaseにモックデータが保存され、アクセス可能

---

### Phase 2: バックエンド基盤（Day 2-3）
- [ ] Supabaseクライアント実装（`lib/supabase.ts`）
- [ ] TypeScript型定義（`lib/types.ts`）
- [ ] `/api/tweets` GETエンドポイント実装
  - [ ] フィルタ機能（category, sentiment）
  - [ ] ソート機能（like_count, created_at, retweet_count）
  - [ ] ページネーション（offset, limit）
- [ ] エラーハンドリング実装
- [ ] モックデータでの動作確認

**完了条件:** `/api/tweets` がフィルタ・ソート付きでデータ取得できる

---

### Phase 3: フロントエンド（Day 4-7）
- [ ] Header コンポーネント
- [ ] FilterBar コンポーネント
  - [ ] カテゴリドロップダウン
  - [ ] 感情フィルタボタン
  - [ ] ソート選択
- [ ] TweetCard コンポーネント
  - [ ] ツイート表示
  - [ ] バズ理由表示
  - [ ] 感情バッジ
- [ ] TweetGrid コンポーネント
  - [ ] グリッドレイアウト
  - [ ] 無限スクロール（Intersection Observer）
  - [ ] ローディングスピナー
- [ ] ホームページ統合（`app/page.tsx`）
- [ ] レスポンシブデザイン
  - [ ] デスクトップ（3カラム）
  - [ ] タブレット（2カラム）
  - [ ] モバイル（1カラム）

**完了条件:** モックデータでUIが完全に動作する

**🎉 ここまででプロトタイプ完成（APIキー不要）**

---

### Phase 4: X API連携（Week 2）
- [ ] X API申請・取得（審査待ち）
- [ ] X APIクライアント実装（`lib/xapi.ts`）
- [ ] `/api/fetch-tweets` POSTエンドポイント実装
  - [ ] X API v2 リクエスト
  - [ ] レスポンスパース
  - [ ] Supabaseへの保存
  - [ ] 重複チェック
- [ ] 管理画面作成（`app/admin/page.tsx`）
  - [ ] 手動トリガーボタン
  - [ ] 実行ログ表示
- [ ] リアルツイート100件取得
- [ ] 動作確認

**完了条件:** X APIから実際のツイートを取得してDBに保存できる

---

### Phase 5: AI分析（Week 3）- Grok API
- [ ] Grok API取得
- [ ] Grok APIクライアント実装（`lib/grok.ts`）
- [ ] `/api/analyze-tweets` POSTエンドポイント実装
  - [ ] 未分析ツイート取得（analyzed_at IS NULL）
  - [ ] Grok APIリクエスト（grok-3-mini使用）
  - [ ] JSON形式で分析結果取得
  - [ ] リトライロジック実装（3回、指数バックオフ）
  - [ ] エラーハンドリング
  - [ ] 分析結果をSupabaseに保存
- [ ] 管理画面にAI分析ボタン追加
- [ ] 動作確認

**完了条件:** Grok APIによるAI分析が動作し、フロントエンドで分析結果が表示される

---

### Phase 6: デプロイ・運用（Week 4）
- [ ] Vercelアカウント作成
- [ ] GitHubリポジトリ作成・プッシュ
- [ ] Vercel連携
- [ ] 環境変数設定（Vercel）
  - [ ] NEXT_PUBLIC_SUPABASE_URL
  - [ ] NEXT_PUBLIC_SUPABASE_ANON_KEY
  - [ ] SUPABASE_SERVICE_ROLE_KEY
  - [ ] X_API_BEARER_TOKEN
  - [ ] GROK_API_KEY
  - [ ] CRON_SECRET
- [ ] 本番デプロイ
- [ ] 動作確認
- [ ] vercel.json でCron設定（1日1回）
- [ ] X API Basic Tier移行検討（$100/月）
- [ ] 本番運用開始

**完了条件:** 本番環境で自動収集・分析が動作する

---

### Phase 7: 最適化（オプション）
- [ ] パフォーマンス最適化
  - [ ] 画像最適化（Next.js Image）
  - [ ] キャッシング戦略
  - [ ] バンドルサイズ削減
- [ ] SEO対策
  - [ ] メタタグ設定
  - [ ] OGP画像
- [ ] アナリティクス追加（Google Analytics等）
- [ ] エラー監視（Sentry等）

**完了条件:** 本番環境で快適に動作し、監視体制が整う

---

## 🧪 テストケース

### API テスト

#### `/api/fetch-tweets`
- ✅ 正常系: ツイートが正しく取得・保存される
- ✅ 異常系: X API エラー時の処理
- ✅ 異常系: 環境変数未設定時のエラー
- ✅ 重複チェック: 既存ツイートの上書き

#### `/api/analyze-tweets`
- ✅ 正常系: AI分析が正しく実行される
- ✅ 異常系: Grok API エラー時の処理
- ✅ 未分析ツイートのみ処理される

#### `/api/tweets`
- ✅ 正常系: フィルタ・ソートが正しく動作
- ✅ ページネーションが正しく動作
- ✅ 空の結果セットの処理

---

## 🚀 デプロイ手順

### Vercel デプロイ

1. GitHub リポジトリにプッシュ
2. Vercel と連携
3. 環境変数を設定
   - Supabase URL, Key
   - X API Token
   - Grok API Key
4. デプロイ実行

### 環境変数チェックリスト
- [ ] `NEXT_PUBLIC_SUPABASE_URL`
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] `SUPABASE_SERVICE_ROLE_KEY`
- [ ] `X_API_BEARER_TOKEN`
- [ ] `GROK_API_KEY`
- [ ] `GROK_API_URL`
- [ ] `CRON_SECRET`

---

## 📋 実装時の注意事項

### セキュリティ
- ✅ APIキーは環境変数で管理、絶対にコミットしない
- ✅ Supabase Row Level Security (RLS) は現時点では不要（読み取り専用）
- ✅ CORS設定を適切に行う

### パフォーマンス
- ✅ ツイート取得はバッチ処理（一度に100件まで）
- ✅ AI分析は非同期処理、エラー時はリトライ
- ✅ フロントエンドは仮想スクロール or ページネーション
- ✅ 画像はNext.js Image コンポーネントで最適化

### コスト管理
- ✅ X API: Free Tier は月間500件まで
- ✅ Grok API: トークン消費量に注意
- ✅ Supabase: Free Tier は500MB、50,000リクエスト/月

### エラーハンドリング
- ✅ すべてのAPIコールにtry-catchを実装
- ✅ ユーザーフレンドリーなエラーメッセージ
- ✅ ログ出力（console.error）

---

## 🔮 将来の拡張機能（スコープ外）

- ユーザー認証（お気に入り機能）
- リアルタイム更新（WebSocket）
- グラフ・統計表示
- モバイルアプリ化（React Native）
- 多言語対応（英語、韓国語など）
- カスタムアラート機能

---

## 📚 参考資料

### API ドキュメント
- [X API v2 Documentation](https://developer.twitter.com/en/docs/twitter-api)
- [xAI Grok API Documentation](https://docs.x.ai/)
- [Supabase Documentation](https://supabase.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)

### ライブラリ
```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "@supabase/supabase-js": "^2.38.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/react": "^18.0.0",
    "@types/node": "^20.0.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0"
  }
}
```

---

## ✅ 完了チェックリスト

### 実装前準備
- [ ] X API アクセス権取得
- [ ] xAI Grok API アクセス権取得
- [ ] Supabase プロジェクト作成
- [ ] Vercel アカウント準備
- [ ] GitHub リポジトリ作成

### 実装完了確認
- [ ] Phase 1-5 の全項目完了
- [ ] ローカルで動作確認
- [ ] Vercelにデプロイ完了
- [ ] 本番環境で動作確認

---

## 📞 サポート

実装中に不明点があれば、以下を確認してください：
1. この要件定義書
2. 各APIの公式ドキュメント
3. Next.js / React の公式ドキュメント

---

**作成日:** 2025年10月29日  
**バージョン:** 1.0  
**作成者:** Claude (Anthropic)