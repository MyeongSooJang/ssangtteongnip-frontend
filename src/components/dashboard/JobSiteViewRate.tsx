import DashboardCard from '@/components/dashboard/DashboardCard'
import JobSiteRateRow from '@/components/dashboard/JobSiteRateRow'
import { jobSiteLabel } from '@/lib/jobSite'
import { formatPassRate } from '@/lib/jobSiteStats'
import { summarizeResumeViews } from '@/lib/resumeViewStats'
import type { Application } from '@/api/types'

interface Props {
  applications: Application[]
}

export default function JobSiteViewRate({ applications }: Props) {
  const { total, sites } = summarizeResumeViews(applications)

  return (
    <DashboardCard
      title="사이트별 이력서 열람률"
      description="기업이 열람한 지원 건 ÷ 지원 건. 열람 여부를 알 수 없는 자사 홈페이지·기타·미지정은 제외"
      aside={
        sites.length > 0 && (
          <p className="whitespace-nowrap text-sm tabular-nums text-ink-600">
            평균 <span className="font-medium text-ink-900">{formatPassRate(total.viewRate)}</span>
            <span className="ml-2 text-xs">
              {total.viewedCount}/{total.applicationCount}건
            </span>
          </p>
        )
      }
    >
        {sites.length === 0 ? (
          <p className="text-sm text-ink-600">열람 여부를 알 수 있는 지원 내역이 없습니다.</p>
        ) : (
          <ul className="space-y-3">
            {sites.map(s => (
              <JobSiteRateRow
                key={s.jobSite}
                label={jobSiteLabel(s.jobSite)}
                rateName="이력서 열람률"
                rate={s.viewRate}
                count={s.viewedCount}
                total={s.applicationCount}
              />
            ))}
          </ul>
        )}
    </DashboardCard>
  )
}
