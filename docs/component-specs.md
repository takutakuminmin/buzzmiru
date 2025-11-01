# コンポーネント仕様

## 概要

buzzmiruアプリケーションで使用するReactコンポーネントの詳細仕様を記載しています。

---

## 1. Header コンポーネント

### 目的
アプリケーションのヘッダー（ロゴ、タイトル）を表示

### Props
なし

### 実装

```typescript
// components/Header.tsx
export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="text-3xl">📊</div>
            <h1 className="text-2xl font-bold text-blue-600">
              buzzmiru
            </h1>
          </div>
          <p className="text-sm text-gray-600 hidden md:block">
            バズツイート分析ツール
          </p>
        </div>
      </div>
    </header>
  )
}
```

---

## 2. FilterBar コンポーネント

### 目的
カテゴリ、感情、ソート順のフィルタUIを提供

### Props

```typescript
interface FilterBarProps {
  filters: Filters
  onFilterChange: (filters: Filters) => void
}

interface Filters {
  category?: string
  sentiment?: string
  sortBy: 'like_count' | 'retweet_count' | 'created_at'
  order: 'asc' | 'desc'
}
```

### 実装

```typescript
// components/FilterBar.tsx
'use client'

import { Filters } from '@/lib/types'

const CATEGORIES = ['AI', 'テクノロジー', 'エンタメ', 'ビジネス', 'ライフスタイル', 'その他']
const SENTIMENTS = ['ポジティブ', 'ネガティブ', 'ニュートラル']

interface FilterBarProps {
  filters: Filters
  onFilterChange: (filters: Filters) => void
}

export default function FilterBar({ filters, onFilterChange }: FilterBarProps) {
  const handleCategoryChange = (category: string) => {
    onFilterChange({
      ...filters,
      category: filters.category === category ? undefined : category
    })
  }

  const handleSentimentChange = (sentiment: string) => {
    onFilterChange({
      ...filters,
      sentiment: filters.sentiment === sentiment ? undefined : sentiment
    })
  }

  const handleSortChange = (sortBy: Filters['sortBy']) => {
    onFilterChange({ ...filters, sortBy })
  }

  const handleReset = () => {
    onFilterChange({
      sortBy: 'like_count',
      order: 'desc'
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      {/* カテゴリフィルタ */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">カテゴリ</h3>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(category => (
            <button
              key={category}
              onClick={() => handleCategoryChange(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                filters.category === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* 感情フィルタ */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">感情</h3>
        <div className="flex flex-wrap gap-2">
          {SENTIMENTS.map(sentiment => (
            <button
              key={sentiment}
              onClick={() => handleSentimentChange(sentiment)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                filters.sentiment === sentiment
                  ? getSentimentActiveClass(sentiment)
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {getSentimentIcon(sentiment)} {sentiment}
            </button>
          ))}
        </div>
      </div>

      {/* ソート */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <label className="text-sm font-semibold text-gray-700">並び順:</label>
          <select
            value={filters.sortBy}
            onChange={(e) => handleSortChange(e.target.value as Filters['sortBy'])}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="like_count">いいね数</option>
            <option value="retweet_count">リツイート数</option>
            <option value="created_at">投稿日時</option>
          </select>
        </div>

        <button
          onClick={handleReset}
          className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 underline"
        >
          リセット
        </button>
      </div>
    </div>
  )
}

function getSentimentIcon(sentiment: string) {
  switch (sentiment) {
    case 'ポジティブ': return '😊'
    case 'ネガティブ': return '😞'
    case 'ニュートラル': return '😐'
    default: return ''
  }
}

function getSentimentActiveClass(sentiment: string) {
  switch (sentiment) {
    case 'ポジティブ': return 'bg-green-600 text-white'
    case 'ネガティブ': return 'bg-red-600 text-white'
    case 'ニュートラル': return 'bg-gray-600 text-white'
    default: return ''
  }
}
```

---

## 3. TweetCard コンポーネント

### 目的
個別のツイート情報を表示するカード

### Props

```typescript
interface TweetCardProps {
  tweet: Tweet
}
```

### 実装

