import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-baseline justify-between gap-3">
          <CardTitle className="text-base font-semibold text-slate-700">사이트별 이력서 열람률</CardTitle>
          {sites.length > 0 && (
            <p className="text-sm tabular-nums text-slate-500">
              평균 <span className="font-semibold text-brand-600">{formatPassRate(total.viewRate)}</span>
              <span className="ml-2 text-xs text-slate-400">
                {total.viewedCount}/{total.applicationCount}건
              </span>
            </p>
          )}
        </div>
        <p className="text-xs text-slate-400">
          기업이 열람한 지원 건 ÷ 지원 건. 열람 여부를 알 수 없는 자사 홈페이지·기타·미지정은 제외
        </p>
      </CardHeader>
      <CardContent>
        {sites.length === 0 ? (
          <p className="py-2 text-sm text-slate-400">열람 여부를 알 수 있는 지원 내역이 없습니다.</p>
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
      </CardContent>
    </Card>
  )
}
