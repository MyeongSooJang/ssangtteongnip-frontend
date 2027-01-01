import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useReviews } from '@/hooks/useReviews'
import StatusBadge from '@/components/applications/StatusBadge'
import RatingStars from '@/components/reviews/RatingStars'
import DifficultyMeter from '@/components/reviews/DifficultyMeter'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Pagination } from '@/components/ui/pagination'
import { SearchInput } from '@/components/ui/search-input'
import { ATMOSPHERE_LABELS, formatDate, isWritten } from '@/lib/review'
import { filterReviews } from '@/lib/reviewSearch'
import { clampPage, paginate, totalPages } from '@/lib/pagination'
import type { Review } from '@/api/types'

const PAGE_SIZE = 8

// 목록은 훑기와 찾기만 맡는다. 글은 지원 상세의 면접 메모에서 쓴다.
function ReviewRow({ review }: { review: Review }) {
  const { application } = review
  const written = isWritten(review)

  return (
    <li>
      <Link
        to={`/applications/${application.id}`}
        className="group flex items-center justify-between gap-4 px-6 py-4 text-sm hover:bg-surface/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
      >
        <div className="min-w-0 space-y-1">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate font-medium text-ink-900 group-hover:underline">{application.company.name}</span>
            <StatusBadge status={application.status} />
          </div>
          <p className="truncate text-ink-600">{application.position}</p>
          {written && (review.difficulty || review.atmosphere) ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-600">
              {review.difficulty ? <DifficultyMeter value={review.difficulty} /> : null}
              {review.atmosphere ? <span>분위기 {ATMOSPHERE_LABELS[review.atmosphere]}</span> : null}
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          {written ? (
            <RatingStars value={review.rating ?? 0} size={14} />
          ) : (
            <span className="font-medium text-brand-700">작성 전</span>
          )}
          <time className="text-xs text-ink-600" dateTime={review.createdAt}>
            {formatDate(review.createdAt)}
          </time>
        </div>
      </Link>
    </li>
  )
}

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      aria-pressed={active}
      onClick={onClick}
      className={active ? 'bg-brand-100 text-brand-700 hover:bg-brand-100 hover:text-brand-700' : 'text-ink-600'}
    >
      {children}
    </Button>
  )
}

export default function Reviews() {
  const { data: reviews = [], isLoading, isError } = useReviews()
  const [query, setQuery] = useState('')
  const [unwrittenOnly, setUnwrittenOnly] = useState(false)
  const [page, setPage] = useState(1)

  const sorted = [...reviews].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
  const unwrittenCount = sorted.filter(r => !isWritten(r)).length
  const scoped = unwrittenOnly ? sorted.filter(r => !isWritten(r)) : sorted
  const filtered = filterReviews(scoped, query)
  const pageCount = totalPages(filtered.length, PAGE_SIZE)
  const currentPage = clampPage(page, pageCount)
  const visible = paginate(filtered, currentPage, PAGE_SIZE)

  // 검색어나 필터가 바뀌면 결과의 처음부터 보여준다.
  const handleQueryChange = (value: string) => {
    setQuery(value)
    setPage(1)
  }
  const handleFilterChange = (onlyUnwritten: boolean) => {
    setUnwrittenOnly(onlyUnwritten)
    setPage(1)
  }

  if (isLoading) return <div className="text-sm text-ink-600">불러오는 중...</div>
  if (isError) return <div className="text-sm text-danger">데이터를 불러오지 못했습니다.</div>

  return (
    <div className="space-y-6">
      <div className="break-keep">
        <h1 className="text-2xl font-bold text-ink-900">내 면접 기록</h1>
        <p className="mt-1 text-sm text-ink-600">
          서류합격한 지원 건은 기록이 자동으로 만들어집니다. 기록을 누르면 지원 상세에서 작성할 수 있어요.
        </p>
      </div>

      {sorted.length === 0 ? (
        <p className="text-sm text-ink-600">
          아직 면접 기록이 없습니다. 지원 건이 서류합격되면 이곳에 나타납니다.
        </p>
      ) : (
        <>
          <div className="space-y-3">
            <SearchInput
              label="면접 기록 검색"
              className="h-10 rounded-md"
              value={query}
              onChange={handleQueryChange}
              placeholder="회사명, 직무, 후기, 받은 질문으로 검색"
            />
            <div className="flex gap-1" role="group" aria-label="보기">
              <FilterButton active={!unwrittenOnly} onClick={() => handleFilterChange(false)}>
                전체 {sorted.length}
              </FilterButton>
              <FilterButton active={unwrittenOnly} onClick={() => handleFilterChange(true)}>
                작성 전 {unwrittenCount}
              </FilterButton>
            </div>
          </div>

          <div className="space-y-3">
            {/* 건수는 필터 버튼에 있으므로 검색으로 줄었을 때만 따로 알린다. */}
            {query.trim() !== '' && filtered.length > 0 && (
              <p className="text-sm text-ink-600">검색 결과 {filtered.length}건</p>
            )}
            <Card className="overflow-hidden rounded-xl border-line shadow-none">
              {filtered.length === 0 ? (
                <p className="p-6 text-sm text-ink-600">
                  {query.trim() !== ''
                    ? `‘${query.trim()}’에 대한 검색 결과가 없습니다.`
                    : '작성 전인 기록이 없습니다. 모두 작성하셨어요.'}
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {visible.map(r => (
                    <ReviewRow key={r.id} review={r} />
                  ))}
                </ul>
              )}
            </Card>
            <Pagination page={currentPage} totalPages={pageCount} onChange={setPage} />
          </div>
        </>
      )}
    </div>
  )
}
