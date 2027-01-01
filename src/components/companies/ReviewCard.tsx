import type { CompanyReview } from '@/api/types'
import StatusBadge from '@/components/applications/StatusBadge'
import RatingStars from '@/components/reviews/RatingStars'
import DifficultyMeter from '@/components/reviews/DifficultyMeter'
import { ATMOSPHERE_LABELS, ROUTE_LABELS, formatDate } from '@/lib/review'

interface ReviewCardProps {
  review: CompanyReview
}

// 면접 후기 하나. 구분선은 감싸는 목록에서 그린다.
export default function ReviewCard({ review }: ReviewCardProps) {
  const questions = review.questions ?? []

  return (
    <article className="space-y-3 py-6 first:pt-0 last:pb-0">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <StatusBadge status={review.stage} />
          <span className="text-sm font-medium text-ink-900">{review.position}</span>
        </div>
        <time className="text-xs text-ink-600" dateTime={review.createdAt}>
          {formatDate(review.createdAt)}
        </time>
      </header>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-600">
        <div className="flex items-center gap-2">
          <RatingStars value={review.rating} />
          <span>면접 경험</span>
        </div>
        {review.difficulty ? <DifficultyMeter value={review.difficulty} /> : null}
        {review.atmosphere ? <span>분위기 {ATMOSPHERE_LABELS[review.atmosphere]}</span> : null}
        {review.route ? <span>{ROUTE_LABELS[review.route]}</span> : null}
      </div>

      <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-900">{review.content}</p>

      {questions.length > 0 && (
        <details>
          <summary className="cursor-pointer text-sm font-medium text-ink-600">
            받은 질문 {questions.length}개
          </summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-600">
            {questions.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ul>
        </details>
      )}
    </article>
  )
}
