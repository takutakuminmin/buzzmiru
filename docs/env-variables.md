# 環境変数設定ガイド

## 概要

buzzmiruアプリケーションで使用するすべての環境変数の設定方法を説明します。

---

## .env.local ファイルの作成

プロジェクトルートに`.env.local`ファイルを作成してください。

```bash
# プロジェクトルートで実行
touch .env.local
```

---

## 環境変数一覧

### Phase 1: 環境構築（必須）

#### Supabase 設定

```bash
# Supabase Project URL
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co

# Supabase Anon Key（公開可能）
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Supabase Service Role Key（秘密情報）
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

**取得方法:**
1. [Supabase Dashboard](https://app.supabase.com/)にログイン
2. プロジェクトを選択
3. Settings → API
4. 以下をコピー：
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role**（Show to revealをクリック） → `SUPABASE_SERVICE_ROLE_KEY`

---

### Phase 4: X API連携

#### X API 設定

```bash
# X API Bearer Token
X_API_BEARER_TOKEN=your-bearer-token-here
```

**取得方法:**
1. [X Developer Portal](https://developer.twitter.com/)にログイン
2. Projects & Apps → 対象のAppを選択
3. Keys and tokens → Bearer Token
4. Regenerate（または表示）してコピー

**注意:**
- Bearer Tokenは一度しか表示されないため、必ず保存してください
- 漏洩した場合は即座に再生成してください

---

### Phase 5: AI分析（Grok API）

#### Grok API 設定（第一候補）

```bash
# Grok API Key
GROK_API_KEY=your-grok-api-key-here

# Grok API URL
GROK_API_URL=https://api.x.ai/v1/chat/completions
```

**取得方法:**
1. [xAI Console](https://console.x.ai/)にアクセス
2. API Keys → Create New Key
3. APIキーをコピー → `GROK_API_KEY`

#### Gemini API 設定（代替案・オプション）

```bash
# Google Gemini API Key（オプション）
GEMINI_API_KEY=your-gemini-api-key-here

# Gemini API URL
GEMINI_API_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent
```

**取得方法:**
1. [Google AI Studio](https://makersuite.google.com/app/apikey)にアクセス
2. Get API Key をクリック
3. APIキーをコピー → `GEMINI_API_KEY`

---

### Phase 6: デプロイ・Cron設定

#### Cron認証設定

```bash
# Cron Secret（ランダムな文字列）
CRON_SECRET=your-random-secret-token-here
```

**生成方法:**

**Option 1: Node.jsで生成**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Option 2: OpenSSLで生成**
```bash
openssl rand -hex 32
```

**Option 3: オンラインツール**
- [RandomKeygen](https://randomkeygen.com/)
- [GRC Passwords](https://www.grc.com/passwords.htm)

---

### App設定

```bash
# アプリケーションURL（開発環境）
NEXT_PUBLIC_APP_URL=http://localhost:3000

# アプリケーションURL（本番環境）
# NEXT_PUBLIC_APP_URL=https://buzzmiru.vercel.app
```

---

## 完全な .env.local テンプレート

```bash
# ================================
# Supabase設定（Phase 1）
# ================================
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# ================================
# X API設定（Phase 4）
# ================================
X_API_BEARER_TOKEN=

# ================================
# AI分析API設定（Phase 5）
# ================================
# Grok API（第一候補）
GROK_API_KEY=
GROK_API_URL=https://api.x.ai/v1/chat/completions

# Gemini API（代替案・オプション）
# GEMINI_API_KEY=
# GEMINI_API_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent

# ================================
# Cron認証（Phase 6）
# ================================
CRON_SECRET=

# ================================
# App設定
# ================================
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Vercel環境変数設定

本番環境では、Vercelのダッシュボードで環境変数を設定します。

### 設定手順

1. [Vercel Dashboard](https://vercel.com/dashboard)にログイン
2. プロジェクトを選択
3. Settings → Environment Variables
4. 以下を追加：

| Name | Value | Environment |
|---|---|---|
| NEXT_PUBLIC_SUPABASE_URL | `https://your-project-id.supabase.co` | Production, Preview, Development |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | `your-anon-key` | Production, Preview, Development |
| SUPABASE_SERVICE_ROLE_KEY | `your-service-role-key` | Production |
| X_API_BEARER_TOKEN | `your-bearer-token` | Production |
| GROK_API_KEY | `your-grok-api-key` | Production |
| GROK_API_URL | `https://api.x.ai/v1/chat/completions` | Production |
| CRON_SECRET | `your-random-secret` | Production |
| NEXT_PUBLIC_APP_URL | `https://buzzmiru.vercel.app` | Production |

### 重要な注意事項

- ✅ `NEXT_PUBLIC_*` で始まる環境変数は、すべての環境（Production, Preview, Development）にチェック
- ✅ シークレットキーは Production のみにチェック
- ✅ 環境変数を追加・変更した後は、必ず再デプロイが必要

---

## 環境変数の検証

### 開発環境での確認

```typescript
// app/api/health/route.ts
export async function GET() {
  const envCheck = {
    supabase: {
      url: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
      anonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      serviceRole: !!process.env.SUPABASE_SERVICE_ROLE_KEY
    },
    xApi: {
      bearerToken: !!process.env.X_API_BEARER_TOKEN
    },
    grok: {
      apiKey: !!process.env.GROK_API_KEY,
      apiUrl: !!process.env.GROK_API_URL
    },
    cron: {
      secret: !!process.env.CRON_SECRET
    }
  }

  return Response.json(envCheck)
}
```

ブラウザで`http://localhost:3000/api/health`にアクセスして、すべて`true`になっていることを確認。

---

## セキュリティベストプラクティス

### ❌ やってはいけないこと

- `.env.local`をGitにコミットする
- 環境変数をフロントエンドコードに直接書く
- `NEXT_PUBLIC_*`以外の変数をクライアントサイドで使用する
- APIキーをコンソールログに出力する

### ✅ やるべきこと

- `.gitignore`に`.env.local`を追加（Next.jsはデフォルトで追加済み）
- シークレットキーは必ずサーバーサイド（API Routes）でのみ使用
- 定期的にAPIキーをローテーション
- Vercelの環境変数は暗号化されて保存される

---

## トラブルシューティング

### エラー: Environment variable not found

**原因**: 環境変数が設定されていない、または`.env.local`が読み込まれていない

**対処法**:
1. `.env.local`がプロジェクトルートに存在するか確認
2. 変数名が正確か確認（スペルミス）
3. 開発サーバーを再起動（`npm run dev`）

### エラー: Supabase client creation failed

**原因**: Supabase関連の環境変数が不正

**対処法**:
```bash
# 環境変数を確認
echo $NEXT_PUBLIC_SUPABASE_URL
echo $NEXT_PUBLIC_SUPABASE_ANON_KEY

# 再度Supabase Dashboardから正しい値をコピー
```

### エラー: X API 401 Unauthorized

**原因**: Bearer Tokenが無効または期限切れ

**対処法**:
1. X Developer Portalで新しいBearer Tokenを生成
2. `.env.local`を更新
3. 開発サーバーを再起動

---

## 次のステップ

1. Supabase設定を完了 → `docs/database-setup.md` 参照
2. 実装開始 → `docs/implementation-plan.md` 参照
3. APIエンドポイントを実装 → `docs/api-endpoints.md` 参照
