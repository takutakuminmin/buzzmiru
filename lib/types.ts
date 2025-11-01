export interface Tweet {
  id: string
  text: string
  author_id: string
  author_name: string
  author_username: string
  author_icon: string | null
  like_count: number
  retweet_count: number
  quote_count: number
  reply_count: number
  created_at: string
  fetched_at: string
  lang: string
  category: string | null
  buzz_reason: string | null
  sentiment: string | null
  analyzed_at: string | null
}

export interface Filters {
  sortBy: 'like_count' | 'retweet_count' | 'created_at'
  order: 'asc' | 'desc'
}
