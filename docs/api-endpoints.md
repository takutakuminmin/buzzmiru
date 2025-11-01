# API エンドポイント仕様

## 概要

このドキュメントでは、buzzmiruアプリケーションのすべてのAPIエンドポイントの詳細仕様を記載しています。

---

## 1. ツイート一覧取得

### エンドポイント
```
GET /api/tweets
```

### 目的
フロントエンドでの表示用にツイートデータを取得

### クエリパラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 | 例 |
|---|---|---|---|---|---|
| category | string | ❌ | - | カテゴリフィルタ | `AI`, `テクノロジー`, `エンタメ` |
| sentiment | string | ❌ | - | 感情フィルタ | `ポジティブ`, `ネガティブ`, `ニュートラル` |
| sortBy | string | ❌ | `like_count` | ソート基準 | `like_count`, `created_at`, `retweet_count` |
| order | string | ❌ | `desc` | 並び順 | `asc`, `desc` |
| limit | number | ❌ | `50` | 取得件数 | `1`～`100` |
| offset | number | ❌ | `0` | オフセット | `0`, `50`, `100` |

### リクエスト例

```bash
# いいね数順で50件取得
GET /api/tweets?sortBy=like_count&order=desc&limit=50

# AIカテゴリのポジティブなツイートを取得
GET /api/tweets?category=AI&sentiment=ポジティブ

# 新着順で次の50件を取得（無限スクロール）
GET /api/tweets?sortBy=created_at&order=desc&limit=50&offset=50
```

### レスポンス

**成功時（200 OK）:**
```json
{
  "success": true,
  "data": [
    {
      "id": "1234567890",
      "text": "AI画像生成ツールがすごすぎる！",
      "author_id": "user001",
      "author_name": "山田太郎",
      "author_username": "yamada_taro",
      "author_icon": "https://pbs.twimg.com/profile_images/1234567890/photo.jpg",
      "like_count": 15000,
      "retweet_count": 3200,
      "quote_count": 450,
      "reply_count": 890,
      "created_at": "2025-10-28T10:30:00Z",
      "category": "AI",
      "buzz_reason": "話題のAIツールの実例を投稿し、視覚的インパクトが強い",
      "sentiment": "ポジティブ"
    }
  ],
  "total": 1000,
  "hasMore": true
}
```

**エラー時（500 Internal Server Error）:**
```json
{
  "success": false,
  "error": "データベース接続エラー"
}
```

### 実装例

```typescript
// app/api/tweets/route.ts
import { createClient } from '@/lib/supabase'

export async function GET(request: Request) {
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
    return Response.json({ success: false, error: error.message }, { status: 500 })
  }

  return Response.json({
    success: true,
    data,
    total: count || 0,
    hasMore: count ? offset + limit < count : false
  })
}
```

---

## 2. ツイート収集（X API）

### エンドポイント
```
POST /api/fetch-tweets
```

### 目的
X APIから日本語のバズツイートを取得してSupabaseに保存

### リクエストボディ

```json
{
  "minLikes": 1000,
  "lang": "ja",
  "maxResults": 100
}
```

| フィールド | 型 | 必須 | デフォルト | 説明 |
|---|---|---|---|---|
| minLikes | number | ❌ | `1000` | 最小いいね数 |
| lang | string | ❌ | `ja` | 言語コード |
| maxResults | number | ❌ | `100` | 最大取得件数（10～100） |

### レスポンス

**成功時（200 OK）:**
```json
{
  "success": true,
  "count": 95,
  "message": "95件のツイートを取得しました",
  "tweets": [
    {
      "id": "1234567890",
      "text": "...",
      "author_name": "山田太郎",
      "like_count": 15000
    }
  ]
}
```

**エラー時（401 Unauthorized）:**
```json
{
  "success": false,
  "error": "X API認証エラー: Bearer Tokenが無効です"
}
```

**エラー時（500 Internal Server Error）:**
```json
{
  "success": false,
  "error": "X APIリクエストエラー: Rate limit exceeded"
}
```

### 実装フロー

1. X API v2の`GET /2/tweets/search/recent`を呼び出し
2. クエリ条件: `lang:ja min_faves:1000 -is:retweet`
3. レスポンスをパース
4. Supabaseの`tweets`テーブルに保存（upsert）
5. 保存件数を返却

### X API リクエスト例

