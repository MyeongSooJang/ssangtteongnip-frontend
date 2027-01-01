import DashboardCard from '@/components/dashboard/DashboardCard'
import JobSiteRateRow from '@/components/dashboard/JobSiteRateRow'
import { sumDocumentPasses } from '@/lib/jobSiteStats'
import type { JobSiteStat } from '@/api/types'

interface Props {
  stats: JobSiteStat[]
}

export default function DocumentPassRate({ stats }: Props) {
  const total = sumDocumentPasses(stats)

  return (
    <DashboardCard title="서류 합격률" description="서류 합격한 지원 건 ÷ 전체 지원 건">
        {total.applicationCount === 0 ? (
          <p className="text-sm text-ink-600">지원 내역이 없습니다.</p>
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
    </DashboardCard>
  )
}
