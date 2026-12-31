import type { JobSiteStat } from '@/api/types'

// 모든 사이트(미지정 포함)를 합친 서류 합격률. 지원 수가 적은 사이트가 크게 반영되지 않도록 비율이 아니라 건수를 더해 계산한다.
export const sumDocumentPasses = (stats: JobSiteStat[]): Omit<JobSiteStat, 'jobSite'> => {
  const applicationCount = stats.reduce((sum, s) => sum + s.applicationCount, 0)
  const documentPassedCount = stats.reduce((sum, s) => sum + s.documentPassedCount, 0)
  const documentPassRate = applicationCount === 0 ? 0 : documentPassedCount / applicationCount
  return { applicationCount, documentPassedCount, documentPassRate }
}

export const formatPassRate = (rate: number): string => `${Math.round(rate * 100)}%`
