import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import DailyRecordCard from '../DailyRecordCard'

const hooks = vi.hoisted(() => ({
  stats: {} as { data?: { totalWrittenDays: number } },
  week: {} as { data?: unknown[] },
  create: { mutate: vi.fn(), isPending: false, isError: false, isSuccess: false },
  heatmapRange: vi.fn(),
}))

vi.mock('@/hooks/useStudyLogs', () => ({
  useStudyStats: () => hooks.stats,
  useHeatmap: (from: string, to: string) => {
    hooks.heatmapRange(from, to)
    return hooks.week
  },
  useCreateStudyLog: () => hooks.create,
}))

const renderCard = () => render(<MemoryRouter><DailyRecordCard /></MemoryRouter>)
const input = () => screen.getByRole('textbox', { name: '오늘 뭐 했어요?' })

describe('DailyRecordCard', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 31))
    hooks.stats = { data: { totalWrittenDays: 19 } }
    hooks.week = { data: [{}, {}, {}] }
    hooks.create = { mutate: vi.fn(), isPending: false, isError: false, isSuccess: false }
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('누적 기록 일수로 새싹 단계와 다음 단계까지 남은 일수를 보여준다', () => {
    renderCard()

    expect(screen.getByRole('img', { name: '새싹 2단계 싹' })).toBeInTheDocument()
    expect(screen.getByText('1일 더 기록하면 쌍떡잎 단계예요')).toBeInTheDocument()
  })

  it('월요일부터 오늘까지의 기록한 날을 주 목표와 함께 보여준다', () => {
    renderCard()

    expect(hooks.heatmapRange).toHaveBeenCalledWith('2026-12-28', '2026-12-31')
    expect(screen.getByText('3/5일')).toBeInTheDocument()
    expect(screen.queryByText('목표 달성')).not.toBeInTheDocument()
  })

  it('주 목표를 채우면 달성했다고 알려준다', () => {
    hooks.week = { data: [{}, {}, {}, {}, {}] }

    renderCard()

    expect(screen.getByText('목표 달성')).toBeInTheDocument()
  })

  it('한 줄을 적고 Enter를 누르면 오늘 날짜의 학습 기록으로 저장한다', async () => {
    renderCard()

    await userEvent.type(input(), '  격리 수준 정리  {Enter}')

    expect(hooks.create.mutate).toHaveBeenCalledWith(
      { studyDate: '2026-12-31', title: '격리 수준 정리', content: '격리 수준 정리', studyMinutes: 0 },
      expect.anything(),
    )
  })

  it('공백만 적으면 저장하지 않는다', async () => {
    renderCard()

    await userEvent.type(input(), '   {Enter}')

    expect(hooks.create.mutate).not.toHaveBeenCalled()
  })

  it('저장 중에는 다시 저장하지 않는다', async () => {
    hooks.create.isPending = true
    renderCard()

    await userEvent.type(input(), '정리{Enter}')

    expect(hooks.create.mutate).not.toHaveBeenCalled()
  })

  it('저장에 성공하면 입력창을 비운다', async () => {
    hooks.create.mutate = vi.fn((_data, options) => options.onSuccess())
    renderCard()

    await userEvent.type(input(), '정리{Enter}')

    expect(input()).toHaveValue('')
  })

  it('저장에 실패하면 안내하고 입력값을 남긴다', async () => {
    hooks.create.isError = true
    renderCard()

    await userEvent.type(input(), '정리{Enter}')

    expect(screen.getByText('저장하지 못했습니다. 다시 시도해 주세요.')).toBeInTheDocument()
    expect(input()).toHaveValue('정리')
  })

  it('진행도를 불러오지 못해도 입력창은 보여준다', () => {
    hooks.stats = {}
    hooks.week = {}

    renderCard()

    expect(input()).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
