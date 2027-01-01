import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, ExternalLink } from 'lucide-react'
import { useCompany, useCompanyReviews } from '@/hooks/useCompanies'
import ReviewCard from '@/components/companies/ReviewCard'
import RatingStars from '@/components/reviews/RatingStars'
import { SectionCard } from '@/components/ui/section-card'

// 평균을 믿고 비교하기에 후기가 너무 적은 경계. 넘기 전에는 참고용이라고 알린다.
const MIN_RELIABLE_REVIEWS = 5

export default function CompanyDetail() {
  const { id } = useParams()
  const companyId = Number(id)
  const { data: company, isLoading, isError } = useCompany(companyId)
  const { data: reviews = [], isLoading: reviewsLoading, isError: reviewsError } =
    useCompanyReviews(companyId)

  if (isLoading) return <div className="text-sm text-ink-600">불러오는 중...</div>
  if (isError || !company) return <div className="text-sm text-danger">데이터를 불러오지 못했습니다.</div>

  const hasReviews = company.reviewCount > 0 && company.averageRating !== null

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Link to="/companies" className="inline-flex items-center gap-1 text-sm text-ink-600 hover:underline">
          <ChevronLeft size={16} aria-hidden /> 회사 목록
        </Link>
        <div className="space-y-1 break-keep">
          <h1 className="break-words text-2xl font-bold text-ink-900">{company.name}</h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-600">
            <span>{company.industry || '업종 미등록'}</span>
            {company.website && (
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-brand-700 hover:underline"
              >
                홈페이지
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      <SectionCard title="면접 후기">
        {hasReviews && (
          <div className="space-y-1 mb-6 border-b border-line pb-6">
            <p className="text-xs text-ink-600">평균 면접 경험 만족도</p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-600">
              <span className="text-2xl font-bold text-ink-900">{company.averageRating!.toFixed(1)}</span>
              <RatingStars value={company.averageRating!} />
              <span>후기 {company.reviewCount}개</span>
              {company.reviewCount < MIN_RELIABLE_REVIEWS && (
                <span className="text-xs">후기가 적어 참고용이에요</span>
              )}
            </div>
          </div>
        )}
        {reviewsLoading ? (
          <p className="text-sm text-ink-600">불러오는 중...</p>
        ) : reviewsError ? (
          <p className="text-sm text-danger">후기를 불러오지 못했습니다.</p>
        ) : reviews.length === 0 ? (
          <p className="text-sm text-ink-600">아직 등록된 후기가 없습니다.</p>
        ) : (
          <div className="divide-y divide-line">
            {reviews.map(r => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  )
}
