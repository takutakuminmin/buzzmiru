'use client'

import { Tweet } from '@/lib/types'
import TweetCard from './TweetCard'
import { useEffect, useRef } from 'react'
import { HiOutlineSearch } from 'react-icons/hi'

interface TweetGridProps {
  tweets: Tweet[]
  isLoading: boolean
  hasMore: boolean
  onLoadMore: () => void
}

export default function TweetGrid({ tweets, isLoading, hasMore, onLoadMore }: TweetGridProps) {
  const observerTarget = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          onLoadMore()
        }
      },
      { threshold: 0.1 }
    )

    const currentTarget = observerTarget.current
    if (currentTarget) {
      observer.observe(currentTarget)
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget)
      }
    }
  }, [hasMore, isLoading, onLoadMore])

  if (!isLoading && tweets.length === 0) {
    return (
      <div className="text-center py-12">
        <HiOutlineSearch className="w-24 h-24 mx-auto mb-4 text-slate-300" />
        <p className="text-slate-600 text-lg">
          ツイートが見つかりませんでした
        </p>
        <p className="text-slate-500 text-sm mt-2">
          フィルタ条件を変更してみてください
        </p>
      </div>
    )
  }

  return (
    <div>
      {/* グリッドレイアウト: デスクトップ3列、タブレット2列、モバイル1列 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tweets.map((tweet) => (
          <TweetCard key={tweet.id} tweet={tweet} />
        ))}
      </div>

      {/* ローディングインジケーター */}
      {isLoading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-orange-500"></div>
          <p className="text-slate-600 mt-2">読み込み中...</p>
        </div>
      )}

      {/* 無限スクロール用の監視ターゲット */}
      {hasMore && !isLoading && (
        <div ref={observerTarget} className="h-10" />
      )}

      {/* これ以上データがない場合 */}
      {!hasMore && tweets.length > 0 && (
        <div className="text-center py-8 text-slate-500">
          すべてのツイートを表示しました
        </div>
      )}
    </div>
  )
}
