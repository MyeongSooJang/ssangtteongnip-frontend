import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import {
  useApplication,
  useUpdateApplicationJobSite,
  useUpdateApplicationStatus,
} from '@/hooks/useApplications'
import InterviewMemo from '@/components/reviews/InterviewMemo'
import StatusBadge from '@/components/applications/StatusBadge'
import DetailRow from '@/components/applications/DetailRow'
import ApplicationPostingSection from '@/components/applications/ApplicationPostingSection'
import DeleteApplicationButton from '@/components/applications/DeleteApplicationButton'
import PassScheduleDialog from '@/components/schedules/PassScheduleDialog'
import { Button } from '@/components/ui/button'
import { SectionCard } from '@/components/ui/section-card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ACTION_LABELS, NEXT_STATUSES } from '@/lib/status'
import { JOB_SITES, JOB_SITE_LABELS } from '@/lib/jobSite'
import type { JobSite } from '@/api/types'

export default function ApplicationDetail() {
  const { id } = useParams<{ id: string }>()
  const appId = Number(id)
  const { data: application, isLoading } = useApplication(appId)
  const { mutate: updateStatus, isPending: updating } = useUpdateApplicationStatus(appId)
  const { mutate: updateJobSite, isPending: updatingJobSite } = useUpdateApplicationJobSite(appId)
  const [scheduleOpen, setScheduleOpen] = useState(false)

  if (isLoading) return <div className="text-sm text-ink-600">불러오는 중...</div>
  // 이미 보여주던 내용이 있으면 다시 불러오기에 실패해도 화면을 유지한다.
  if (!application) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-sm text-danger">지원 내역을 불러오지 못했습니다.</p>
        <Link to="/applications" className="text-sm font-medium text-brand-700 hover:underline">지원 현황으로</Link>
      </div>
    )
  }

  const nextStatuses = NEXT_STATUSES[application.status]

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <Link to="/applications" className="inline-flex items-center gap-1 text-sm text-ink-600 hover:underline">
            <ChevronLeft size={16} aria-hidden /> 지원 현황
          </Link>
          <div className="-mr-3">
            <DeleteApplicationButton key={application.id} applicationId={application.id} companyName={application.company.name} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 space-y-1 break-keep">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-ink-900">{application.company.name}</h1>
              <StatusBadge status={application.status} />
            </div>
            <p className="text-sm text-ink-600">
              <span>{application.position}</span> · <span>{application.appliedDate} 지원</span>
            </p>
          </div>

          {nextStatuses.length > 0 && (
            <div role="group" aria-label="상태 변경" className="flex gap-2">
              {nextStatuses.map(s => (
                <Button
                  key={s}
                  variant={s === 'REJECTED' ? 'outline' : 'brand'}
                  disabled={updating}
                  onClick={() => (s === 'INTERVIEW' ? setScheduleOpen(true) : updateStatus(s))}
                >
                  {ACTION_LABELS[s]}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>

      <SectionCard title="지원 정보">
        <div className="divide-y divide-line">
          <DetailRow label="지원 사이트">
            <Select
              value={application.jobSite ?? ''}
              onValueChange={(v) => updateJobSite(v as JobSite)}
              disabled={updatingJobSite}
            >
              <SelectTrigger aria-label="지원 사이트" className="h-9 w-40">
                <SelectValue placeholder="미지정" />
              </SelectTrigger>
              <SelectContent>
                {JOB_SITES.map((site) => (
                  <SelectItem key={site} value={site}>
                    {JOB_SITE_LABELS[site]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </DetailRow>
          <ApplicationPostingSection key={application.id} application={application} />
        </div>
      </SectionCard>

      <InterviewMemo applicationId={appId} />

      {scheduleOpen && (
        <PassScheduleDialog
          applicationId={appId}
          companyName={application.company.name}
          onClose={() => setScheduleOpen(false)}
        />
      )}
    </div>
  )
}
