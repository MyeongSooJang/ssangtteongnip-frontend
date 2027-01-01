import type { Profile } from '@/api/types'
import PreparationGradeBadge from '@/components/mypage/PreparationGradeBadge'
import { Card } from '@/components/ui/card'
import { calcCompleteness } from '@/lib/profile'

interface Props {
  profile: Profile
  // 준비 시작일 입력 화면으로 이동할 때 호출한다.
  onGoToStartDateInput?: () => void
}

export default function ProfileSummaryCard({ profile, onGoToStartDateInput }: Props) {
  const completeness = calcCompleteness(profile)

  return (
    <Card className="flex flex-col gap-6 rounded-xl border-line p-6 shadow-none sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-2">
        <h1 className="truncate text-2xl font-bold text-ink-900">{profile.name}</h1>
        <p className="break-words text-sm text-ink-600">
          {profile.desiredJob ? profile.desiredJob : '희망 직무를 입력해보세요'} · {profile.email}
        </p>
        <PreparationGradeBadge startDate={profile.jobSearchStartDate} onGoToInput={onGoToStartDateInput} />
      </div>
      <div className="space-y-2 sm:w-56 sm:shrink-0">
        <div className="flex items-center justify-between text-sm">
          <span className="text-ink-600">프로필 완성도</span>
          <span className="font-medium text-ink-900">{completeness}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="프로필 완성도"
          aria-valuenow={completeness}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 overflow-hidden rounded-full bg-surface"
        >
          <div className="h-full rounded-full bg-brand-500" style={{ width: `${completeness}%` }} />
        </div>
      </div>
    </Card>
  )
}
