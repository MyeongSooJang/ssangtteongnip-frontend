import { describe, it, expect, vi, beforeEach } from 'vitest'
import { apiClient } from '@/lib/axios'
import {
  cancelApplicationDocumentPass,
  createApplication,
  deleteApplication,
  getJobSiteStats,
  passApplicationDocument,
  updateApplicationDeadline,
  updateApplicationJobSite,
  updateApplicationResumeView,
} from '@/api/applications'

vi.mock('@/lib/axios', () => ({
  apiClient: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}))

describe('applications API', () => {
  beforeEach(() => vi.clearAllMocks())

  it('createApplication: 지원 사이트를 요청 본문에 담아 POST /api/applications를 호출한다', async () => {
    const req = { companyId: 1, position: '백엔드', appliedDate: '2026-11-01', jobSite: 'SARAMIN' as const }
    vi.mocked(apiClient.post).mockResolvedValue({ data: { success: true, data: { id: 1 } } })

    const result = await createApplication(req)

    expect(apiClient.post).toHaveBeenCalledWith('/api/applications', req)
    expect(result).toEqual({ id: 1 })
  })

  it('updateApplicationJobSite: PATCH /api/applications/{id}/job-site에 jobSite를 보낸다', async () => {
    vi.mocked(apiClient.patch).mockResolvedValue({ data: { success: true, data: { id: 7, jobSite: 'WANTED' } } })

    const result = await updateApplicationJobSite(7, 'WANTED')

    expect(apiClient.patch).toHaveBeenCalledWith('/api/applications/7/job-site', { jobSite: 'WANTED' })
    expect(result.jobSite).toBe('WANTED')
  })

  it('getJobSiteStats: GET /api/applications/stats/job-site를 호출하고 응답 본문을 돌려준다', async () => {
    const stats = [
      { jobSite: 'SARAMIN', applicationCount: 10, documentPassedCount: 3, documentPassRate: 0.3 },
    ]
    vi.mocked(apiClient.get).mockResolvedValue({ data: { success: true, data: stats } })

    const result = await getJobSiteStats()

    expect(apiClient.get).toHaveBeenCalledWith('/api/applications/stats/job-site')
    expect(result).toEqual(stats)
  })

  it('passApplicationDocument: POST /api/applications/{id}/document-pass를 호출한다', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({ data: { success: true, data: { id: 7, documentPassed: true } } })

    const result = await passApplicationDocument(7)

    expect(apiClient.post).toHaveBeenCalledWith('/api/applications/7/document-pass')
    expect(result.documentPassed).toBe(true)
  })

  it('cancelApplicationDocumentPass: DELETE /api/applications/{id}/document-pass를 호출한다', async () => {
    vi.mocked(apiClient.delete).mockResolvedValue({ data: { success: true, data: { id: 7, documentPassed: false } } })

    const result = await cancelApplicationDocumentPass(7)

    expect(apiClient.delete).toHaveBeenCalledWith('/api/applications/7/document-pass')
    expect(result.documentPassed).toBe(false)
  })

  it('deleteApplication: DELETE /api/applications/{id}를 호출한다', async () => {
    vi.mocked(apiClient.delete).mockResolvedValue({ data: { success: true, data: null } })

    await deleteApplication(7)

    expect(apiClient.delete).toHaveBeenCalledWith('/api/applications/7')
  })

  it('createApplication: 마감일이 있으면 요청 본문에 함께 담는다', async () => {
    const req = { companyId: 1, position: '백엔드', appliedDate: '2026-11-01', jobSite: 'SARAMIN' as const, deadline: '2026-11-30' }
    vi.mocked(apiClient.post).mockResolvedValue({ data: { success: true, data: { id: 1 } } })

    const result = await createApplication(req)

    expect(apiClient.post).toHaveBeenCalledWith('/api/applications', req)
    expect(result).toEqual({ id: 1 })
  })

  it('updateApplicationDeadline: PATCH /api/applications/{id}/deadline에 deadline을 보낸다', async () => {
    vi.mocked(apiClient.patch).mockResolvedValue({ data: { success: true, data: { id: 7, deadline: '2026-11-30' } } })

    const result = await updateApplicationDeadline(7, '2026-11-30')

    expect(apiClient.patch).toHaveBeenCalledWith('/api/applications/7/deadline', { deadline: '2026-11-30' })
    expect(result.deadline).toBe('2026-11-30')
  })

  it('updateApplicationResumeView: PATCH /api/applications/{id}/resume-view에 resumeView를 보낸다', async () => {
    vi.mocked(apiClient.patch).mockResolvedValue({ data: { success: true, data: { id: 7, resumeView: 'VIEWED' } } })

    const result = await updateApplicationResumeView(7, 'VIEWED')

    expect(apiClient.patch).toHaveBeenCalledWith('/api/applications/7/resume-view', { resumeView: 'VIEWED' })
    expect(result.resumeView).toBe('VIEWED')
  })
})
