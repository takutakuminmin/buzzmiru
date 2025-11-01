import { createClient } from '@/lib/supabase'
import { analyzeBuzzReason } from '@/lib/grok'
import { NextResponse } from 'next/server'

/**
 * 未分析のツイートをGrok APIで分析してSupabaseを更新
 * POST /api/analyze-tweets
 */
export async function POST() {
  try {
    const supabase = createClient()

    // buzz_reasonがnullのツイートを取得
    const { data: unanalyzedTweets, error: fetchError } = await supabase
      .from('tweets')
      .select('*')
      .is('buzz_reason', null)
      .order('created_at', { ascending: false })

    if (fetchError) {
      return NextResponse.json(
        {
          success: false,
          error: `Failed to fetch unanalyzed tweets: ${fetchError.message}`
        },
        { status: 500 }
      )
    }

    if (!unanalyzedTweets || unanalyzedTweets.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No unanalyzed tweets found',
        analyzed: 0,
        errors: []
      })
    }

    // 各ツイートを分析
    const results = []
    const errors = []

    for (const tweet of unanalyzedTweets) {
      const { success, analysis, error } = await analyzeBuzzReason(tweet.text)

      if (success) {
        // Supabaseを更新
        const { error: updateError } = await supabase
          .from('tweets')
          .update({
            category: analysis.category,
            buzz_reason: analysis.buzz_reason,
            sentiment: analysis.sentiment,
            analyzed_at: new Date().toISOString()
          })
          .eq('id', tweet.id)

        if (updateError) {
          errors.push({
            tweet_id: tweet.id,
            error: `Failed to update database: ${updateError.message}`
          })
        } else {
          results.push({
            tweet_id: tweet.id,
            category: analysis.category,
            buzz_reason: analysis.buzz_reason,
            sentiment: analysis.sentiment
          })
        }
      } else {
        errors.push({
          tweet_id: tweet.id,
          error: error || 'Analysis failed'
        })
      }

      // API Rate Limitを避けるため、各リクエスト間に少し待機
      await new Promise((resolve) => setTimeout(resolve, 500))
    }

    return NextResponse.json({
      success: true,
      message: `Analyzed ${results.length} tweets successfully`,
      analyzed: results.length,
      errors: errors.length > 0 ? errors : undefined,
      results
    })
  } catch (error) {
    console.error('Unexpected error in /api/analyze-tweets:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    )
  }
}
