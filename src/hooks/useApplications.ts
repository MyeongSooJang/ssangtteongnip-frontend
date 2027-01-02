import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getApplications, getApplication, getJobSiteStats,
  createApplication, deleteApplication, updateApplicationStatus, updateApplicationJobSite,
  updateApplicationDeadline, updateApplicationResumeView,
  passApplicationDocument, cancelApplicationDocumentPass,
} from '@/api/applications'
import type { ApplicationStatus, CreateApplicationRequest, JobSite, ResumeView } from '@/api/types'

export const useApplications = () =>
  useQuery({ queryKey: ['applications'], queryFn: getApplications })

// 키가 ['applications', ...]로 시작해서 지원 등록, 상태 변경, 면접 일정 등록 때 함께 갱신된다.
export const useJobSiteStats = () =>
  useQuery({ queryKey: ['applications', 'job-site-stats'], queryFn: getJobSiteStats })

export const useApplication = (id: number) =>
  useQuery({ queryKey: ['applications', id], queryFn: () => getApplication(id), enabled: !!id })

export const useCreateApplication = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateApplicationRequest) => createApplication(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['applications'] }),
  })
}

export const useDeleteApplication = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteApplication(id),
    onSuccess: (_result, id) => {
      // 없어진 지원을 다시 조회하지 않도록 목록을 갱신하기 전에 상세를 먼저 지운다.
      queryClient.removeQueries({ queryKey: ['applications', id] })
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      // 백엔드가 일정과 후기도 함께 지우므로 일정, 면접 메모, 회사 후기도 갱신한다.
      queryClient.invalidateQueries({ queryKey: ['schedules'] })
      queryClient.invalidateQueries({ queryKey: ['reviews'] })
      queryClient.invalidateQueries({ queryKey: ['companies'] })
    },
  })
}

export const useUpdateApplicationJobSite = (id: number) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (jobSite: JobSite) => updateApplicationJobSite(id, jobSite),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['applications', id] })
    },
  })
}

export const useUpdateApplicationDeadline = (id: number) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (deadline: string) => updateApplicationDeadline(id, deadline),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['applications', id] })
    },
  })
}

export const useUpdateApplicationResumeView = (id: number) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (resumeView: ResumeView) => updateApplicationResumeView(id, resumeView),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['applications', id] })
    },
  })
}

// ['applications']로 시작하는 키를 모두 갱신하므로 상세와 대시보드 합격률도 함께 바뀐다.
export const useUpdateApplicationDocumentPass = (id: number) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (passed: boolean) => (passed ? passApplicationDocument(id) : cancelApplicationDocumentPass(id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['applications'] }),
  })
}

export const useUpdateApplicationStatus = (id: number) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (status: ApplicationStatus) => updateApplicationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['applications', id] })
      // 서류합격 시 백엔드가 후기를 자동 생성하므로 후기 목록도 갱신한다
      queryClient.invalidateQueries({ queryKey: ['reviews'] })
    },
  })
}
