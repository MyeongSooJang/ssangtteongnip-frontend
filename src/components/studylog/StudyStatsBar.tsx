import type { StudyStats } from '@/api/types'
import { formatMinutes, growthStage } from '@/lib/studyLog'
import SproutIllustration from './SproutIllustration'

// 가장 앞에는 쉬어도 줄지 않는 누적 기록 일수와 새싹을 둔다. 나머지는 같은 카드 안에서 한 단계 작게 보여준다.
export default function StudyStatsBar({ stats }: { stats: StudyStats }) {
  const secondary = [
    { label: '현재 연속', value: `${stats.currentStreak}일` },
    { label: '최장 연속', value: `${stats.longestStreak}일` },
    { label: '이번 달 작성', value: `${stats.monthWrittenDays}일` },
    { label: '오늘 공부 시간', value: formatMinutes(stats.todayMinutes) },
  ]
  const growth = growthStage(stats.totalWrittenDays)
  const stageLabel = `새싹 ${growth.stage + 1}단계 ${growth.name}`
  const sproutLabel = stats.totalWrittenDays > 0 ? `${stageLabel}, 기록한 날 ${stats.totalWrittenDays}일` : stageLabel
  const hint =
    growth.nextName === null || growth.daysToNext === null
      ? '활짝 피었어요'
      : `${growth.daysToNext}일 더 기록하면 ${growth.nextName} 단계예요`

  return (
    <div className="flex flex-col gap-6 rounded-xl border border-line bg-white p-6 xl:flex-row xl:items-center">
      <div className="flex items-center gap-4 xl:flex-1">
        {/* 그림 높이가 카드 높이를 정해서, 기록이 0일이든 아니든 카드 크기가 같다 */}
        <SproutIllustration stage={growth.stage} label={sproutLabel} className="h-[5.5rem] w-[5.5rem] shrink-0" />
        <div className="min-w-0">
          <p className="text-sm text-ink-600">기록한 날</p>
          {stats.totalWrittenDays > 0 ? (
            <>
              <p className="mt-1 text-2xl font-bold tabular-nums text-ink-900">{stats.totalWrittenDays}일</p>
              <p className="mt-1 text-xs text-ink-600">
                <span className="font-medium text-ink-900">{growth.name}</span>
                <span aria-hidden> · </span>
                <span>{hint}</span>
              </p>
            </>
          ) : (
            <p className="mt-1 text-base font-semibold text-ink-900">오늘 기록하면 새싹이 돋아요</p>
          )}
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-10 gap-y-4 border-t border-line pt-6 sm:grid-cols-4 xl:border-t-0 xl:pt-0">
        {secondary.map(({ label, value }) => (
          <div key={label}>
            <dt className="whitespace-nowrap text-sm text-ink-600">{label}</dt>
            <dd className="mt-1 whitespace-nowrap text-base font-semibold tabular-nums text-ink-900">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
