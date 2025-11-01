# buzzmiru

バズツイート自動収集・AI分析アプリケーション

X（Twitter）から日本語のバズツイートを自動収集し、Grok AIで「なぜバズったのか」を分析・可視化するWebアプリケーションです。

## 概要

- **自動収集**: X API v2を使用して10000いいね以上の日本語ツイートを収集
- **AI分析**: xAI Grok APIで各ツイートをカテゴリ分類・センチメント分析・バズ理由の解説
- **可視化**: カテゴリ・センチメントでフィルタリング可能な無限スクロールUI

## アーキテクチャ

### システム構成図

```
┌─────────────┐
│   X API v2  │ ← ツイート収集（日本語、10000+ いいね）
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────┐
│      Next.js API Routes             │
│  ┌───────────────────────────────┐  │
│  │ POST /api/fetch-tweets        │  │ ← ツイート収集エンドポイント
│  │ POST /api/analyze-tweets      │  │ ← AI分析エンドポイント
│  │ GET  /api/tweets              │  │ ← ツイート取得エンドポイント
│  └───────────────────────────────┘  │
└────────┬──────────────┬─────────────┘
         │              │
         ▼              ▼
    ┌─────────┐   ┌──────────────┐
    │Supabase │   │ xAI Grok API │
    │(Postgres)│   │ (grok-2-1212)│
    └─────────┘   └──────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│   Next.js Frontend (React)          │
│  ┌───────────────────────────────┐  │
│  │ FilterBar (カテゴリ/センチメント) │  │
│  │ TweetGrid (無限スクロール)      │  │
│  │ TweetCard (ツイート表示)        │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

### データフロー

```
1. 収集フロー
   X API → /api/fetch-tweets → Supabase (tweets テーブル)

2. 分析フロー
   Supabase (未分析ツイート) → /api/analyze-tweets → Grok API
   → 分析結果 (category, sentiment, buzz_reason) → Supabase

3. 表示フロー
   Frontend → /api/tweets?filter=... → Supabase → JSON → UI
