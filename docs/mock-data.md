# モックデータ仕様

## 概要

開発時に使用するモックツイートデータの仕様と生成スクリプトを記載しています。

---

## モックデータ構造

### 基本的なツイートデータ

```typescript
interface MockTweet {
  id: string                    // ツイートID
  text: string                  // ツイート本文
  author_id: string             // 投稿者ID
  author_name: string           // 投稿者表示名
  author_username: string       // 投稿者ユーザー名
  author_icon: string | null    // プロフィール画像URL
  like_count: number            // いいね数（1000以上）
  retweet_count: number         // リツイート数
  quote_count: number           // 引用数
  reply_count: number           // 返信数
  created_at: string            // 投稿日時（ISO 8601形式）
  lang: string                  // 言語コード（'ja'）
  category: string              // カテゴリ
  buzz_reason: string           // バズ理由
  sentiment: string             // 感情
  analyzed_at: string           // 分析日時（NOW()）
}
```

---

## カテゴリ別のサンプルデータ

### AI カテゴリ

```javascript
{
  category: "AI",
  texts: [
    "ChatGPTの新機能がヤバい。もう人間いらないんじゃ...",
    "AI画像生成ツールがすごすぎる！これ本当に無料で使えるの？",
    "新しいAIモデルが発表された。GPT-4を超えるパフォーマンス",
    "AIで自動生成した動画のクオリティが半端ない"
  ],
  buzz_reasons: [
    "AIの進化への驚きと不安が多くの反応を生んだ",
    "話題のAIツールの実例を投稿し、視覚的インパクトが強い",
    "最新技術の速報性と具体的な性能比較が注目された",
    "クリエイティブな成果物を共有し、技術の可能性を示した"
  ],
  sentiments: ["ニュートラル", "ポジティブ", "ポジティブ", "ポジティブ"]
}
```

### テクノロジー カテゴリ

```javascript
{
  category: "テクノロジー",
  texts: [
    "新型iPhoneの電池持ちが想像以上にヤバい。1日余裕で持つ",
    "量子コンピューターの実用化が近づいている。時代が変わる",
    "5Gの次世代規格が発表。通信速度が100倍に",
    "新しいプログラミング言語の学習を始めた。難しいけど楽しい"
  ],
  buzz_reasons: [
    "新製品の実用的なレビューで共感を得た",
    "次世代技術への期待感と具体的な影響が議論を呼んだ",
    "驚異的な性能向上の数値が注目を集めた",
    "学習への意欲と挑戦を共有"
  ],
  sentiments: ["ポジティブ", "ポジティブ", "ポジティブ", "ポジティブ"]
}
```

### エンタメ カテゴリ

```javascript
{
  category: "エンタメ",
  texts: [
    "Netflix新作アニメがマジで神。全話一気見してしまった",
    "この映画、今年No.1確定。涙が止まらない",
    "新曲リリース！この歌詞が刺さりすぎる",
    "推しの新CM見た？可愛すぎて何回もリピートしてる"
  ],
  buzz_reasons: [
    "話題の新作コンテンツへの熱量の高いレビュー",
    "感動的な体験の共有と強い推薦",
    "共感を呼ぶ歌詞と音楽性への評価",
    "ファンの熱狂的な反応と共感の連鎖"
  ],
  sentiments: ["ポジティブ", "ポジティブ", "ポジティブ", "ポジティブ"]
}
```

### ビジネス カテゴリ

```javascript
{
  category: "ビジネス",
  texts: [
    "【速報】大手IT企業が週休3日制導入を発表！働き方改革が進んでる",
    "政府の新政策に疑問。本当に国民のためになるのか？",
    "スタートアップが大型資金調達。日本のベンチャー熱い",
    "リモートワーク継続を決定。通勤時間が無くなって最高"
  ],
  buzz_reasons: [
    "社会的に関心の高いニュースをいち早く共有",
    "社会問題への批判的な視点が議論を呼んだ",
    "ビジネスの成功事例と業界トレンドへの注目",
    "働き方の変化への共感と喜びの共有"
  ],
  sentiments: ["ポジティブ", "ネガティブ", "ポジティブ", "ポジティブ"]
}
```

### ライフスタイル カテゴリ

