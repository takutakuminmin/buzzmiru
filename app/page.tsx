'use client'

import { useState, useEffect, useCallback } from 'react'
import Header from '@/components/Header'
import FilterBar from '@/components/FilterBar'
import TweetGrid from '@/components/TweetGrid'
import { Tweet, Filters } from '@/lib/types'

export default function Home() {
  const [tweets, setTweets] = useState<Tweet[]>([])
  const [filters, setFilters] = useState<Filters>({
    sortBy: 'like_count',
    order: 'desc'
  })
  const [isLoading, setIsLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [offset, setOffset] = useState(0)

  const LIMIT = 12 // 1ページあたりの件数

  const fetchTweets = useCallback(async (reset: boolean = false) => {
    setIsLoading(true)

    const currentOffset = reset ? 0 : offset
    const params = new URLSearchParams({
      sortBy: filters.sortBy,
      order: filters.order,
      limit: LIMIT.toString(),
      offset: currentOffset.toString()
    })

    try {
      const response = await fetch(`/api/tweets?${params}`)
      const data = await response.json()

      if (data.success) {
        if (reset) {
          setTweets(data.data)
          setOffset(LIMIT)
        } else {
          setTweets((prev) => [...prev, ...data.data])
          setOffset((prev) => prev + LIMIT)
        }
        setHasMore(data.hasMore)
      }
    } catch (error) {
      console.error('Failed to fetch tweets:', error)
    } finally {
      setIsLoading(false)
    }
  }, [filters, offset])

  // フィルタが変更されたら最初から取得し直す
  useEffect(() => {
    setOffset(0)
    setHasMore(true)
    fetchTweets(true)
  }, [filters.sortBy, filters.order])

  const handleLoadMore = () => {
    if (!isLoading && hasMore) {
      fetchTweets(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <FilterBar filters={filters} onFilterChange={setFilters} />
        <TweetGrid
          tweets={tweets}
          isLoading={isLoading}
          hasMore={hasMore}
          onLoadMore={handleLoadMore}
        />
      </main>
    </div>
  )
}
