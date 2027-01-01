import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SectionCard } from '@/components/ui/section-card'
import type { Schedule } from '@/api/types'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })

// 면접(type === 'INTERVIEW') 일정만 월간 달력에 표시한다.
export default function InterviewCalendar({ schedules }: { schedules: Schedule[] }) {
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })

  const byDate = new Map<string, Schedule[]>()
  schedules
    .filter(s => s.type === 'INTERVIEW')
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
    .forEach(s => {
      const key = dateKey(new Date(s.scheduledAt))
      byDate.set(key, [...(byDate.get(key) ?? []), s])
    })

  const firstWeekday = month.getDay()
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells: Array<Date | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  const todayKey = dateKey(new Date())
  const move = (delta: number) => setMonth(m => new Date(m.getFullYear(), m.getMonth() + delta, 1))

  return (
    <SectionCard
      title="면접 달력"
      aside={
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="px-2" aria-label="이전 달" onClick={() => move(-1)}>
            <ChevronLeft size={16} aria-hidden />
          </Button>
          <span className="w-24 text-center text-sm font-medium tabular-nums">
            {month.getFullYear()}년 {month.getMonth() + 1}월
          </span>
          <Button variant="ghost" size="sm" className="px-2" aria-label="다음 달" onClick={() => move(1)}>
            <ChevronRight size={16} aria-hidden />
          </Button>
        </div>
      }
    >
        <div className="grid grid-cols-7 border-l border-t border-line text-xs">
          {WEEKDAYS.map(w => (
            <div
              key={w}
              className="border-b border-r border-line py-1 text-center font-medium text-ink-600"
            >
              {w}
            </div>
          ))}
          {cells.map((d, i) => {
            const items = d ? byDate.get(dateKey(d)) ?? [] : []
            return (
              <div key={i} className="min-h-20 min-w-0 border-b border-r border-line p-0.5 sm:p-1">
                {d && (
                  <>
                    <span
                      className={`inline-block rounded-full px-1.5 tabular-nums ${
                        dateKey(d) === todayKey ? 'bg-brand-500 text-white' : 'text-ink-600'
                      }`}
                    >
                      {d.getDate()}
                    </span>
                    {items.map(s => (
                      <Link
                        key={s.id}
                        to={`/applications/${s.application.id}`}
                        title={`${s.title}${s.address ? ` · ${s.address}` : ''}`}
                        className="mt-1 block truncate rounded bg-brand-50 py-0.5 text-center sm:px-1 sm:text-left text-brand-700 hover:bg-brand-100"
                      >
                        {timeLabel(s.scheduledAt)}
                        {/* 좁은 화면은 칸이 작아 시간만 보여준다. 누르면 지원 상세로 간다. */}
                        <span className="sr-only sm:not-sr-only"> {s.application.company.name}</span>
                      </Link>
                    ))}
                  </>
                )}
              </div>
            )
          })}
        </div>
    </SectionCard>
  )
}
