import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useCreateStudyLog, useHeatmap, useStudyStats } from '@/hooks/useStudyLogs'
import { growthStage, startOfWeek, toDateKey } from '@/lib/studyLog'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import SproutIllustration from '@/components/studylog/SproutIllustration'

const WEEKLY_GOAL = 5
const MAX_LINE_LENGTH = 100 // 학습 기록 제목의 최대 길이

// 접속하자마자 한 줄로 남기는 입력과 진행도. 진행도 조회가 실패해도 입력은 할 수 있어야 한다.
export default function DailyRecordCard() {
  const today = toDateKey(new Date())
  const { data: stats } = useStudyStats()
  const { data: weekDays } = useHeatmap(startOfWeek(today), today)
  const create = useCreateStudyLog()
  const [line, setLine] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const text = line.trim()
    if (!text || create.isPending) return
    // 한 줄 기록은 같은 문장을 제목과 내용에 넣는다. 저장에 실패하면 입력값을 남긴다.
    create.mutate(
      { studyDate: today, title: text, content: text, studyMinutes: 0 },
      { onSuccess: () => setLine('') },
    )
  }

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardContent className="space-y-4 py-5">
        {(stats || weekDays) && (
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            {stats && <Growth totalDays={stats.totalWrittenDays} />}
            {weekDays && <WeekProgress writtenDays={weekDays.length} />}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            aria-label="오늘 뭐 했어요?"
            placeholder="오늘 뭐 했어요? 한 줄이면 충분해요"
            maxLength={MAX_LINE_LENGTH}
            value={line}
            onChange={e => setLine(e.target.value)}
          />
          <Button type="submit" variant="brand" disabled={create.isPending || !line.trim()}>기록</Button>
        </form>

        <div className="flex items-center justify-between gap-3 text-sm">
          <p role="status" className={create.isError ? 'text-red-500' : 'text-slate-500'}>
            {create.isError && '저장하지 못했습니다. 다시 시도해 주세요.'}
            {create.isSuccess && '기록했어요.'}
          </p>
          <Link to={`/study-logs/new?date=${today}`} className="shrink-0 font-medium text-brand-600 hover:text-brand-700">
            자세히 쓰기
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

function Growth({ totalDays }: { totalDays: number }) {
  const growth = growthStage(totalDays)
  return (
    <div className="flex items-center gap-3">
      <SproutIllustration stage={growth.stage} label={`새싹 ${growth.stage + 1}단계 ${growth.name}`} className="h-16 w-16 shrink-0" />
      <div>
        <p className="font-semibold text-slate-800">{growth.name} · 기록한 날 {totalDays}일</p>
        <p className="text-sm text-slate-500">
          {growth.nextName === null ? '활짝 피었어요' : `${growth.daysToNext}일 더 기록하면 ${growth.nextName} 단계예요`}
        </p>
      </div>
    </div>
  )
}

function WeekProgress({ writtenDays }: { writtenDays: number }) {
  return (
    <div>
      <p className="text-sm text-slate-500">
        이번 주 <span className="font-semibold tabular-nums text-slate-800">{writtenDays}/{WEEKLY_GOAL}일</span>
        {writtenDays >= WEEKLY_GOAL && <span className="ml-2 font-semibold text-brand-600">목표 달성</span>}
      </p>
      <div aria-hidden className="mt-1.5 flex gap-1.5">
        {Array.from({ length: WEEKLY_GOAL }, (_, i) => (
          <span key={i} className={cn('h-3 w-3 rounded-full', i < writtenDays ? 'bg-brand-600' : 'bg-slate-200')} />
        ))}
      </div>
    </div>
  )
}
