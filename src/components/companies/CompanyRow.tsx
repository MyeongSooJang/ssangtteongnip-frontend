import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import type { CompanyWithStats } from '@/api/types'

// 회사 목록의 한 줄. 줄 전체를 누르면 회사 상세로 간다.
export default function CompanyRow({ company }: { company: CompanyWithStats }) {
  const hasReviews = company.reviewCount > 0 && company.averageRating !== null

  return (
    <Link
      to={`/companies/${company.id}`}
      className="group flex items-center justify-between gap-4 px-6 py-4 text-sm hover:bg-surface/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
    >
      <div className="min-w-0 space-y-1">
        <h2 className="truncate font-medium text-ink-900 group-hover:underline">{company.name}</h2>
        <p className="truncate text-ink-600">{company.industry || '업종 미등록'}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5 text-ink-600">
        {hasReviews ? (
          <>
            <Star size={14} className="fill-amber-400 text-amber-400" aria-hidden="true" />
            <span className="font-medium text-ink-900">{company.averageRating!.toFixed(1)}</span>
            <span>후기 {company.reviewCount}개</span>
          </>
        ) : (
          <span>아직 후기가 없어요</span>
        )}
      </div>
    </Link>
  )
}
