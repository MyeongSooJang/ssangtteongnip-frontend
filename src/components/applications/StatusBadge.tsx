import { STATUS_LABELS } from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ApplicationStatus } from '@/api/types'

// 불합격은 오류가 아니라 끝난 상태이므로 빨강 대신 회색으로 둔다.
const STATUS_COLORS: Record<ApplicationStatus, string> = {
  RESUME_SUBMITTED: 'border-line bg-white text-ink-900',
  INTERVIEW: 'border-transparent bg-brand-100 text-brand-700',
  ACCEPTED: 'border-transparent bg-success-soft text-success-strong',
  REJECTED: 'border-transparent bg-surface text-ink-600',
}

export default function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span className={cn('whitespace-nowrap rounded-full border px-2 py-1 text-xs font-medium', STATUS_COLORS[status])}>
      {STATUS_LABELS[status]}
    </span>
  )
}
