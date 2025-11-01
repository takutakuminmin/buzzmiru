/**
 * Grok API クライアント
 * ツイートがバズった理由を分析
 */

interface GrokResponse {
  choices: Array<{
    message: {
      content: string
    }
  }>
}

export interface AnalysisResult {
  category: string | null
  buzz_reason: string | null
  sentiment: string | null
}

/**
 * Grok APIを使ってツイートがバズった理由を分析
 * エラー時は1回のみリトライ
 */
export async function analyzeBuzzReason(
  tweetText: string
): Promise<{
  success: boolean
  analysis: AnalysisResult
  error?: string
}> {
  const apiKey = process.env.GROK_API_KEY

  if (!apiKey) {
    return {
      success: false,
      analysis: {
        category: null,
        buzz_reason: null,
        sentiment: null
      },
      error: 'GROK_API_KEY environment variable is not set'
    }
  }

  const prompt = `以下のツイートがバズった理由を分析してください。

ツイート:
${tweetText}

以下のJSON形式で回答してください(JSONのみを出力、他の説明は不要):
{
  "category": "トレンド/ニュース/エンタメ/テック/ライフスタイル/その他のいずれか",
  "buzz_reason": "このツイートがバズった理由を1-2文で簡潔に説明",
  "sentiment": "ポジティブ/ネガティブ/ニュートラルのいずれか"
}`

  // リトライ1回のみ
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch('https://api.x.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'grok-2-1212',
          messages: [
            {
              role: 'system',
              content:
                'あなたはツイート分析の専門家です。ツイートがバズった理由を分析し、JSON形式で回答してください。'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7
        })
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(
          `Grok API error: ${response.status} ${response.statusText} - ${errorText}`
        )
      }

      const data: GrokResponse = await response.json()

      if (!data.choices || data.choices.length === 0) {
        throw new Error('Grok API returned no choices')
      }

      const content = data.choices[0].message.content.trim()

      // JSONを抽出(コードブロックで囲まれている可能性があるため)
      let jsonContent = content
      const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/)
      if (jsonMatch) {
        jsonContent = jsonMatch[1]
      } else {
        // ```のみで囲まれている場合
        const codeMatch = content.match(/```\s*([\s\S]*?)\s*```/)
        if (codeMatch) {
          jsonContent = codeMatch[1]
        }
      }

      const analysis = JSON.parse(jsonContent) as AnalysisResult

      return {
        success: true,
        analysis: {
          category: analysis.category || null,
          buzz_reason: analysis.buzz_reason || null,
          sentiment: analysis.sentiment || null
        }
      }
    } catch (error) {
      // リトライ1回目ならもう一度試す
      if (attempt === 0) {
        console.log('Grok API request failed, retrying once...', error)
        await new Promise((resolve) => setTimeout(resolve, 1000)) // 1秒待機
        continue
      }

      // 2回目も失敗したらエラーを返す
      return {
        success: false,
        analysis: {
          category: null,
          buzz_reason: null,
          sentiment: null
        },
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  // 到達しないはずだが型安全のため
  return {
    success: false,
    analysis: {
      category: null,
      buzz_reason: null,
      sentiment: null
    },
    error: 'Unexpected error'
  }
}
