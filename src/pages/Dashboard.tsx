import { useApplications, useJobSiteStats } from '@/hooks/useApplications'
import { useSchedules } from '@/hooks/useSchedules'
import { usePlans } from '@/hooks/usePlans'
import { toDateKey } from '@/lib/studyLog'
import { Card } from '@/components/ui/card'
import DashboardCard from '@/components/dashboard/DashboardCard'
import RecentApplications from '@/components/dashboard/RecentApplications'
import DocumentPassRate from '@/components/dashboard/DocumentPassRate'
import JobSiteViewRate from '@/components/dashboard/JobSiteViewRate'
import TodayPlanCard from '@/components/dashboard/TodayPlanCard'
import DailyRecordCard from '@/components/dashboard/DailyRecordCard'
import { recentApplications, RECENT_DAYS } from '@/lib/recentApplications'
import { upcomingInterviews } from '@/lib/schedule'

const UPCOMING_DAYS = 10

export default function Dashboard() {
  const { data: applications = [], isLoading: appsLoading, isError: appsError } = useApplications()
  const { data: schedules = [], isLoading: schedulesLoading, isError: schedulesError } = useSchedules()
  const { data: jobSiteStats, isError: statsError } = useJobSiteStats()
  const todayKey = toDateKey(new Date())
  const { data: todayPlans, isError: plansError } = usePlans(todayKey, todayKey)

  const accepted = applications.filter(a => a.status === 'ACCEPTED').length
  const rejected = applications.filter(a => a.status === 'REJECTED').length
  const inProgress = applications.length - accepted - rejected

  const now = new Date()
  const upcoming = upcomingInterviews(schedules, now, UPCOMING_DAYS)
  const recent = recentApplications(applications, now, RECENT_DAYS)

  const summary = [
    { label: '전체 지원', count: applications.length },
    { label: '진행 중', count: inProgress },
    { label: '최종합격', count: accepted },
    { label: '불합격', count: rejected },
  ]

  if (appsLoading || schedulesLoading) {
    return <div className="text-sm text-ink-600">불러오는 중...</div>
  }

  if (appsError || schedulesError) {
    return <div className="text-sm text-danger">데이터를 불러오지 못했습니다.</div>
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-ink-900">대시보드</h1>

      {/* 위에서부터 오늘 할 일, 지원 요약, 지난 결과 순서로 둔다. */}
      <DailyRecordCard />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 이 조회만 실패해도 대시보드 나머지는 보여준다. */}
        {plansError ? (
          <LoadErrorCard>오늘 계획을 불러오지 못했습니다.</LoadErrorCard>
        ) : (
          todayPlans && <TodayPlanCard plans={todayPlans} />
        )}

        <DashboardCard title="다가오는 일정">
          {upcoming.length === 0 ? (
            <p className="text-sm text-ink-600">{UPCOMING_DAYS}일 이내 예정된 면접이 없습니다.</p>
          ) : (
            <ul className="divide-y divide-line">
              {upcoming.map(s => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-3 text-sm first:pt-0 last:pb-0">
                  <div className="min-w-0 break-keep">
                    <p className="font-medium text-ink-900">{s.application.company.name}</p>
                    <p className="text-ink-600">{s.title}</p>
                  </div>
                  <span className="whitespace-nowrap tabular-nums text-ink-600">
                    {new Date(s.scheduledAt).toLocaleDateString('ko-KR')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </DashboardCard>
      </div>

      <Card className="rounded-xl border-line p-6 shadow-none">
        <dl className="grid grid-cols-2 gap-6 text-center sm:grid-cols-4">
          {summary.map(({ label, count }) => (
            <div key={label}>
              <dt className="text-sm text-ink-600">{label}</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-ink-900">{count}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentApplications applications={recent} days={RECENT_DAYS} />

        <div className="space-y-6">
          {/* 이 통계만 실패해도 대시보드 나머지는 보여준다. */}
          {statsError ? (
            <LoadErrorCard>서류 합격률을 불러오지 못했습니다.</LoadErrorCard>
          ) : (
            jobSiteStats && <DocumentPassRate stats={jobSiteStats} />
          )}
          <JobSiteViewRate applications={applications} />
        </div>
      </div>
    </div>
  )
}

function LoadErrorCard({ children }: { children: string }) {
  return <Card className="rounded-xl border-line p-6 text-sm text-danger shadow-none">{children}</Card>
}
