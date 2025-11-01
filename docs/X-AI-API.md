# 🧠 Next.js + 無料版 X API + Grok API 実装ガイド（Claude Code用）

## 🎯 目的

* **X（旧Twitter）のバズ投稿を取得**
* **Grokに「なぜバズったのか」を分析させる**
* **無料枠でMVP動作確認**

---

## 🧩 全体構成

```
app/
 ├─ api/
 │   ├─ x/route.ts     ← X API呼び出し（トレンド投稿取得）
 │   └─ grok/route.ts  ← Grok API呼び出し（バズ理由分析）
 ├─ page.tsx            ← UI（モック完成済）
.env.local              ← APIキー格納
```

---

## 1️⃣ X API（Twitter API 無料版）

### 概要

| 項目       | 内容                                                 |
| -------- | -------------------------------------------------- |
| 提供元      | X Developer Platform                               |
| 無料プラン    | Free Tier（制限付き）                                    |
| 登録先      | [https://developer.x.com](https://developer.x.com) |
| 取得できるデータ | 公開ポスト、ユーザー情報など                                     |
| 認証方式     | Bearer Token（OAuth 2.0 App-only）                   |

---

### 利用開始手順

1. **X Developer アカウント作成**

   * [https://developer.x.com](https://developer.x.com) → 「Create App」
2. **Bearer Token取得**

   * Developer Portal → Project → App → “Keys and tokens”
   * `.env.local` に保存👇

```bash
# .env.local
X_API_BEARER=xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

### 実装例：`app/api/x/route.ts`

```ts
import { NextResponse } from "next/server";

export async function GET() {
  const endpoint =
    "https://api.x.com/2/tweets/search/recent?query=min_faves:500 lang:ja&max_results=5&tweet.fields=public_metrics,text,author_id";

  const res = await fetch(endpoint, {
    headers: {
      Authorization: `Bearer ${process.env.X_API_BEARER}`,
    },
  });

  const data = await res.json();
  return NextResponse.json(data);
}
```

### ポイント

* `min_faves:500` で「いいね数500以上」の投稿を検索。
* **無料プランはリクエスト数制限あり（100件/月程度）**。
  → MVP段階では十分。
* 必要に応じて検索クエリを変える：
  `min_retweets:100` / `from:ユーザー名` / `#キーワード` など。

---

## 2️⃣ Grok API（xAI 無料試用枠）

### 概要

| 項目        | 内容                                     |
| --------- | -------------------------------------- |
| 提供元       | xAI（Elon Musk）                         |
| サイト       | [https://x.ai](https://x.ai)           |
| APIドキュメント | [https://docs.x.ai](https://docs.x.ai) |
| 認証方式      | Bearer Token                           |
| モデル例      | `grok-4-0709`, `grok-4-fast`           |
| 無料枠       | 試用クレジットあり（$25〜$150相当）                  |

---

### 利用開始手順

1. [https://x.ai](https://x.ai) にアクセス → 「Developers」 → 「Get API Key」
2. `.env.local` に保存👇

```bash
# .env.local
GROK_API_KEY=xxxxxxxxxxxxxxxxxxxxxx
```

---

### 実装例：`app/api/grok/route.ts`

```ts
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { tweet } = await req.json();

  const res = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROK_API_KEY}`,
    },
    body: JSON.stringify({
      model: "grok-4-0709",
      messages: [
        {
          role: "user",
          content: `次のX投稿がバズった理由を日本語で簡潔に分析してください:\n\n${tweet}`,
        },
      ],
      temperature: 0.7,
    }),
  });

  const data = await res.json();
  return NextResponse.json(data);
}
```

---

### ポイント

* OpenAI形式の互換APIなので、`fetch()`の形はほぼ同じ。
* **試用枠でトークン数を節約するコツ：**

  * ツイート本文だけ送る（余計な情報を除く）
  * 1回の呼び出しで短めの出力を指定
* レスポンス取得箇所：

  ```ts
  data.choices?.[0]?.message?.content
  ```

---

## 3️⃣ 統合：フロントから呼び出す流れ

```tsx
"use client";
import { useEffect, useState } from "react";

export default function Home() {
  const [tweets, setTweets] = useState<any[]>([]);
  const [analysis, setAnalysis] = useState<{ [id: string]: string }>({});

  // バズツイート取得
  useEffect(() => {
    fetch("/api/x")
      .then((res) => res.json())
      .then((data) => setTweets(data.data || []));
  }, []);

  // Grokで分析
  const analyze = async (tweet: string, id: string) => {
    const res = await fetch("/api/grok", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tweet }),
    });
    const data = await res.json();
    setAnalysis((prev) => ({
      ...prev,
      [id]: data.choices?.[0]?.message?.content ?? "分析に失敗しました",
    }));
  };

  return (
    <main className="p-6 space-y-4">
      <h1 className="text-xl font-bold">バズってるXポスト分析</h1>
      {tweets.map((t) => (
        <div key={t.id} className="p-4 border rounded">
          <p>{t.text}</p>
          <button
            onClick={() => analyze(t.text, t.id)}
            className="mt-2 bg-blue-500 text-white px-3 py-1 rounded"
          >
            なぜバズった？
          </button>
          {analysis[t.id] && (
            <p className="mt-2 text-gray-700">{analysis[t.id]}</p>
          )}
        </div>
      ))}
    </main>
  );
}
```

---

## ⚙️ 開発時のTips

### ✅ API制限を意識する

| API      | 制限          | 対策                  |
| -------- | ----------- | ------------------- |
| X API    | 約100リクエスト/月 | モックキャッシュ化 or JSON保存 |
| Grok API | 試用トークン上限あり  | テキスト短縮・キャッシュ導入      |

---

### ✅ 開発効率アップのポイント

* `.env.local` は `.gitignore` に追加
* API呼び出しはサーバー側（`app/api/*`）で実行
* Grokの応答を一度取得したら**localStorageやDBにキャッシュ**して再呼び出しを防ぐ
* レスポンスの `choices` 配列を null チェック

---

### ✅ デバッグ方法

* `console.log(await res.text())` でAPIの生レスポンス確認
* レート制限エラー時は 429 が返る（Retry-Afterを確認）
* Grok側のエラーは `"error"` オブジェクトに含まれる

---

## 🧾 参考リソース

* [X API ドキュメント](https://docs.x.com/x-api/getting-started/about-x-api)
* [xAI (Grok) API Docs](https://docs.x.ai)
* [OpenAI互換API参考](https://platform.openai.com/docs/api-reference/chat/create)

---

## 💡 次の拡張アイデア

* 「バズった理由」をGrokに**カテゴリー分類（感情・トピック）**させる
* 投稿を定期取得（cron）＋DB保存
* Grokの回答をグラフ化（感情・構造化分析）

---

これをClaude Codeに渡せば、
➡ `.env.local` からAPIキーを読み込む
➡ `/api/x`と`/api/grok`の接続を確立
➡ 実データで動く MVP が完成

---