```

### 技術スタック

| レイヤー | 技術 |
|---------|------|
| **Frontend** | React 18, Next.js 14 (App Router), TypeScript |
| **Styling** | Tailwind CSS 3 |
| **Backend** | Next.js API Routes |
| **Database** | Supabase (PostgreSQL) |
| **AI Analysis** | xAI Grok API (grok-2-1212) |
| **Data Source** | X API v2 |
| **Deployment** | Vercel (予定) |

## ディレクトリ構造

```
buzzmiru/
├── app/                    # Next.js App Router
│   ├── page.tsx           # ホームページ（ツイート一覧）
│   ├── layout.tsx         # ルートレイアウト
│   ├── globals.css        # グローバルスタイル
│   ├── admin/
│   │   └── page.tsx       # 管理画面（手動トリガー）
│   └── api/               # APIエンドポイント
│       ├── tweets/route.ts         # GET: ツイート取得
│       ├── fetch-tweets/route.ts   # POST: ツイート収集
│       ├── analyze-tweets/route.ts # POST: AI分析
│       └── reset-analysis/route.ts # POST: 分析リセット
│
├── components/            # Reactコンポーネント
│   ├── Header.tsx        # ヘッダー
│   ├── FilterBar.tsx     # フィルタバー
│   ├── TweetCard.tsx     # ツイートカード
│   └── TweetGrid.tsx     # ツイートグリッド（無限スクロール）
│
├── lib/                  # ユーティリティ/クライアント
│   ├── supabase.ts       # Supabaseクライアント
│   ├── xapi.ts           # X APIクライアント
│   ├── grok.ts           # Grok APIクライアント（リトライロジック）
│   └── types.ts          # TypeScript型定義
│
├── docs/                 # 開発ドキュメント
│   ├── README.md         # ドキュメント一覧
│   ├── requirement.md    # 要件定義書
│   ├── database-setup.md # DB セットアップガイド
│   ├── api-endpoints.md  # API 仕様
│   ├── component-specs.md # コンポーネント仕様
│   ├── env-variables.md  # 環境変数ガイド
│   ├── implementation-plan.md # 実装計画
│   └── mock-data.md      # モックデータ仕様
│
└── CLAUDE.md             # Claude Code向けプロジェクト指示書
```

## データベーススキーマ

### `tweets` テーブル

| カラム | 型 | 説明 |
|--------|-----|------|
| `id` | TEXT (PK) | ツイートID |
| `text` | TEXT | ツイート本文 |
| `author_id` | TEXT | 投稿者ID |
| `author_username` | TEXT | 投稿者ユーザー名 |
| `author_name` | TEXT | 投稿者表示名 |
| `like_count` | INTEGER | いいね数 |
| `retweet_count` | INTEGER | リツイート数 |
| `reply_count` | INTEGER | 返信数 |
| `quote_count` | INTEGER | 引用数 |
| `created_at` | TIMESTAMP | ツイート投稿日時 |
| **`category`** | TEXT | AIカテゴリ分類 |
| **`buzz_reason`** | TEXT | バズ理由の解説 |
| **`sentiment`** | TEXT | センチメント（positive/neutral/negative） |
| **`analyzed_at`** | TIMESTAMP | AI分析日時 |
| `fetched_at` | TIMESTAMP | 収集日時 |

**主要インデックス**:
- `idx_like_count` (降順)
- `idx_created_at` (降順)
- `idx_category`
- `idx_sentiment`
- `idx_analyzed_at`

## API エンドポイント

### `GET /api/tweets`
ツイート一覧取得（フィルタ・ソート・ページネーション対応）

**クエリパラメータ**:
- `category`: カテゴリフィルタ
- `sentiment`: センチメントフィルタ
- `sortBy`: ソート基準（`like_count` / `created_at`）
- `order`: 並び順（`desc` / `asc`）
- `limit`: 取得件数（デフォルト: 20）
- `offset`: オフセット

### `POST /api/fetch-tweets`
X APIからツイート収集

**機能**:
- 日本語ツイートのみ
- 10000いいね以上
- 重複排除（upsert）

### `POST /api/analyze-tweets`
未分析ツイートをGrok APIで分析

### `POST /api/reset-analysis`
分析結果をリセット（開発用）

## 主要機能

### 1. 無限スクロール
- Intersection Observer APIを使用
- スクロール最下部で自動読み込み
- `hasMore`フラグでページネーション制御

### 2. フィルタリング
- カテゴリ別フィルタ（トレンド、エンタメ、ビジネスなど）
- センチメント別フィルタ（ポジティブ/ニュートラル/ネガティブ）
- ソート（いいね数/投稿日時）

### 3. レスポンシブデザイン
- デスクトップ: 3カラムグリッド
- タブレット: 2カラムグリッド
- モバイル: 1カラムグリッド

### 4. AI分析（Grok API）
各ツイートを以下の観点で分析:
- **カテゴリ**: トレンド、エンタメ、ビジネス、スポーツ、政治、テクノロジーなど
- **センチメント**: ポジティブ/ニュートラル/ネガティブ
- **バズ理由**: なぜバズったのかの詳細解説

## セットアップ

### 1. 依存関係インストール

```bash
npm install
```

### 2. 環境変数設定

`.env.local` ファイルを作成:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# X API
X_API_BEARER_TOKEN=your_x_api_bearer_token

# Grok API
GROK_API_KEY=your_grok_api_key
GROK_API_URL=https://api.x.ai/v1/chat/completions

# 管理機能用（オプション）
CRON_SECRET=your_secret_key
```

詳細は [docs/env-variables.md](docs/env-variables.md) を参照。

### 3. データベースセットアップ

Supabaseで`tweets`テーブルを作成。詳細は [docs/database-setup.md](docs/database-setup.md) を参照。

### 4. 開発サーバー起動

```bash
npm run dev
```

http://localhost:3000 でアプリケーションが起動します。

## 開発ワークフロー

### ツイート収集

管理画面（http://localhost:3000/admin）から手動トリガーで実行。（リクエスト数に制限があるため）

## 開発ドキュメント

詳細なドキュメントは `docs/` ディレクトリを参照:

- **[ドキュメント一覧](docs/README.md)**: 全ドキュメントのナビゲーション
- **[要件定義書](docs/requirement.md)**: プロジェクト全体の要件・アーキテクチャ
- **[実装計画](docs/implementation-plan.md)**: Phase別の実装手順
- **[API仕様](docs/api-endpoints.md)**: 各エンドポイントの詳細仕様
- **[コンポーネント仕様](docs/component-specs.md)**: React コンポーネントの実装ガイド
- **[データベースセットアップ](docs/database-setup.md)**: Supabase セットアップガイド
- **[環境変数ガイド](docs/env-variables.md)**: 環境変数の設定方法
