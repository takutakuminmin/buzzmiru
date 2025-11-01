/**
 * X API v2 クライアント
 * 10,000いいね以上、24時間以内の日本語ツイートを最大10件取得
 */

interface XApiTweet {
  id: string
  text: string
  created_at: string
  public_metrics: {
    like_count: number
    retweet_count: number
    reply_count: number
    quote_count: number
  }
  author_id: string
  lang: string
}

interface XApiUser {
  id: string
  name: string
  username: string
  profile_image_url?: string
}

interface XApiResponse {
  data?: XApiTweet[]
  includes?: {
    users?: XApiUser[]
  }
  meta?: {
    result_count: number
  }
}

export interface FetchedTweet {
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
  lang: string
}

/**
 * X APIから過去24時間の10,000いいね以上のツイートを最大10件取得
 * エラー時は1回のみリトライ
 */
export async function fetchRecentBuzzTweets(): Promise<{
  success: boolean
  tweets: FetchedTweet[]
  error?: string
}> {
  const bearerToken = process.env.X_API_BEARER_TOKEN

  if (!bearerToken) {
    return {
      success: false,
      tweets: [],
      error: 'X_API_BEARER_TOKEN environment variable is not set'
    }
  }

  // 過去24時間のUTC ISO 8601形式の時刻を計算
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
  const startTime = twentyFourHoursAgo.toISOString()

  const params = new URLSearchParams({
    query: 'min_faves:10000 lang:ja',
    max_results: '10',
    start_time: startTime,
    'tweet.fields': 'created_at,public_metrics,lang,author_id',
    'user.fields': 'name,username,profile_image_url',
    expansions: 'author_id'
  })

  const url = `https://api.x.com/2/tweets/search/recent?${params.toString()}`

  // リトライ1回のみ
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${bearerToken}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        const errorText = await response.text()
        const error = new Error(
          `X API error: ${response.status} ${response.statusText} - ${errorText}`
        )

        // 429 (Rate Limit) の場合はリトライしない
        if (response.status === 429) {
          return {
            success: false,
            tweets: [],
            error: 'X API rate limit exceeded. Please wait 15 minutes and try again.'
          }
        }

        throw error
      }

      const data: XApiResponse = await response.json()

      if (!data.data || data.data.length === 0) {
        return {
          success: true,
          tweets: [],
          error: 'No tweets found matching criteria'
        }
      }

      // ユーザー情報をマップ化
      const usersMap = new Map<string, XApiUser>()
      if (data.includes?.users) {
        data.includes.users.forEach((user) => {
          usersMap.set(user.id, user)
        })
      }

      // ツイートデータを変換
      const tweets: FetchedTweet[] = data.data.map((tweet) => {
        const author = usersMap.get(tweet.author_id)
        return {
          id: tweet.id,
          text: tweet.text,
          author_id: tweet.author_id,
          author_name: author?.name || 'Unknown',
          author_username: author?.username || 'unknown',
          author_icon: author?.profile_image_url || null,
          like_count: tweet.public_metrics.like_count,
          retweet_count: tweet.public_metrics.retweet_count,
          quote_count: tweet.public_metrics.quote_count,
          reply_count: tweet.public_metrics.reply_count,
          created_at: tweet.created_at,
          lang: tweet.lang
        }
      })

      return {
        success: true,
        tweets
      }
    } catch (error) {
      // リトライ1回目ならもう一度試す
      if (attempt === 0) {
        console.log('X API request failed, retrying once...', error)
        await new Promise((resolve) => setTimeout(resolve, 1000)) // 1秒待機
        continue
      }

      // 2回目も失敗したらエラーを返す
      return {
        success: false,
        tweets: [],
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  // 到達しないはずだが型安全のため
  return {
    success: false,
    tweets: [],
    error: 'Unexpected error'
  }
}