```javascript
{
  category: "ライフスタイル",
  texts: [
    "今日の夕焼けが美しすぎる...東京タワーとのコラボ最高",
    "朝のコーヒーが最高に美味しい。今日も頑張ろう！",
    "今年の紅葉は例年より早い気がする。気候変動の影響かな",
    "新しいカフェ見つけた！雰囲気も味も最高だった"
  ],
  buzz_reasons: [
    "美しい写真と感動的な瞬間の共有",
    "日常の小さな幸せを共有し、共感を得た",
    "季節の変化への気づきと環境問題への関心",
    "新しい発見の共有とポジティブな体験"
  ],
  sentiments: ["ポジティブ", "ポジティブ", "ニュートラル", "ポジティブ"]
}
```

---

## モックデータ生成スクリプト（Node.js）

### 50件のモックデータを生成

```javascript
// scripts/generate-mock-data.js
const categories = {
  AI: {
    texts: [
      "ChatGPTの新機能がヤバい。もう人間いらないんじゃ...",
      "AI画像生成ツールがすごすぎる！これ本当に無料で使えるの？",
      "新しいAIモデルが発表された。GPT-4を超えるパフォーマンス",
      "AIで自動生成した動画のクオリティが半端ない",
      "音声AIがついにここまで来た。声だけで本人と区別がつかない"
    ],
    buzz_reasons: [
      "AIの進化への驚きと不安が多くの反応を生んだ",
      "話題のAIツールの実例を投稿し、視覚的インパクトが強い",
      "最新技術の速報性と具体的な性能比較が注目された",
      "クリエイティブな成果物を共有し、技術の可能性を示した",
      "技術の進化が倫理的な問題提起につながった"
    ],
    sentiments: ["ニュートラル", "ポジティブ", "ポジティブ", "ポジティブ", "ニュートラル"]
  },
  テクノロジー: {
    texts: [
      "新型iPhoneの電池持ちが想像以上にヤバい。1日余裕で持つ",
      "量子コンピューターの実用化が近づいている。時代が変わる",
      "5Gの次世代規格が発表。通信速度が100倍に",
      "新しいプログラミング言語の学習を始めた。難しいけど楽しい",
      "半導体不足がようやく解消。PC価格が下がりそう"
    ],
    buzz_reasons: [
      "新製品の実用的なレビューで共感を得た",
      "次世代技術への期待感と具体的な影響が議論を呼んだ",
      "驚異的な性能向上の数値が注目を集めた",
      "学習への意欲と挑戦を共有",
      "経済的な影響への関心と消費者目線の分析"
    ],
    sentiments: ["ポジティブ", "ポジティブ", "ポジティブ", "ポジティブ", "ポジティブ"]
  },
  エンタメ: {
    texts: [
      "Netflix新作アニメがマジで神。全話一気見してしまった",
      "この映画、今年No.1確定。涙が止まらない",
      "新曲リリース！この歌詞が刺さりすぎる",
      "推しの新CM見た？可愛すぎて何回もリピートしてる",
      "ライブ最高だった！生で聴く音楽は別格"
    ],
    buzz_reasons: [
      "話題の新作コンテンツへの熱量の高いレビュー",
      "感動的な体験の共有と強い推薦",
      "共感を呼ぶ歌詞と音楽性への評価",
      "ファンの熱狂的な反応と共感の連鎖",
      "ライブ体験の臨場感と感動の共有"
    ],
    sentiments: ["ポジティブ", "ポジティブ", "ポジティブ", "ポジティブ", "ポジティブ"]
  },
  ビジネス: {
    texts: [
      "【速報】大手IT企業が週休3日制導入を発表！働き方改革が進んでる",
      "政府の新政策に疑問。本当に国民のためになるのか？",
      "スタートアップが大型資金調達。日本のベンチャー熱い",
      "リモートワーク継続を決定。通勤時間が無くなって最高",
      "副業解禁の企業が増加中。複業時代の到来"
    ],
    buzz_reasons: [
      "社会的に関心の高いニュースをいち早く共有",
      "社会問題への批判的な視点が議論を呼んだ",
      "ビジネスの成功事例と業界トレンドへの注目",
      "働き方の変化への共感と喜びの共有",
      "新しい働き方への期待と可能性の提示"
    ],
    sentiments: ["ポジティブ", "ネガティブ", "ポジティブ", "ポジティブ", "ポジティブ"]
  },
  ライフスタイル: {
    texts: [
      "今日の夕焼けが美しすぎる...東京タワーとのコラボ最高",
      "朝のコーヒーが最高に美味しい。今日も頑張ろう！",
      "今年の紅葉は例年より早い気がする。気候変動の影響かな",
      "新しいカフェ見つけた！雰囲気も味も最高だった",
      "断捨離したら部屋がスッキリ。心も軽くなった"
    ],
    buzz_reasons: [
      "美しい写真と感動的な瞬間の共有",
      "日常の小さな幸せを共有し、共感を得た",
      "季節の変化への気づきと環境問題への関心",
      "新しい発見の共有とポジティブな体験",
      "ライフスタイル改善への共感と実践的なアドバイス"
    ],
    sentiments: ["ポジティブ", "ポジティブ", "ニュートラル", "ポジティブ", "ポジティブ"]
  }
}

const names = [
  "山田太郎", "田中花子", "佐藤美咲", "鈴木一郎", "高橋健太",
  "伊藤さくら", "渡辺直樹", "中村雅人", "小林美穂", "加藤翔太"
]

function generateMockTweets(count = 50) {
  const tweets = []
  const categoryKeys = Object.keys(categories)

  for (let i = 0; i < count; i++) {
    const categoryKey = categoryKeys[i % categoryKeys.length]
    const categoryData = categories[categoryKey]
    const textIndex = i % categoryData.texts.length

    const tweet = {
      id: (1234567890 + i).toString(),
      text: categoryData.texts[textIndex],
      author_id: `user${String(i % 10).padStart(3, '0')}`,
      author_name: names[i % names.length],
      author_username: names[i % names.length].toLowerCase().replace(' ', '_'),
      author_icon: `https://pbs.twimg.com/profile_images/${1234567890 + i}/photo.jpg`,
      like_count: Math.floor(Math.random() * 30000) + 1000,
      retweet_count: Math.floor(Math.random() * 5000) + 100,
      quote_count: Math.floor(Math.random() * 1000) + 50,
      reply_count: Math.floor(Math.random() * 2000) + 100,
      created_at: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      lang: 'ja',
      category: categoryKey,
      buzz_reason: categoryData.buzz_reasons[textIndex],
      sentiment: categoryData.sentiments[textIndex],
      analyzed_at: new Date().toISOString()
    }

    tweets.push(tweet)
  }

  return tweets
}

