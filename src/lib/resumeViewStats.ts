import type { Application, JobSite } from '@/api/types'

export interface ResumeViewStat {
  applicationCount: number
  viewedCount: number
  // 0.0 ~ 1.0
  viewRate: number
}

export interface JobSiteViewStat extends ResumeViewStat {
  jobSite: JobSite
}

// 열람 여부를 알려 주는 구직 사이트. 나머지는 열람해도 알 수 없어 항상 미열람으로 남으므로 비율에서 뺀다.
const VIEW_TRACKING_SITES: JobSite[] = ['JOBKOREA', 'SARAMIN', 'GROUPBY', 'WANTED']

const summarize = (applications: Application[]): ResumeViewStat => {
  const applicationCount = applications.length
  const viewedCount = applications.filter(a => a.resumeView === 'VIEWED').length
  return { applicationCount, viewedCount, viewRate: applicationCount === 0 ? 0 : viewedCount / applicationCount }
}

// 열람률이 높은 사이트부터. 비율이 같으면 지원 수가 많은 사이트를 앞에 둔다. 지원이 없는 사이트는 뺀다.
export const summarizeResumeViews = (applications: Application[]): { total: ResumeViewStat; sites: JobSiteViewStat[] } => {
  const sites = VIEW_TRACKING_SITES
    .map(jobSite => ({ jobSite, ...summarize(applications.filter(a => a.jobSite === jobSite)) }))
    .filter(s => s.applicationCount > 0)
    .sort((a, b) => b.viewRate - a.viewRate || b.applicationCount - a.applicationCount)
  const tracked = applications.filter(a => a.jobSite && VIEW_TRACKING_SITES.includes(a.jobSite))
  return { total: summarize(tracked), sites }
}
