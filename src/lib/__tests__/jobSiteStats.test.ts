import { describe, it, expect } from 'vitest'
import { formatPassRate, sumDocumentPasses } from '../jobSiteStats'
import type { JobSiteStat } from '@/api/types'

const stat = (jobSite: JobSiteStat['jobSite'], applicationCount: number, documentPassedCount: number): JobSiteStat => ({
  jobSite,
  applicationCount,
  documentPassedCount,
  documentPassRate: applicationCount === 0 ? 0 : documentPassedCount / applicationCount,
})

describe('sumDocumentPasses', () => {
  it('비율의 평균이 아니라 건수를 더해 합격률을 계산한다', () => {
    const total = sumDocumentPasses([stat('WANTED', 1, 1), stat('SARAMIN', 9, 1)])

    expect(total).toEqual({ applicationCount: 10, documentPassedCount: 2, documentPassRate: 0.2 })
  })

  it('사이트를 지정하지 않은 지원도 합친다', () => {
    const total = sumDocumentPasses([stat('WANTED', 2, 1), stat(null, 2, 0)])

    expect(total).toEqual({ applicationCount: 4, documentPassedCount: 1, documentPassRate: 0.25 })
  })

  it('지원이 없으면 0이다', () => {
    expect(sumDocumentPasses([])).toEqual({ applicationCount: 0, documentPassedCount: 0, documentPassRate: 0 })
  })
})

describe('formatPassRate', () => {
  it('비율을 반올림한 퍼센트로 표기한다', () => {
    expect(formatPassRate(0.3)).toBe('30%')
    expect(formatPassRate(1 / 3)).toBe('33%')
    expect(formatPassRate(2 / 3)).toBe('67%')
  })

  it('합격이 없으면 0%, 전부 합격이면 100%로 표기한다', () => {
    expect(formatPassRate(0)).toBe('0%')
    expect(formatPassRate(1)).toBe('100%')
  })
})
