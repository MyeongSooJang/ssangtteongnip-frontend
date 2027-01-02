import { renderHook, act } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { deleteApplication, getApplication } from '@/api/applications'
import { useApplication, useDeleteApplication } from '../useApplications'

vi.mock('@/api/applications', () => ({
  deleteApplication: vi.fn(),
  getApplication: vi.fn(),
}))

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, wrapper }
}

describe('useDeleteApplication', () => {
  beforeEach(() => vi.clearAllMocks())

  it('지원을 삭제하면 함께 지워진 일정과 면접 메모, 회사 후기까지 갱신한다', async () => {
    vi.mocked(deleteApplication).mockResolvedValue(undefined)
    const { queryClient, wrapper } = setup()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    const { result } = renderHook(() => useDeleteApplication(), { wrapper })

    await act(() => result.current.mutateAsync(7))

    expect(deleteApplication).toHaveBeenCalledWith(7)
    expect(invalidate.mock.calls.map(([filters]) => filters?.queryKey)).toEqual([
      ['applications'], ['schedules'], ['reviews'], ['companies'],
    ])
  })

  it('열려 있던 상세는 캐시에서 지우고, 없어진 지원을 다시 조회하지 않는다', async () => {
    vi.mocked(deleteApplication).mockResolvedValue(undefined)
    vi.mocked(getApplication).mockResolvedValue({ id: 7 } as never)
    const { queryClient, wrapper } = setup()
    const detail = renderHook(() => useApplication(7), { wrapper })
    await vi.waitFor(() => expect(detail.result.current.data).toBeDefined())
    const { result } = renderHook(() => useDeleteApplication(), { wrapper })

    await act(() => result.current.mutateAsync(7))

    expect(getApplication).toHaveBeenCalledTimes(1)
    expect(queryClient.getQueryData(['applications', 7])).toBeUndefined()
  })
})
