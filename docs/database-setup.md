# データベースセットアップガイド

## Supabase プロジェクト作成

### Step 1: アカウント作成

1. [Supabase公式サイト](https://supabase.com/)にアクセス
2. 「Start your project」をクリック
3. GitHubアカウントでサインアップ（推奨）

### Step 2: プロジェクト作成

1. 「New Project」をクリック
2. 以下を入力：
   - **Name**: `buzzmiru`
   - **Database Password**: 強力なパスワードを設定（保存必須）
   - **Region**: `Northeast Asia (Tokyo)` を選択
   - **Pricing Plan**: Free（開発段階は無料で十分）
3. 「Create new project」をクリック
4. プロジェクト作成完了まで約2分待機

### Step 3: APIキー取得

1. 左サイドバー → Settings → API
2. 以下をコピー（後で`.env.local`に使用）:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** → `SUPABASE_SERVICE_ROLE_KEY`（Show to reveal をクリック）

---

## テーブル作成

### Step 1: SQL Editorを開く

1. 左サイドバー → SQL Editor
2. 「New query」をクリック

### Step 2: テーブル作成SQLを実行

以下のSQLをコピー&ペーストして実行：

```sql
-- tweetsテーブル作成
CREATE TABLE tweets (
  id TEXT PRIMARY KEY,
  text TEXT NOT NULL,
  author_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_username TEXT NOT NULL,
  author_icon TEXT,
  like_count INTEGER DEFAULT 0,
  retweet_count INTEGER DEFAULT 0,
  quote_count INTEGER DEFAULT 0,
  reply_count INTEGER DEFAULT 0,
  created_at TIMESTAMP NOT NULL,
  fetched_at TIMESTAMP DEFAULT NOW(),
  lang TEXT DEFAULT 'ja',
  category TEXT,
  buzz_reason TEXT,
  sentiment TEXT,
  analyzed_at TIMESTAMP
);

-- インデックス作成（パフォーマンス向上）
CREATE INDEX idx_like_count ON tweets(like_count DESC);
CREATE INDEX idx_created_at ON tweets(created_at DESC);
CREATE INDEX idx_category ON tweets(category);
CREATE INDEX idx_sentiment ON tweets(sentiment);
CREATE INDEX idx_analyzed_at ON tweets(analyzed_at);
```

### Step 3: 実行確認

1. 「RUN」ボタンをクリック
2. 「Success. No rows returned」と表示されればOK
3. 左サイドバー → Table Editor → `tweets` テーブルが表示されることを確認

---

## モックデータ挿入

開発用のモックデータを挿入します。

### モックデータ挿入SQL

```sql
-- モックデータ（サンプル10件）
INSERT INTO tweets (
  id, text, author_id, author_name, author_username, author_icon,
  like_count, retweet_count, quote_count, reply_count,
  created_at, lang, category, buzz_reason, sentiment, analyzed_at
) VALUES
(
  '1234567890',
  'AI画像生成ツールがすごすぎる！これ本当に無料で使えるの？',
  'user001',
  '山田太郎',
  'yamada_taro',
  'https://pbs.twimg.com/profile_images/1234567890/photo.jpg',
  15000, 3200, 450, 890,
  '2025-10-28 10:30:00',
  'ja',
  'AI',
  '話題のAIツールの実例を投稿し、視覚的インパクトが強い',
  'ポジティブ',
  NOW()
),
(
  '1234567891',
  '新型iPhoneの電池持ちが想像以上にヤバい。1日余裕で持つ',
  'user002',
  '田中花子',
  'tanaka_hanako',
  'https://pbs.twimg.com/profile_images/1234567891/photo.jpg',
  8900, 1200, 230, 560,
  '2025-10-28 14:20:00',
  'ja',
  'テクノロジー',
  '新製品の実用的なレビューで共感を得た',
  'ポジティブ',
  NOW()
),
(
  '1234567892',
  '今日の夕焼けが美しすぎる...東京タワーとのコラボ最高',
  'user003',
  '佐藤美咲',
  'sato_misaki',
  'https://pbs.twimg.com/profile_images/1234567892/photo.jpg',
  12400, 2800, 340, 720,
  '2025-10-27 18:45:00',
  'ja',
  'ライフスタイル',
  '美しい写真と感動的な瞬間の共有',
  'ポジティブ',
  NOW()
),
(
  '1234567893',
  '【速報】大手IT企業が週休3日制導入を発表！働き方改革が進んでる',
  'user004',
  '鈴木一郎',
  'suzuki_ichiro',
  'https://pbs.twimg.com/profile_images/1234567893/photo.jpg',
  22000, 5600, 890, 1200,
  '2025-10-27 09:15:00',
  'ja',
  'ビジネス',
  '社会的に関心の高いニュースをいち早く共有',
  'ポジティブ',
  NOW()
),
(
  '1234567894',
  'Netflix新作アニメがマジで神。全話一気見してしまった',
  'user005',
  '高橋健太',
  'takahashi_kenta',
  'https://pbs.twimg.com/profile_images/1234567894/photo.jpg',
  6700, 1450, 180, 420,
  '2025-10-26 23:30:00',
  'ja',
  'エンタメ',
  '話題の新作コンテンツへの熱量の高いレビュー',
  'ポジティブ',
  NOW()
),
(
  '1234567895',
  '朝のコーヒーが最高に美味しい。今日も頑張ろう！',
  'user006',
  '伊藤さくら',
  'ito_sakura',
  'https://pbs.twimg.com/profile_images/1234567895/photo.jpg',
  3200, 450, 80, 150,
  '2025-10-26 07:20:00',
  'ja',
  'ライフスタイル',
  '日常の小さな幸せを共有し、共感を得た',
  'ポジティブ',
  NOW()
),
(
  '1234567896',
  '新しいプログラミング言語の学習を始めた。難しいけど楽しい',
  'user007',
  '渡辺直樹',
  'watanabe_naoki',
  'https://pbs.twimg.com/profile_images/1234567896/photo.jpg',
  4500, 780, 120, 280,
  '2025-10-25 20:10:00',
  'ja',
  'テクノロジー',
  '学習への意欲と挑戦を共有',
  'ポジティブ',
  NOW()
),
(
  '1234567897',
  '政府の新政策に疑問。本当に国民のためになるのか？',
  'user008',
  '中村雅人',
  'nakamura_masato',
  'https://pbs.twimg.com/profile_images/1234567897/photo.jpg',
  18900, 4200, 670, 1800,
  '2025-10-25 15:40:00',
  'ja',
  'ビジネス',
  '社会問題への批判的な視点が議論を呼んだ',
  'ネガティブ',
  NOW()
),
(
  '1234567898',
  '今年の紅葉は例年より早い気がする。気候変動の影響かな',
  'user009',
  '小林美穂',
  'kobayashi_miho',
  'https://pbs.twimg.com/profile_images/1234567898/photo.jpg',
  7800, 1650, 210, 490,
  '2025-10-24 11:50:00',
  'ja',
  'ライフスタイル',
  '季節の変化への気づきと環境問題への関心',
  'ニュートラル',
  NOW()
),
(
  '1234567899',
  'ChatGPTの新機能がヤバい。もう人間いらないんじゃ...',
  'user010',
  '加藤翔太',
  'kato_shota',
  'https://pbs.twimg.com/profile_images/1234567899/photo.jpg',
  31000, 7800, 1200, 2400,
  '2025-10-24 08:00:00',
  'ja',
  'AI',
  'AIの進化への驚きと不安が多くの反応を生んだ',
  'ニュートラル',
  NOW()
);
```

### 実行手順

1. SQL Editorで新規クエリを作成
2. 上記SQLをコピー&ペースト
3. 「RUN」をクリック
4. Table Editor → `tweets` で10件のデータが表示されることを確認

---

## データ確認

### Table Editorで確認

1. 左サイドバー → Table Editor → `tweets`
2. 10件のモックデータが表示されればOK
3. カラムの値を確認：
   - `like_count` に数値が入っている
   - `category` に「AI」「テクノロジー」等が入っている
   - `analyzed_at` にタイムスタンプが入っている

### SQLで確認

```sql
-- 全データ取得
SELECT * FROM tweets ORDER BY like_count DESC LIMIT 10;

-- カテゴリ別の件数
SELECT category, COUNT(*) as count FROM tweets GROUP BY category;

-- 感情別の件数
SELECT sentiment, COUNT(*) as count FROM tweets GROUP BY sentiment;

-- 未分析ツイート（本番運用時に使用）
SELECT COUNT(*) FROM tweets WHERE analyzed_at IS NULL;
```

---

## 追加のモックデータ挿入（オプション）

50-100件のモックデータが必要な場合は、`docs/mock-data.md` の生成スクリプトを使用してください。

---

## トラブルシューティング

### エラー: relation "tweets" already exists

**原因**: すでにテーブルが存在している

**対処法**:
```sql
-- テーブルを削除して再作成
DROP TABLE IF EXISTS tweets CASCADE;

-- その後、再度CREATE TABLE文を実行
```

### エラー: duplicate key value violates unique constraint

**原因**: 同じIDのデータをすでに挿入している

**対処法**:
```sql
-- 既存データを削除
DELETE FROM tweets WHERE id IN ('1234567890', '1234567891', ...);

-- または全データ削除
TRUNCATE TABLE tweets;

-- その後、再度INSERT文を実行
```

---

## 次のステップ

1. 環境変数を設定 → `docs/env-variables.md` 参照
2. Next.jsプロジェクトを初期化 → `docs/implementation-plan.md` 参照
3. Supabaseクライアントを実装 → Phase 2の実装へ
