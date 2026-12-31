import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import JobSiteRateRow from '@/components/dashboard/JobSiteRateRow'
import { jobSiteLabel } from '@/lib/jobSite'
import { sortByPassRate } from '@/lib/jobSiteStats'
import type { JobSiteStat } from '@/api/types'

interface Props {
  stats: JobSiteStat[]
}

export default function JobSitePassRate({ stats }: Props) {
  const rows = sortByPassRate(stats)

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-slate-700">사이트별 서류 합격률</CardTitle>
        <p className="text-xs text-slate-400">면접 일정이 잡힌 지원 건 ÷ 전체 지원 건</p>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="py-2 text-sm text-slate-400">지원 내역이 없습니다.</p>
        ) : (
          <ul className="space-y-3">
            {rows.map(s => (
              <JobSiteRateRow
                key={s.jobSite ?? 'UNSET'}
                label={s.jobSite ? jobSiteLabel(s.jobSite) : '미지정'}
                rateName="서류 합격률"
                rate={s.documentPassRate}
                count={s.documentPassedCount}
                total={s.applicationCount}
              />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