```typescript
const params = {
  query: `lang:ja min_faves:${minLikes} -is:retweet`,
  max_results: maxResults,
  'tweet.fields': 'created_at,public_metrics,lang,author_id',
  'user.fields': 'name,username,profile_image_url',
  expansions: 'author_id'
}

const response = await fetch(
  `https://api.twitter.com/2/tweets/search/recent?${new URLSearchParams(params)}`,
  {
    headers: {
      'Authorization': `Bearer ${process.env.X_API_BEARER_TOKEN}`
    }
  }
)
```

### セキュリティ

```typescript
// 認証チェック（オプション）
const authHeader = request.headers.get('authorization')
if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
  return Response.json({ error: 'Unauthorized' }, { status: 401 })
}
```

---

## 3. AI分析実行（Grok API）

### エンドポイント
```
POST /api/analyze-tweets
```

### 目的
Supabaseに保存されたツイートをGrok APIで分析し、結果を保存

### リクエストボディ

```json
{
  "limit": 50,
  "unanalyzedOnly": true
}
```

| フィールド | 型 | 必須 | デフォルト | 説明 |
|---|---|---|---|---|
| limit | number | ❌ | `50` | 分析するツイート数 |
| unanalyzedOnly | boolean | ❌ | `true` | 未分析のみ対象にするか |

### レスポンス

**成功時（200 OK）:**
```json
{
  "success": true,
  "analyzed": 48,
  "failed": 2,
  "message": "48件のツイートを分析しました",
  "results": [
    {
      "id": "1234567890",
      "category": "AI",
      "buzz_reason": "話題のAIツールの実例を投稿し、視覚的インパクトが強い",
      "sentiment": "ポジティブ"
    }
  ]
}
```

**エラー時（500 Internal Server Error）:**
```json
{
  "success": false,
  "error": "Grok API認証エラー: APIキーが無効です"
}
```

### 実装フロー

1. Supabaseから未分析ツイート取得（`analyzed_at IS NULL`）
2. 各ツイートをGrok APIに送信
3. JSON形式で分析結果を取得
4. リトライロジック適用（3回、指数バックオフ）
5. 分析結果を`tweets`テーブルに保存
6. 成功・失敗件数を集計して返却

### Grok API リクエスト例

```typescript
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

const response = await fetch('https://api.x.ai/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${process.env.GROK_API_KEY}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(grokRequest)
})
```

### リトライロジック

```typescript
async function analyzeWithRetry(tweet, maxRetries = 3) {
  let lastError

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await callGrokAPI(tweet)
      return result
    } catch (error) {
      lastError = error

      // リトライしないエラー
      if (error.status === 400 || error.status === 401 || error.status === 404) {
        throw error
      }

      // 最後の試行でなければ待機
      if (attempt < maxRetries) {
        const delay = Math.min(1000 * Math.pow(2, attempt), 10000)
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
  }

  throw lastError
}
```

---

## 4. カテゴリ一覧取得

### エンドポイント
```
GET /api/categories
```

### 目的
フィルタバーで使用するカテゴリ一覧を取得

### レスポンス

```json
{
  "success": true,
  "categories": [
    { "value": "AI", "count": 150 },
    { "value": "テクノロジー", "count": 230 },
    { "value": "エンタメ", "count": 180 },
    { "value": "ビジネス", "count": 95 },
    { "value": "ライフスタイル", "count": 120 },
    { "value": "その他", "count": 45 }
  ]
}
```

### 実装例

```typescript
export async function GET() {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('tweets')
    .select('category')
    .not('category', 'is', null)

  if (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 })
  }

  // カテゴリごとに集計
  const categoryCounts = data.reduce((acc, { category }) => {
    acc[category] = (acc[category] || 0) + 1
    return acc
  }, {})

  const categories = Object.entries(categoryCounts).map(([value, count]) => ({
    value,
    count
  }))

  return Response.json({ success: true, categories })
}
```

---

## エラーハンドリング

### 共通エラーレスポンス形式

```json
{
  "success": false,
  "error": "エラーメッセージ",
  "code": "ERROR_CODE"
}
```

### HTTPステータスコード

| コード | 意味 | 使用例 |
|---|---|---|
| 200 | 成功 | データ取得成功 |
| 400 | リクエスト不正 | パラメータ不正 |
| 401 | 認証エラー | APIキー無効 |
| 404 | 見つからない | リソースが存在しない |
| 429 | Rate Limit超過 | API制限超過 |
| 500 | サーバーエラー | DB接続エラー、予期しないエラー |

---

## 次のステップ

- 実装開始 → `docs/implementation-plan.md` 参照
- コンポーネントからAPIを呼び出す → `docs/component-specs.md` 参照