// SQL INSERT文を生成
function generateSQL(tweets) {
  let sql = "INSERT INTO tweets (\n"
  sql += "  id, text, author_id, author_name, author_username, author_icon,\n"
  sql += "  like_count, retweet_count, quote_count, reply_count,\n"
  sql += "  created_at, lang, category, buzz_reason, sentiment, analyzed_at\n"
  sql += ") VALUES\n"

  const values = tweets.map((tweet, index) => {
    const vals = [
      `'${tweet.id}'`,
      `'${tweet.text.replace(/'/g, "''")}'`,
      `'${tweet.author_id}'`,
      `'${tweet.author_name}'`,
      `'${tweet.author_username}'`,
      `'${tweet.author_icon}'`,
      tweet.like_count,
      tweet.retweet_count,
      tweet.quote_count,
      tweet.reply_count,
      `'${tweet.created_at}'`,
      `'${tweet.lang}'`,
      `'${tweet.category}'`,
      `'${tweet.buzz_reason.replace(/'/g, "''")}'`,
      `'${tweet.sentiment}'`,
      'NOW()'
    ]
    return `(${vals.join(', ')})`
  })

  sql += values.join(',\n')
  sql += ";"

  return sql
}

// 実行
const mockTweets = generateMockTweets(50)
const sql = generateSQL(mockTweets)

console.log(sql)
console.log(`\n--- Generated ${mockTweets.length} mock tweets ---`)
```

### 実行方法

```bash
# スクリプトを保存
mkdir -p scripts
# 上記のコードを scripts/generate-mock-data.js に保存

# 実行してSQL生成
node scripts/generate-mock-data.js > scripts/mock-data.sql

# Supabase SQL Editorで実行
# または直接コピー&ペースト
```

---

## 次のステップ

1. モックデータをSupabaseに挿入 → `docs/database-setup.md` 参照
2. フロントエンドで表示確認 → `docs/component-specs.md` 参照
