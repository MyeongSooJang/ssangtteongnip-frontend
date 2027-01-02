import { useEffect, useMemo, useState } from 'react'
import { Pencil } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useHeatmap, useStudyLogFeed, useStudyStats } from '@/hooks/useStudyLogs'
import { feedWindow, heatmapRange, monthRange, toDateKey, toMonthKey } from '@/lib/studyLog'
import { studyChartRange } from '@/lib/studyTime'
import StudyHeatmap from '@/components/studylog/StudyHeatmap'
import StudyLogCalendar from '@/components/studylog/StudyLogCalendar'
import StudyLogFeed from '@/components/studylog/StudyLogFeed'
import StudyStatsBar from '@/components/studylog/StudyStatsBar'
import StudyTimeChart from '@/components/studylog/StudyTimeChart'
import { Button } from '@/components/ui/button'
import { SectionCard } from '@/components/ui/section-card'

// 둘러보기 화면. 글쓰기는 /study-logs/new, /study-logs/:id 의 몰입 화면에서 한다.
export default function StudyLogs() {
  const navigate = useNavigate()
  const today = toDateKey(new Date())
  const [selectedDate, setSelectedDate] = useState(today)
  const [month, setMonth] = useState(toMonthKey(today))
  const [weekday, setWeekday] = useState<number | null>(null)
  const [onlyDate, setOnlyDate] = useState<string | null>(today)
  const [jumpTo, setJumpTo] = useState<string | null>(null)

  const stats = useStudyStats()
  const yearRange = heatmapRange(today)
  // 잔디와 차트가 한 번의 조회를 나눠 쓴다. 차트 범위가 잔디보다 앞서 시작할 수 있어 잔디 쪽 집계는 잔디 범위로 자른다.
  const chartRange = studyChartRange(today)
  const yearHeatmap = useHeatmap(chartRange.from, chartRange.to)
  const heatmapDays = useMemo(() => (yearHeatmap.data ?? []).filter(day => day.date >= yearRange.from), [yearHeatmap.data, yearRange.from])
  const monthBounds = monthRange(month)
  const monthHeatmap = useHeatmap(monthBounds.from, monthBounds.to)
  const feed = useStudyLogFeed(today)

  const logs = useMemo(() => feed.data?.pages.flat() ?? [], [feed.data])
  const writtenDates = useMemo(() => new Set((monthHeatmap.data ?? []).map(day => day.date)), [monthHeatmap.data])

  // 고른 날짜가 아직 불러오지 못한 오래된 구간이면, 거기까지 이어서 불러온다.
  const loadedFrom = feedWindow(today, Math.max(0, (feed.data?.pages.length ?? 1) - 1)).from
  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = feed
  useEffect(() => {
    if (selectedDate < loadedFrom && hasNextPage && !isFetchingNextPage && !isFetchNextPageError) void fetchNextPage()
  }, [selectedDate, loadedFrom, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage])

  // 날짜를 고르면 목록이 그 날짜 묶음 위치로 이동한다. 첫 화면에서는 움직이지 않는다.
  useEffect(() => {
    if (jumpTo === null) return
    document.getElementById(`day-${jumpTo}`)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    setJumpTo(null)
  }, [jumpTo])

  // 다른 달의 날짜(잔디 칸 등)를 고르면 달력도 그 달로 따라간다.
  const selectDate = (date: string) => {
    setSelectedDate(date)
    // 날짜를 고르면 그 날짜의 글만 보여준다. 요일 거르기와는 함께 쓰지 않는다.
    setWeekday(null)
    setOnlyDate(date)
    setMonth(toMonthKey(date))
    setJumpTo(date)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink-900">학습 기록</h1>
        <Button type="button" variant="brand" onClick={() => navigate(`/study-logs/new?date=${today}`)}>
          <Pencil aria-hidden />
          오늘 기록 쓰기
        </Button>
      </div>

      {stats.data ? (
        <StudyStatsBar stats={stats.data} />
      ) : stats.isError ? (
        <div role="alert" className="flex items-center gap-3 text-sm text-danger">
          통계를 불러오지 못했습니다.
          <Button type="button" variant="outline" size="sm" onClick={() => void stats.refetch()}>다시 시도</Button>
        </div>
      ) : (
        <div aria-hidden className="h-[138px] animate-pulse rounded-xl border border-line bg-white" />
      )}

      <SectionCard
        title="최근 1년 학습 잔디"
        aside={yearHeatmap.data && <span className="text-xs tabular-nums text-ink-600">{heatmapDays.length}일 작성</span>}
      >
        {yearHeatmap.isError ? (
          <div role="alert" className="flex items-center gap-3 text-sm text-danger">
            잔디를 불러오지 못했습니다.
            <Button type="button" variant="outline" size="sm" onClick={() => void yearHeatmap.refetch()}>다시 시도</Button>
          </div>
        ) : yearHeatmap.isLoading ? (
          <div aria-hidden className="h-36 animate-pulse rounded-md bg-surface" />
        ) : (
          <StudyHeatmap today={today} selectedDate={selectedDate} days={heatmapDays} onSelect={selectDate} />
        )}
      </SectionCard>

      {yearHeatmap.data ? (
        <StudyTimeChart today={today} days={yearHeatmap.data} />
      ) : yearHeatmap.isLoading ? (
        <div aria-hidden className="h-[280px] animate-pulse rounded-xl border border-line bg-white" />
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <StudyLogFeed
          key={onlyDate ?? weekday ?? 'all'}
          weekday={weekday}
          onlyDate={onlyDate}
          onShowAll={() => setOnlyDate(null)}
          logs={logs}
          today={today}
          selectedDate={selectedDate}
          isLoading={feed.isLoading}
          isError={feed.isError}
          hasMore={Boolean(hasNextPage)}
          isFetchingMore={isFetchingNextPage}
          onRetry={() => void feed.refetch()}
          onLoadMore={() => void fetchNextPage()}
          onOpen={id => navigate(`/study-logs/${id}`)}
          onWrite={date => navigate(`/study-logs/new?date=${date}`)}
        />
        <div className="lg:sticky lg:top-6 lg:self-start">
          <StudyLogCalendar
            month={month}
            today={today}
            selectedDate={selectedDate}
            writtenDates={writtenDates}
            weekday={weekday}
            onWeekdayChange={next => { setWeekday(next); setOnlyDate(null) }}
            onMonthChange={setMonth}
            onSelect={selectDate}
          />
        </div>
      </div>
    </div>
  )
}
