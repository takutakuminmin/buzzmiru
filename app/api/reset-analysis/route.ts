import { createClient } from '@/lib/supabase'
import { NextResponse } from 'next/server'

/**
 * モックデータの分析結果をリセット (テスト用)
 * POST /api/reset-analysis
 */
export async function POST() {
  try {
    const supabase = createClient()

    // すべてのツイートの分析結果をクリア
    const { data, error } = await supabase
      .from('tweets')
      .update({
        category: null,
        buzz_reason: null,
        sentiment: null,
        analyzed_at: null
      })
      .not('id', 'is', null) // すべてのレコードを対象
      .select()

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: `Failed to reset analysis: ${error.message}`
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: `Successfully reset analysis for ${data?.length || 0} tweets`,
      count: data?.length || 0
    })
  } catch (error) {
    console.error('Unexpected error in /api/reset-analysis:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    )
  }
}
