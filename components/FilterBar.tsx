'use client'

import { Filters } from '@/lib/types'
import { RiArrowDownSFill, RiArrowUpSFill } from 'react-icons/ri'

interface FilterBarProps {
  filters: Filters
  onFilterChange: (filters: Filters) => void
}

const SORT_OPTIONS = [
  { value: 'like_count', label: 'いいね数' },
  { value: 'retweet_count', label: 'リツイート数' },
  { value: 'created_at', label: '投稿日時' }
]

export default function FilterBar({ filters, onFilterChange }: FilterBarProps) {
  const handleSortChange = (sortBy: 'like_count' | 'retweet_count' | 'created_at') => {
    onFilterChange({
      ...filters,
      sortBy
    })
  }

  const handleOrderChange = () => {
    onFilterChange({
      ...filters,
      order: filters.order === 'desc' ? 'asc' : 'desc'
    })
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 mb-6 shadow-sm">
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium text-slate-700">
          並び替え:
        </label>
        <div className="flex gap-2">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleSortChange(opt.value as any)}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                filters.sortBy === opt.value
                  ? 'bg-orange-500 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <button
          onClick={handleOrderChange}
          className="ml-auto px-3 py-1 bg-slate-100 text-slate-700 rounded text-sm font-medium hover:bg-slate-200 transition-colors flex items-center gap-1"
        >
          {filters.order === 'desc' ? (
            <>
              <RiArrowDownSFill className="w-4 h-4" />
              降順
            </>
          ) : (
            <>
              <RiArrowUpSFill className="w-4 h-4" />
              昇順
            </>
          )}
        </button>
      </div>
    </div>
  )
}
