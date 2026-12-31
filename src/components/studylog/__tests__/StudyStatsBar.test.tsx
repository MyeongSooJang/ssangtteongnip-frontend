import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import StudyStatsBar from '../StudyStatsBar'

describe('StudyStatsBar', () => {
  const stats = { currentStreak: 5, longestStreak: 21, monthWrittenDays: 9, todayMinutes: 200, totalWrittenDays: 25 }

  it('기록한 날, 현재 연속, 최장 연속, 이번 달 작성일, 오늘 공부 시간을 보여준다', () => {
    render(<StudyStatsBar stats={stats} />)

    for (const text of ['기록한 날', '25일', '현재 연속', '5일', '21일', '9일', '3시간 20분']) {
      expect(screen.getByText(text)).toBeInTheDocument()
    }
  })

  it('연속이 끊겨도 새싹은 누적 기록 일수의 단계를 유지한다', () => {
    render(<StudyStatsBar stats={{ ...stats, currentStreak: 0 }} />)

    expect(screen.getByRole('img', { name: '새싹 3단계 쌍떡잎, 기록한 날 25일' })).toBeInTheDocument()
    expect(screen.getByText('5일 더 기록하면 본잎 단계예요')).toBeInTheDocument()
  })

  it('기록이 하나도 없으면 새싹이 돋는다는 문구와 씨앗을 보여준다', () => {
    render(<StudyStatsBar stats={{ ...stats, totalWrittenDays: 0 }} />)

    expect(screen.getByText('오늘 기록하면 새싹이 돋아요')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '새싹 1단계 씨앗' })).toBeInTheDocument()
  })

  it('마지막 단계에서는 다음 단계 대신 활짝 피었다고 알려준다', () => {
    render(<StudyStatsBar stats={{ ...stats, totalWrittenDays: 50 }} />)

    expect(screen.getByRole('img', { name: '새싹 6단계 꽃, 기록한 날 50일' })).toBeInTheDocument()
    expect(screen.getByText('활짝 피었어요')).toBeInTheDocument()
  })
})
