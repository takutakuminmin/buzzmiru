# buzzmiru ドキュメント

buzzmiruプロジェクトの開発ドキュメント一覧です。

---

## 📚 ドキュメント一覧

### 1. [要件定義書](requirement.md)
プロジェクト全体の要件定義、アーキテクチャ、技術スタック、実装計画をまとめた包括的なドキュメント

**内容:**
- プロジェクト概要
- 開発戦略（ハイブリッドアプローチ）
- システムアーキテクチャ
- データベース設計
- API設計
- フロントエンド設計
- 実装の優先順位（Phase 1-7）
- APIキー取得手順
- 推奨スケジュール

---

### 2. [データベースセットアップガイド](database-setup.md)
Supabaseのセットアップからテーブル作成、モックデータ挿入までの手順

**内容:**
- Supabaseアカウント作成手順
- プロジェクト作成
- APIキー取得
- テーブル作成SQL
- モックデータ挿入SQL（10件）
- トラブルシューティング

**いつ使う:** Phase 1の環境構築時

---

### 3. [APIエンドポイント仕様](api-endpoints.md)
すべてのAPIエンドポイントの詳細仕様と実装例

**内容:**
- GET `/api/tweets` - ツイート一覧取得
- POST `/api/fetch-tweets` - X APIからツイート収集
- POST `/api/analyze-tweets` - Grok APIでAI分析
- GET `/api/categories` - カテゴリ一覧取得
- リトライロジック実装
- エラーハンドリング

**いつ使う:** Phase 2（バックエンド基盤）、Phase 4（X API連携）、Phase 5（AI分析）

---

### 4. [環境変数設定ガイド](env-variables.md)
環境変数の設定方法とトラブルシューティング

**内容:**
- `.env.local` ファイル作成
- Supabase環境変数
- X API環境変数
- Grok API環境変数
- Cron認証設定
- Vercel環境変数設定
- セキュリティベストプラクティス
- トラブルシューティング

**いつ使う:** Phase 1（環境構築）、Phase 4（X API連携）、Phase 5（AI分析）、Phase 6（デプロイ）

---

### 5. [実装計画](implementation-plan.md)
Phase別の実装手順と完了条件

**内容:**
- Phase 1: 環境構築（Day 1）
- Phase 2: バックエンド基盤（Day 2-3）
- Phase 3: フロントエンド（Day 4-7）
- Phase 4: X API連携（Week 2）
- Phase 5: AI分析（Week 3）
- Phase 6: デプロイ・運用（Week 4）

各Phaseに具体的なコード例と完了条件を記載

**いつ使う:** 実装開始時、各Phaseの開始時

---

### 6. [コンポーネント仕様](component-specs.md)
Reactコンポーネントの詳細仕様と実装例

**内容:**
- Header コンポーネント
- FilterBar コンポーネント
- TweetCard コンポーネント
- TweetGrid コンポーネント（無限スクロール）
- LoadingSpinner コンポーネント
- レスポンシブデザイン仕様

**いつ使う:** Phase 3（フロントエンド実装）

---

### 7. [モックデータ仕様](mock-data.md)
モックツイートデータの仕様と生成スクリプト

**内容:**
- モックデータ構造
- カテゴリ別サンプルデータ
- モックデータ生成スクリプト（50件）
- SQL生成機能

**いつ使う:** Phase 1（環境構築）、開発時のテストデータ作成

---

## 🚀 クイックスタート

### 初めて開発を始める場合

1. **[要件定義書](requirement.md)** を読んで全体像を把握
2. **[データベースセットアップガイド](database-setup.md)** でSupabaseをセットアップ
3. **[環境変数設定ガイド](env-variables.md)** で環境変数を設定
4. **[実装計画](implementation-plan.md)** のPhase 1から順番に実装

### Phase別の推奨ドキュメント

#### Phase 1: 環境構築
- [実装計画](implementation-plan.md) - Phase 1
- [データベースセットアップガイド](database-setup.md)
- [環境変数設定ガイド](env-variables.md)
- [モックデータ仕様](mock-data.md)

#### Phase 2: バックエンド基盤
- [実装計画](implementation-plan.md) - Phase 2
- [APIエンドポイント仕様](api-endpoints.md)

#### Phase 3: フロントエンド
- [実装計画](implementation-plan.md) - Phase 3
- [コンポーネント仕様](component-specs.md)

#### Phase 4: X API連携
- [実装計画](implementation-plan.md) - Phase 4
- [APIエンドポイント仕様](api-endpoints.md)
- [要件定義書](requirement.md) - X API取得手順

#### Phase 5: AI分析
- [実装計画](implementation-plan.md) - Phase 5
- [APIエンドポイント仕様](api-endpoints.md)
- [要件定義書](requirement.md) - Grok API取得手順

#### Phase 6: デプロイ
- [実装計画](implementation-plan.md) - Phase 6
- [環境変数設定ガイド](env-variables.md) - Vercel設定
- [要件定義書](requirement.md) - Cronジョブ設計

---

## 📋 チェックリスト

### Phase 1完了確認
- [ ] Next.jsプロジェクトが起動する
- [ ] Supabaseにモックデータが保存されている
- [ ] 環境変数が正しく設定されている

### Phase 2完了確認
- [ ] `/api/tweets` がデータを返却する
- [ ] フィルタ・ソートが動作する

### Phase 3完了確認
- [ ] ツイート一覧が表示される
- [ ] 無限スクロールが動作する
- [ ] レスポンシブデザインが動作する

### Phase 4完了確認
- [ ] X APIからツイートを取得できる
- [ ] Supabaseにツイートが保存される

### Phase 5完了確認
- [ ] Grok APIで分析できる
- [ ] 分析結果が表示される

### Phase 6完了確認
- [ ] 本番環境で動作する
- [ ] Cronジョブが設定されている

---

## 🔗 関連リンク

### 公式ドキュメント
- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [X API v2 Documentation](https://developer.twitter.com/en/docs/twitter-api)
- [xAI Grok API Documentation](https://docs.x.ai/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

### APIキー取得
- [Supabase Dashboard](https://app.supabase.com/)
- [X Developer Portal](https://developer.twitter.com/)
- [xAI Console](https://console.x.ai/)
- [Vercel Dashboard](https://vercel.com/dashboard)

---

## 🆘 困ったときは

1. **該当するドキュメントのトラブルシューティングセクションを確認**
2. **[要件定義書](requirement.md)で全体の設計を再確認**
3. **公式ドキュメントを参照**

---

## 📝 ドキュメント更新履歴

- 2025-10-29: 初版作成
  - 全ドキュメント作成完了
  - ハイブリッドアプローチに基づく実装計画
  - Grok APIを第一候補として明記

---

**次のステップ:** [実装計画](implementation-plan.md)のPhase 1から開発を開始してください！
