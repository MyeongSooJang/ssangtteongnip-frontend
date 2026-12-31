import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import JobSiteRateRow from '@/components/dashboard/JobSiteRateRow'
import { sumDocumentPasses } from '@/lib/jobSiteStats'
import type { JobSiteStat } from '@/api/types'

interface Props {
  stats: JobSiteStat[]
}

export default function DocumentPassRate({ stats }: Props) {
  const total = sumDocumentPasses(stats)

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-slate-700">서류 합격률</CardTitle>
        <p className="text-xs text-slate-400">서류 합격한 지원 건 ÷ 전체 지원 건</p>
      </CardHeader>
      <CardContent>
        {total.applicationCount === 0 ? (
          <p className="py-2 text-sm text-slate-400">지원 내역이 없습니다.</p>
        ) : (
          <ul>
            <JobSiteRateRow
              label="전체"
              rateName="서류 합격률"
              rate={total.documentPassRate}
              count={total.documentPassedCount}
              total={total.applicationCount}
            />
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
