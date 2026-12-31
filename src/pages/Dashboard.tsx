import { useApplications, useJobSiteStats } from '@/hooks/useApplications'
import { useSchedules } from '@/hooks/useSchedules'
import { usePlans } from '@/hooks/usePlans'
import { toDateKey } from '@/lib/studyLog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import RecentApplications from '@/components/dashboard/RecentApplications'
import JobSitePassRate from '@/components/dashboard/JobSitePassRate'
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

  if (appsLoading || schedulesLoading) {
    return <div className="text-slate-500 p-8">불러오는 중...</div>
  }

  if (appsError || schedulesError) {
    return <div className="text-red-500 p-4">데이터를 불러오지 못했습니다.</div>
  }

  return (
    <div className="space-y-8 p-8">
      <h1 className="text-2xl font-bold text-slate-800">대시보드</h1>

      <DailyRecordCard />

      {/* 요약 통계 카드 */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">전체 지원</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-800">{applications.length}</p>
          </CardContent>
        </Card>

        <Card className="border-brand-100 shadow-sm bg-brand-50/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">진행 중</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-brand-600">{inProgress}건</p>
          </CardContent>
        </Card>

        <Card className="border-success-soft shadow-sm bg-success-soft/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">최종합격</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-success">{accepted}</p>
          </CardContent>
        </Card>

        <Card className="border-rose-100 shadow-sm bg-rose-50/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">불합격</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-rose-500">{rejected}</p>
          </CardContent>
        </Card>
      </div>

      {/* 오늘 계획. 이 조회만 실패해도 대시보드 나머지는 보여준다. */}
      {plansError ? (
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="py-6 text-sm text-slate-400">오늘 계획을 불러오지 못했습니다.</CardContent>
        </Card>
      ) : (
        todayPlans && <TodayPlanCard plans={todayPlans} />
      )}

      {/* 사이트별 서류 합격률. 이 통계만 실패해도 대시보드 나머지는 보여준다. */}
      {statsError ? (
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="py-6 text-sm text-slate-400">
            사이트별 서류 합격률을 불러오지 못했습니다.
          </CardContent>
        </Card>
      ) : (
        jobSiteStats && <JobSitePassRate stats={jobSiteStats} />
      )}

      <JobSiteViewRate applications={applications} />

      {/* 다가오는 일정 */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-slate-700">다가오는 일정</CardTitle>
        </CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <p className="text-slate-400 text-sm py-2">10일 이내 예정된 면접이 없습니다.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcoming.map(s => (
                <li key={s.id} className="flex items-center justify-between py-2 text-sm">
                  <span className="font-medium text-slate-700">
                    {s.title}
                    <span className="text-slate-400 font-normal ml-2">— {s.application.company.name}</span>
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {new Date(s.scheduledAt).toLocaleDateString('ko-KR')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* 최근 지원 현황 */}
      <RecentApplications applications={recent} days={RECENT_DAYS} />
    </div>
  )
}
