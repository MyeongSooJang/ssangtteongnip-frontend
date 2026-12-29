import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import IndustryEditor from '../IndustryEditor'

const mutate = vi.fn()
const state = { isPending: false, isError: false }

vi.mock('@/hooks/useCompanies', () => ({
  useUpdateCompanyIndustry: () => ({ mutate, reset: vi.fn(), ...state }),
}))

beforeEach(() => {
  mutate.mockReset()
  state.isError = false
})

const openEditor = async (industry: string | null) => {
  render(<IndustryEditor companyId={1} industry={industry} />)
  await userEvent.click(screen.getByRole('button', { name: '업종 수정' }))
  return screen.getByRole('textbox', { name: '업종' })
}

describe('IndustryEditor', () => {
  it('업종이 없으면 미등록으로 보여 준다', () => {
    render(<IndustryEditor companyId={1} industry={null} />)

    expect(screen.getByText('업종 미등록')).toBeInTheDocument()
  })

  it('고친 업종을 저장한다', async () => {
    const input = await openEditor('정보 제공업')

    await userEvent.clear(input)
    await userEvent.type(input, '메신저 운영')
    await userEvent.click(screen.getByRole('button', { name: '저장' }))

    expect(mutate).toHaveBeenCalledWith('메신저 운영', expect.anything())
  })

  it('취소하면 저장하지 않고 기존 업종을 보여 준다', async () => {
    const input = await openEditor('정보 제공업')

    await userEvent.type(input, ' 추가')
    await userEvent.click(screen.getByRole('button', { name: '취소' }))

    expect(mutate).not.toHaveBeenCalled()
    expect(screen.getByText('정보 제공업')).toBeInTheDocument()
  })

  it('저장에 실패하면 알려 준다', async () => {
    state.isError = true

    await openEditor('정보 제공업')

    expect(screen.getByText('업종을 저장하지 못했습니다.')).toBeInTheDocument()
  })
})
