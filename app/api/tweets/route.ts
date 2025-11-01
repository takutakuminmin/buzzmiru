import { createClient } from '@/lib/supabase'
import { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // クエリパラメータの取得
    const category = searchParams.get('category')
    const sentiment = searchParams.get('sentiment')
    const sortBy = searchParams.get('sortBy') || 'like_count'
    const order = searchParams.get('order') || 'desc'
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    // Supabaseクライアント作成
    const supabase = createClient()

    // クエリ構築
    let query = supabase
      .from('tweets')
      .select('*', { count: 'exact' })

    // フィルタ適用
    if (category && category !== 'all') {
      query = query.eq('category', category)
    }
    if (sentiment && sentiment !== 'all') {
      query = query.eq('sentiment', sentiment)
    }

    // ソート適用
    const validSortFields = ['like_count', 'retweet_count', 'created_at']
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'like_count'
    query = query.order(sortField, { ascending: order === 'asc' })

    // ページネーション適用
    query = query.range(offset, offset + limit - 1)

    // 実行
    const { data, error, count } = await query

    if (error) {
      console.error('Supabase error:', error)
      return Response.json(
        { success: false, error: error.message },
        { status: 500 }
      )
    }

    return Response.json({
      success: true,
      data: data || [],
      total: count || 0,
      hasMore: count ? offset + limit < count : false,
      offset,
      limit
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return Response.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
