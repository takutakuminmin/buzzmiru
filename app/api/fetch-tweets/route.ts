import { createClient } from '@/lib/supabase'
import { fetchRecentBuzzTweets } from '@/lib/xapi'
import { NextResponse } from 'next/server'

/**
 * X APIから最新のバズツイートを取得してSupabaseに保存
 * POST /api/fetch-tweets
 */
export async function POST() {
  try {
    // X APIからツイート取得
    const { success, tweets, error } = await fetchRecentBuzzTweets()

    if (!success) {
      return NextResponse.json(
        {
          success: false,
          error: error || 'Failed to fetch tweets from X API'
        },
        { status: 500 }
      )
    }

    if (tweets.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No tweets found matching criteria (10,000+ likes, last 24h)',
        inserted: 0,
        tweets: []
      })
    }

    // Supabaseに保存
    const supabase = createClient()

    // ツイートデータをSupabaseのスキーマに変換
    const tweetsToInsert = tweets.map((tweet) => ({
      id: tweet.id,
      text: tweet.text,
      author_id: tweet.author_id,
      author_name: tweet.author_name,
      author_username: tweet.author_username,
      author_icon: tweet.author_icon,
      like_count: tweet.like_count,
      retweet_count: tweet.retweet_count,
      quote_count: tweet.quote_count,
      reply_count: tweet.reply_count,
      created_at: tweet.created_at,
      fetched_at: new Date().toISOString(),
      lang: tweet.lang,
      category: null,
      buzz_reason: null,
      sentiment: null,
      analyzed_at: null
    }))

    // 重複するIDは無視してinsert
    const { data, error: insertError } = await supabase
      .from('tweets')
      .upsert(tweetsToInsert, {
        onConflict: 'id',
        ignoreDuplicates: false // 既存のツイートは更新しない
      })
      .select()

    if (insertError) {
      console.error('Supabase insert error:', insertError)
      return NextResponse.json(
        {
          success: false,
          error: `Failed to save tweets to database: ${insertError.message}`
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: `Successfully fetched and saved ${data?.length || 0} tweets`,
      inserted: data?.length || 0,
      tweets: data || []
    })
  } catch (error) {
    console.error('Unexpected error in /api/fetch-tweets:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    )
  }
}
