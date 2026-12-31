import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import DocumentPassRate from '../DocumentPassRate'
import type { JobSiteStat } from '@/api/types'

const stats: JobSiteStat[] = [
  { jobSite: 'SARAMIN', applicationCount: 10, documentPassedCount: 3, documentPassRate: 0.3 },
  { jobSite: 'WANTED', applicationCount: 4, documentPassedCount: 3, documentPassRate: 0.75 },
  { jobSite: null, applicationCount: 6, documentPassedCount: 0, documentPassRate: 0 },
]

describe('DocumentPassRate', () => {
  it('사이트를 나누지 않고 합친 합격률 하나만 보여준다', () => {
    render(<DocumentPassRate stats={stats} />)

    expect(screen.getAllByRole('meter')).toHaveLength(1)
    expect(screen.getByText('30%')).toBeInTheDocument()
    expect(screen.getByText('6/20건')).toBeInTheDocument()
    expect(screen.queryByText('Wanted')).not.toBeInTheDocument()
  })

  it('막대는 합친 합격률을 meter 값으로 노출한다', () => {
    render(<DocumentPassRate stats={stats} />)

    const meter = screen.getByRole('meter', { name: '전체 서류 합격률' })

    expect(meter).toHaveAttribute('aria-valuenow', '30')
    expect(meter).toHaveAttribute('aria-valuetext', '20건 중 6건, 30%')
  })

  it('합격이 없으면 0%로 보여준다', () => {
    render(<DocumentPassRate stats={[stats[2]]} />)

    expect(screen.getByText('0%')).toBeInTheDocument()
    expect(screen.getByText('0/6건')).toBeInTheDocument()
  })

  it('통계가 없으면 안내 문구를 보여준다', () => {
    render(<DocumentPassRate stats={[]} />)

    expect(screen.getByText('지원 내역이 없습니다.')).toBeInTheDocument()
    expect(screen.queryByRole('meter')).not.toBeInTheDocument()
  })
})
