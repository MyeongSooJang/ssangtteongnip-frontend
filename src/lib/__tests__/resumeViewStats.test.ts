import { describe, it, expect } from 'vitest'
import { summarizeResumeViews } from '../resumeViewStats'
import type { Application, JobSite, ResumeView } from '@/api/types'

const application = (jobSite: JobSite | null, resumeView?: ResumeView) => ({ jobSite, resumeView }) as Application

describe('summarizeResumeViews', () => {
  it('사이트별 열람 건수와 비율을 열람률이 높은 순서로 돌려준다', () => {
    const { sites } = summarizeResumeViews([
      application('SARAMIN', 'VIEWED'),
      application('SARAMIN', 'NOT_VIEWED'),
      application('WANTED', 'VIEWED'),
    ])

    expect(sites).toEqual([
      { jobSite: 'WANTED', applicationCount: 1, viewedCount: 1, viewRate: 1 },
      { jobSite: 'SARAMIN', applicationCount: 2, viewedCount: 1, viewRate: 0.5 },
    ])
  })

  it('열람률이 같으면 지원 수가 많은 사이트를 앞에 둔다', () => {
    const { sites } = summarizeResumeViews([
      application('JOBKOREA', 'VIEWED'),
      application('WANTED', 'VIEWED'),
      application('WANTED', 'VIEWED'),
    ])

    expect(sites.map(s => s.jobSite)).toEqual(['WANTED', 'JOBKOREA'])
  })

  it('평균은 사이트 비율의 평균이 아니라 전체 건수로 계산한다', () => {
    const { total } = summarizeResumeViews([
      application('WANTED', 'VIEWED'),
      application('SARAMIN', 'VIEWED'),
      application('SARAMIN', 'NOT_VIEWED'),
      application('SARAMIN', 'NOT_VIEWED'),
    ])

    expect(total).toEqual({ applicationCount: 4, viewedCount: 2, viewRate: 0.5 })
  })

  it('열람 여부를 알 수 없는 지원은 사이트 목록과 평균에서 뺀다', () => {
    const { total, sites } = summarizeResumeViews([
      application('SARAMIN', 'VIEWED'),
      application('COMPANY_WEBSITE', 'NOT_VIEWED'),
      application('OTHER', 'NOT_VIEWED'),
      application(null, 'NOT_VIEWED'),
    ])

    expect(sites.map(s => s.jobSite)).toEqual(['SARAMIN'])
    expect(total).toEqual({ applicationCount: 1, viewedCount: 1, viewRate: 1 })
  })

  it('열람 값이 없는 지원은 미열람으로 센다', () => {
    expect(summarizeResumeViews([application('SARAMIN')]).total).toEqual({
      applicationCount: 1, viewedCount: 0, viewRate: 0,
    })
  })

  it('지원이 없으면 비율은 0이고 사이트 목록은 비어 있다', () => {
    expect(summarizeResumeViews([])).toEqual({
      total: { applicationCount: 0, viewedCount: 0, viewRate: 0 }, sites: [],
    })
  })
})
