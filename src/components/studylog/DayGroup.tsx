import type { StudyLog } from '@/api/types'
import { formatDayHeading, formatMinutes, summarize, type StudyDay } from '@/lib/studyLog'
import { Button } from '@/components/ui/button'

interface DayGroupProps {
  day: StudyDay<StudyLog>
  today: string
  selected: boolean
  onOpen: (id: number) => void
  onWrite: (date: string) => void
}

// 한 날짜의 글 묶음. 오늘이나 사용자가 고른 날에는 그 날짜로 새 글을 시작하는 버튼을 둔다.
export default function DayGroup({ day, today, selected, onOpen, onWrite }: DayGroupProps) {
  const headingId = `day-heading-${day.date}`
  return (
    <section id={`day-${day.date}`} aria-labelledby={headingId} className="scroll-mt-4 py-4 first:pt-0 last:pb-0">
      <header className="flex items-baseline justify-between gap-3">
        <h3 id={headingId} className="text-sm font-medium text-ink-600">
          {formatDayHeading(day.date)}
          {day.date === today && (
            <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700">오늘</span>
          )}
        </h3>
        <span className="text-xs tabular-nums text-ink-600">
          {day.logs.length > 0 ? `글 ${day.logs.length}개 · ${formatMinutes(day.totalMinutes)}` : '기록 없음'}
        </span>
      </header>

      {day.logs.length > 0 && (
        <ul className="mt-1 divide-y divide-line">
          {day.logs.map(log => (
            <li key={log.id}>
              <button
                type="button"
                onClick={() => onOpen(log.id)}
                className="group block w-full rounded-md py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="truncate text-sm font-medium text-ink-900 group-hover:underline">{log.title}</span>
                  <span className="shrink-0 text-xs tabular-nums text-ink-600">{formatMinutes(log.studyMinutes)}</span>
                </span>
                {/* 한 줄 기록은 제목과 내용이 같아서 같은 문장을 두 번 보여주지 않는다 */}
                {log.content !== log.title && (
                  <span className="mt-0.5 block truncate text-sm text-ink-600">{summarize(log.content, 80)}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {(day.date === today || selected) && (
        <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => onWrite(day.date)}>
          + 이 날짜에 새 글
        </Button>
      )}
    </section>
  )
}
