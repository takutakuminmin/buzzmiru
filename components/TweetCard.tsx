import { Tweet } from '@/lib/types'
import { format } from 'date-fns'
import { AiOutlineHeart, AiOutlineRetweet, AiOutlineMessage } from 'react-icons/ai'
import { BiMessageRounded } from 'react-icons/bi'
import { HiOutlineLightBulb } from 'react-icons/hi'

interface TweetCardProps {
  tweet: Tweet
}

export default function TweetCard({ tweet }: TweetCardProps) {
  const formatNumber = (num: number) => {
    if (num >= 10000) {
      return `${(num / 10000).toFixed(1)}万`
    }
    return num.toLocaleString()
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return format(date, 'yyyy/MM/dd HH:mm')
    } catch {
      return dateString
    }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-lg transition-shadow duration-200">
      {/* ヘッダー: ユーザー情報 */}
      <div className="flex items-center gap-3 mb-3">
        {tweet.author_icon ? (
          <img
            src={tweet.author_icon}
            alt={tweet.author_name}
            className="w-12 h-12 rounded-full"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold">
            {tweet.author_name.charAt(0)}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="font-bold text-slate-800 truncate">
            {tweet.author_name}
          </div>
          <div className="text-sm text-slate-500 truncate">
            @{tweet.author_username}
          </div>
        </div>
      </div>

      {/* ツイート本文 */}
      <p className="text-slate-700 mb-3 whitespace-pre-wrap break-words">
        {tweet.text}
      </p>

      {/* バズの理由 */}
      {tweet.buzz_reason && (
        <div className="mb-3 p-2 bg-amber-50 border-l-4 border-amber-400 rounded">
          <div className="text-xs font-medium text-amber-700 mb-1 flex items-center gap-1">
            <HiOutlineLightBulb className="w-4 h-4" />
            バズの理由
          </div>
          <div className="text-sm text-amber-800">
            {tweet.buzz_reason}
          </div>
        </div>
      )}

      {/* エンゲージメント統計 */}
      <div className="flex items-center gap-4 text-sm text-slate-600 mb-2">
        <div className="flex items-center gap-1">
          <AiOutlineHeart className="w-4 h-4 text-orange-500" />
          <span className="font-semibold">{formatNumber(tweet.like_count)}</span>
        </div>
        <div className="flex items-center gap-1">
          <AiOutlineRetweet className="w-4 h-4 text-slate-500" />
          <span className="font-semibold">{formatNumber(tweet.retweet_count)}</span>
        </div>
        <div className="flex items-center gap-1">
          <AiOutlineMessage className="w-4 h-4 text-slate-500" />
          <span className="font-semibold">{formatNumber(tweet.reply_count)}</span>
        </div>
        <div className="flex items-center gap-1">
          <BiMessageRounded className="w-4 h-4 text-slate-500" />
          <span className="font-semibold">{formatNumber(tweet.quote_count)}</span>
        </div>
      </div>

      {/* 投稿日時 */}
      <div className="text-xs text-slate-400 border-t border-slate-100 pt-2">
        {formatDate(tweet.created_at)}
      </div>
    </div>
  )
}
