import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import JobSiteViewRate from '../JobSiteViewRate'
import type { Application } from '@/api/types'

const applications = [
  { jobSite: 'SARAMIN', resumeView: 'VIEWED' },
  { jobSite: 'SARAMIN', resumeView: 'NOT_VIEWED' },
  { jobSite: 'SARAMIN', resumeView: 'NOT_VIEWED' },
  { jobSite: 'WANTED', resumeView: 'VIEWED' },
] as Application[]

describe('JobSiteViewRate', () => {
  it('사이트마다 열람률과 열람 건수를 보여준다', () => {
    render(<JobSiteViewRate applications={applications} />)

    const rows = screen.getAllByRole('listitem')

    expect(rows).toHaveLength(2)
    expect(rows[0]).toHaveTextContent('Wanted100%1/1건')
    expect(rows[1]).toHaveTextContent('사람인33%1/3건')
    expect(screen.getByRole('meter', { name: '사람인 이력서 열람률' })).toHaveAttribute('aria-valuenow', '33')
  })

  it('전체 건수로 계산한 평균 열람률을 보여준다', () => {
    render(<JobSiteViewRate applications={applications} />)

    expect(screen.getByText(/^평균/)).toHaveTextContent('평균 50%2/4건')
  })

  it('열람 여부를 알 수 있는 지원이 없으면 평균 대신 안내 문구를 보여준다', () => {
    render(<JobSiteViewRate applications={[{ jobSite: 'OTHER' } as Application]} />)

    expect(screen.getByText('열람 여부를 알 수 있는 지원 내역이 없습니다.')).toBeInTheDocument()
    expect(screen.queryByText(/^평균/)).not.toBeInTheDocument()
  })
})
