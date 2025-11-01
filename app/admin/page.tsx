'use client'

import { useState } from 'react'
import { HiOutlineFire, HiOutlineLightBulb } from 'react-icons/hi'

interface FetchResult {
  success: boolean
  message?: string
  inserted?: number
  error?: string
}

interface AnalyzeResult {
  success: boolean
  message?: string
  analyzed?: number
  errors?: Array<{ tweet_id: string; error: string }>
  error?: string
}

interface ResetResult {
  success: boolean
  message?: string
  count?: number
  error?: string
}

export default function AdminPage() {
  const [fetchResult, setFetchResult] = useState<FetchResult | null>(null)
  const [analyzeResult, setAnalyzeResult] = useState<AnalyzeResult | null>(null)
  const [resetResult, setResetResult] = useState<ResetResult | null>(null)
  const [isFetching, setIsFetching] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isResetting, setIsResetting] = useState(false)

  async function handleFetchTweets() {
    setIsFetching(true)
    setFetchResult(null)

    try {
      const response = await fetch('/api/fetch-tweets', {
        method: 'POST'
      })

      const data = await response.json()
      setFetchResult(data)
    } catch (error) {
      setFetchResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    } finally {
      setIsFetching(false)
    }
  }

  async function handleAnalyzeTweets() {
    setIsAnalyzing(true)
    setAnalyzeResult(null)

    try {
      const response = await fetch('/api/analyze-tweets', {
        method: 'POST'
      })

      const data = await response.json()
      setAnalyzeResult(data)
    } catch (error) {
      setAnalyzeResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    } finally {
      setIsAnalyzing(false)
    }
  }

  async function handleResetAnalysis() {
    if (!confirm('すべてのツイートの分析結果をリセットしますか？(テスト用)')) {
      return
    }

    setIsResetting(true)
    setResetResult(null)

    try {
      const response = await fetch('/api/reset-analysis', {
        method: 'POST'
      })

      const data = await response.json()
      setResetResult(data)
    } catch (error) {
      setResetResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    } finally {
      setIsResetting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <HiOutlineFire className="w-8 h-8 text-orange-500" />
            <h1 className="text-3xl font-extrabold text-orange-600 font-[family-name:var(--font-mplus-rounded)]">
              バズミル 管理画面
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Description */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-800 mb-3">
              手動トリガー管理
            </h2>
            <p className="text-slate-600 mb-2">
              X APIとGrok
              APIを手動で実行できます。API制限を考慮し、必要な時のみ実行してください。
            </p>
            <div className="mt-4 text-sm text-slate-500">
              <p>
                <strong>ツイート取得:</strong> 10,000いいね以上、過去24時間以内の日本語ツイートを最大10件取得
              </p>
              <p>
                <strong>AI分析実行:</strong>{' '}
                未分析のツイートをGrokで分析し、バズ理由・カテゴリ・感情を判定
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Fetch Tweets */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <HiOutlineFire className="w-6 h-6 text-orange-500" />
                <h3 className="text-lg font-bold text-slate-800">
                  ツイート取得
                </h3>
              </div>
              <button
                onClick={handleFetchTweets}
                disabled={isFetching}
                className="w-full px-6 py-3 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
              >
                {isFetching ? '取得中...' : 'X APIから取得'}
              </button>
            </div>

            {/* Analyze Tweets */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <HiOutlineLightBulb className="w-6 h-6 text-orange-500" />
                <h3 className="text-lg font-bold text-slate-800">AI分析実行</h3>
              </div>
              <button
                onClick={handleAnalyzeTweets}
                disabled={isAnalyzing}
                className="w-full px-6 py-3 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
              >
                {isAnalyzing ? '分析中...' : 'Grok APIで分析'}
              </button>
            </div>

            {/* Reset Analysis (Test) */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-lg">🧪</span>
                <h3 className="text-lg font-bold text-slate-800">分析リセット</h3>
              </div>
              <button
                onClick={handleResetAnalysis}
                disabled={isResetting}
                className="w-full px-6 py-3 bg-slate-500 text-white font-semibold rounded-lg hover:bg-slate-600 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
              >
                {isResetting ? 'リセット中...' : 'テスト用リセット'}
              </button>
            </div>
          </div>

          {/* Fetch Results */}
          {fetchResult && (
            <div
              className={`bg-white border rounded-lg p-6 mb-6 shadow-sm ${
                fetchResult.success
                  ? 'border-emerald-200 bg-emerald-50'
                  : 'border-red-200 bg-red-50'
              }`}
            >
              <h3 className="text-lg font-bold mb-3 text-slate-800">
                ツイート取得結果
              </h3>
              {fetchResult.success ? (
                <div className="text-slate-700">
                  <p className="mb-2">
                     {fetchResult.message || '成功'}
                  </p>
                  {fetchResult.inserted !== undefined && (
                    <p className="text-sm text-slate-600">
                      新規保存: {fetchResult.inserted}件
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-red-700">
                  <p> エラー: {fetchResult.error}</p>
                </div>
              )}
            </div>
          )}

          {/* Analyze Results */}
          {analyzeResult && (
            <div
              className={`bg-white border rounded-lg p-6 mb-6 shadow-sm ${
                analyzeResult.success
                  ? 'border-emerald-200 bg-emerald-50'
                  : 'border-red-200 bg-red-50'
              }`}
            >
              <h3 className="text-lg font-bold mb-3 text-slate-800">
                AI分析結果
              </h3>
              {analyzeResult.success ? (
                <div className="text-slate-700">
                  <p className="mb-2">
                     {analyzeResult.message || '成功'}
                  </p>
                  {analyzeResult.analyzed !== undefined && (
                    <p className="text-sm text-slate-600 mb-2">
                      分析完了: {analyzeResult.analyzed}件
                    </p>
                  )}
                  {analyzeResult.errors && analyzeResult.errors.length > 0 && (
                    <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded">
                      <p className="text-sm font-semibold text-amber-800 mb-2">
                        エラー ({analyzeResult.errors.length}件):
                      </p>
                      <ul className="text-xs text-amber-700 space-y-1">
                        {analyzeResult.errors.map((err, i) => (
                          <li key={i}>
                            {err.tweet_id}: {err.error}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-red-700">
                  <p> エラー: {analyzeResult.error}</p>
                </div>
              )}
            </div>
          )}

          {/* Reset Results */}
          {resetResult && (
            <div
              className={`bg-white border rounded-lg p-6 mb-6 shadow-sm ${
                resetResult.success
                  ? 'border-emerald-200 bg-emerald-50'
                  : 'border-red-200 bg-red-50'
              }`}
            >
              <h3 className="text-lg font-bold mb-3 text-slate-800">
                分析リセット結果
              </h3>
              {resetResult.success ? (
                <div className="text-slate-700">
                  <p className="mb-2">
                    ✅ {resetResult.message || '成功'}
                  </p>
                  {resetResult.count !== undefined && (
                    <p className="text-sm text-slate-600">
                      リセット完了: {resetResult.count}件
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-red-700">
                  <p>❌ エラー: {resetResult.error}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
