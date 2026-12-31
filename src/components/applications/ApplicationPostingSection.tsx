import { useState } from 'react'
import {
  useUpdateApplicationDeadline,
  useUpdateApplicationDocumentPass,
  useUpdateApplicationResumeView,
} from '@/hooks/useApplications'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { addOneMonth, resumeViewLabel } from '@/lib/application'
import type { Application, ResumeView } from '@/api/types'

export default function ApplicationPostingSection({ application }: { application: Application }) {
  const { mutate: updateDeadline, isPending: deadlinePending } = useUpdateApplicationDeadline(application.id)
  const { mutate: updateResumeView, isPending: viewPending } = useUpdateApplicationResumeView(application.id)
  const {
    mutate: updateDocumentPass,
    isPending: documentPassPending,
    isError: documentPassFailed,
  } = useUpdateApplicationDocumentPass(application.id)
  const [deadline, setDeadline] = useState(application.deadline ?? '')

  const nextView: ResumeView = application.resumeView === 'VIEWED' ? 'NOT_VIEWED' : 'VIEWED'
  const canSaveDeadline = deadline !== '' && deadline !== application.deadline
  const documentPassed = application.documentPassed ?? false
  // 면접 중이거나 최종합격한 지원은 서류 합격이 분명해 서버가 취소를 막는다.
  const documentPassFixed = application.status === 'INTERVIEW' || application.status === 'ACCEPTED'
  // 자동 불합격은 서류접수 상태이고 마감일이 있으며 서류 합격 표시가 없는 건만 대상이다.
  const pendingDeadline =
    application.status === 'RESUME_SUBMITTED' && !documentPassed ? application.deadline : null

  return (
    <div className="space-y-4 text-sm">
      <div className="space-y-1">
        <span className="text-slate-500">열람 여부</span>
        <div className="flex items-center gap-2">
          <p className="font-medium">{resumeViewLabel(application.resumeView)}</p>
          <Button
            variant="outline"
            size="sm"
            disabled={viewPending}
            onClick={() => updateResumeView(nextView)}
          >
            {nextView === 'VIEWED' ? '열람으로 표시' : '미열람으로 표시'}
          </Button>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <input
            id="document-passed"
            type="checkbox"
            className="h-4 w-4 accent-brand-600"
            checked={documentPassed}
            disabled={documentPassFixed || documentPassPending}
            onChange={(e) => updateDocumentPass(e.target.checked)}
          />
          <Label htmlFor="document-passed">서류 합격</Label>
        </div>
        <p className="text-slate-500">
          {documentPassFixed
            ? '면접 단계로 넘어간 지원은 항상 서류 합격으로 계산됩니다.'
            : '면접에서 떨어진 지원도 체크하면 서류 합격률에 반영됩니다.'}
        </p>
        {documentPassFailed && (
          <p role="alert" className="text-red-500">서류 합격 여부를 저장하지 못했습니다. 다시 시도해 주세요.</p>
        )}
      </div>

      <div className="space-y-1">
        <Label htmlFor="posting-deadline">공고 마감일</Label>
        <div className="flex items-center gap-2">
          <Input
            id="posting-deadline"
            type="date"
            className="w-48"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
          <Button
            size="sm"
            disabled={!canSaveDeadline || deadlinePending}
            onClick={() => updateDeadline(deadline)}
          >
            마감일 저장
          </Button>
        </div>
        {pendingDeadline && (
          <p className="text-slate-500">
            {addOneMonth(pendingDeadline)}까지 결과가 없으면 다음 날 오전 7시(KST)에 자동으로 불합격 처리됩니다.
          </p>
        )}
        {application.autoRejectedAt && (
          <p className="text-slate-500">
            {application.autoRejectedAt.slice(0, 10)}에 자동으로 불합격 처리되었습니다.
          </p>
        )}
      </div>
    </div>
  )
}