```typescript
// components/TweetCard.tsx
import { Tweet } from '@/lib/types'
import { formatDistanceToNow } from 'date-fns'
import { ja } from 'date-fns/locale'

interface TweetCardProps {
  tweet: Tweet
}

export default function TweetCard({ tweet }: TweetCardProps) {
  const formatNumber = (num: number) => {
    if (num >= 10000) return `${(num / 10000).toFixed(1)}万`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  const getSentimentBadge = (sentiment: string | null) => {
    if (!sentiment) return null

    const classes = {
      'ポジティブ': 'bg-green-100 text-green-800',
      'ネガティブ': 'bg-red-100 text-red-800',
      'ニュートラル': 'bg-gray-100 text-gray-800'
    }

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${classes[sentiment] || ''}`}>
        {sentiment}
      </span>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6">
      {/* ヘッダー */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          {tweet.author_icon && (
            <img
              src={tweet.author_icon}
              alt={tweet.author_name}
              className="w-12 h-12 rounded-full"
            />
          )}
          <div>
            <p className="font-semibold text-gray-900">{tweet.author_name}</p>
            <p className="text-sm text-gray-600">@{tweet.author_username}</p>
          </div>
        </div>
        {tweet.category && (
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
            {tweet.category}
          </span>
        )}
      </div>

      {/* ツイート本文 */}
      <p className="text-gray-800 mb-4 leading-relaxed">
        {tweet.text}
      </p>

      {/* エンゲージメント */}
      <div className="flex items-center space-x-6 text-sm text-gray-600 mb-4 pb-4 border-b border-gray-100">
        <div className="flex items-center space-x-1">
          <span>❤️</span>
          <span className="font-semibold">{formatNumber(tweet.like_count)}</span>
        </div>
        <div className="flex items-center space-x-1">
          <span>🔁</span>
          <span className="font-semibold">{formatNumber(tweet.retweet_count)}</span>
        </div>
        <div className="flex items-center space-x-1">
          <span>💬</span>
          <span className="font-semibold">{formatNumber(tweet.reply_count)}</span>
        </div>
        <div className="flex-1 text-right text-xs">
          {formatDistanceToNow(new Date(tweet.created_at), { addSuffix: true, locale: ja })}
        </div>
      </div>

      {/* AI分析結果 */}
      {tweet.buzz_reason && (
        <div className="bg-blue-50 rounded-lg p-4 mb-3">
          <p className="text-xs font-semibold text-blue-900 mb-1">💡 バズ理由</p>
          <p className="text-sm text-blue-800">{tweet.buzz_reason}</p>
        </div>
      )}

      {/* 感情 */}
      {tweet.sentiment && (
        <div className="flex items-center space-x-2">
          <span className="text-xs text-gray-600">感情:</span>
          {getSentimentBadge(tweet.sentiment)}
        </div>
      )}
    </div>
  )
}
```

---

## 4. TweetGrid コンポーネント

### 目的
ツイートカードのグリッド表示と無限スクロール

### Props

```typescript
interface TweetGridProps {
  initialTweets?: Tweet[]
  filters: Filters
}
```

### 実装

```typescript
// components/TweetGrid.tsx
'use client'

import { useState, useEffect, useRef } from 'react'
import TweetCard from './TweetCard'
import LoadingSpinner from './LoadingSpinner'
import { Tweet, Filters } from '@/lib/types'

interface TweetGridProps {
  initialTweets?: Tweet[]
  filters: Filters
}

export default function TweetGrid({ initialTweets = [], filters }: TweetGridProps) {
  const [tweets, setTweets] = useState<Tweet[]>(initialTweets)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const observerTarget = useRef<HTMLDivElement>(null)

  // フィルタ変更時にリセット
  useEffect(() => {
    setTweets([])
    setOffset(0)
    setHasMore(true)
    loadMoreTweets(0)
  }, [filters])

  // 無限スクロール設定
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          loadMoreTweets(offset)
        }
      },
      { threshold: 1.0 }
    )

    if (observerTarget.current) {
      observer.observe(observerTarget.current)
    }

    return () => observer.disconnect()
  }, [hasMore, isLoading, offset])

  const loadMoreTweets = async (currentOffset: number) => {
    setIsLoading(true)

    const params = new URLSearchParams({
      limit: '50',
      offset: currentOffset.toString(),
      sortBy: filters.sortBy,
      order: filters.order,
      ...(filters.category && { category: filters.category }),
      ...(filters.sentiment && { sentiment: filters.sentiment })
    })

    try {
      const response = await fetch(`/api/tweets?${params}`)
      const data = await response.json()

      if (data.success) {
        setTweets(prev => currentOffset === 0 ? data.data : [...prev, ...data.data])
        setOffset(currentOffset + 50)
        setHasMore(data.hasMore)
      }
    } catch (error) {
      console.error('Failed to load tweets:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (tweets.length === 0 && !isLoading) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-600 text-lg">ツイートが見つかりませんでした</p>
        <p className="text-gray-500 text-sm mt-2">フィルタを変更してみてください</p>
      </div>
    )
  }

  return (
    <div>
      {/* グリッドレイアウト */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tweets.map(tweet => (
          <TweetCard key={tweet.id} tweet={tweet} />
        ))}
      </div>

      {/* 無限スクロール用のトリガー */}
      <div ref={observerTarget} className="h-4" />

      {/* ローディングスピナー */}
      {isLoading && (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      )}

      {/* すべて表示完了 */}
      {!hasMore && tweets.length > 0 && (
        <div className="text-center py-8">
          <p className="text-gray-600">すべてのツイートを表示しました</p>
        </div>
      )}
    </div>
  )
}
```

---

## 5. LoadingSpinner コンポーネント

### 目的
ローディング中の表示

### Props
なし

### 実装

```typescript
// components/LoadingSpinner.tsx
export default function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  )
}
```

---

## レスポンシブデザイン

### ブレイクポイント

- **モバイル**: `< 768px` - 1カラム
- **タブレット**: `768px～1024px` - 2カラム
- **デスクトップ**: `>= 1024px` - 3カラム

### Tailwind CSS設定

```typescript
// グリッド
grid-cols-1        // モバイル: 1カラム
md:grid-cols-2     // タブレット: 2カラム
lg:grid-cols-3     // デスクトップ: 3カラム
```

---

## コンポーネントツリー

```
App
├── Header
├── main
│   ├── FilterBar
│   └── TweetGrid
│       ├── TweetCard × N
│       └── LoadingSpinner
```

---

## 次のステップ

- コンポーネントを実装 → `docs/implementation-plan.md` Phase 3参照
- スタイリングを調整 → Tailwind CSSドキュメント参照
