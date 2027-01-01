import { useState } from 'react'
import { useSchedules, useCreateSchedule } from '@/hooks/useSchedules'
import { useApplications } from '@/hooks/useApplications'
import InterviewCalendar from '@/components/schedules/InterviewCalendar'
import { upcomingSchedules } from '@/lib/schedule'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SectionCard } from '@/components/ui/section-card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import type { ScheduleType } from '@/api/types'

const TYPE_LABELS: Record<ScheduleType, string> = {
  INTERVIEW: '면접',
  DOCUMENT_SUBMISSION: '서류 제출',
  TASK: '과제',
  OTHER: '기타',
}

// 올해 일정은 연도를 빼고 보여준다.
const scheduledAtLabel = (iso: string) => {
  const date = new Date(iso)
  return date.toLocaleString('ko-KR', {
    year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function Schedules() {
  const { data: schedules = [], isLoading, isError } = useSchedules()
  const { data: applications = [] } = useApplications()
  const { mutate: createSchedule, isPending } = useCreateSchedule()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    applicationId: '',
    title: '',
    scheduledAt: '',
    type: '' as ScheduleType | '',
    address: '',
    note: '',
  })

  const sorted = upcomingSchedules(schedules, new Date())

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.applicationId || !form.type) return
    createSchedule(
      {
        applicationId: Number(form.applicationId),
        title: form.title,
        scheduledAt: form.scheduledAt + ':00',
        type: form.type as ScheduleType,
        address: form.address,
        note: form.note,
      },
      {
        onSuccess: () => {
          setOpen(false)
          setForm({ applicationId: '', title: '', scheduledAt: '', type: '', address: '', note: '' })
        },
      },
    )
  }

  const handleDialogChange = (isOpen: boolean) => {
    setOpen(isOpen)
    if (!isOpen) setForm({ applicationId: '', title: '', scheduledAt: '', type: '', address: '', note: '' })
  }

  if (isLoading) return <div className="text-sm text-ink-600">불러오는 중...</div>
  if (isError) return <div className="text-sm text-danger">데이터를 불러오지 못했습니다.</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-ink-900">일정</h1>
        <Dialog open={open} onOpenChange={handleDialogChange}>
          <DialogTrigger asChild>
            <Button variant="brand">일정 등록</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>일정 등록</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>지원 건 *</Label>
                <Select onValueChange={v => setForm(f => ({ ...f, applicationId: v }))} required>
                  <SelectTrigger>
                    <SelectValue placeholder="지원 건 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {applications.map(a => (
                      <SelectItem key={a.id} value={String(a.id)}>
                        {a.company.name} — {a.position}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">제목 *</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="scheduledAt">일시 *</Label>
                <Input
                  id="scheduledAt"
                  type="datetime-local"
                  value={form.scheduledAt}
                  onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>유형 *</Label>
                <Select onValueChange={v => setForm(f => ({ ...f, type: v as ScheduleType }))} required>
                  <SelectTrigger>
                    <SelectValue placeholder="유형 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(TYPE_LABELS) as ScheduleType[]).map(t => (
                      <SelectItem key={t} value={t}>
                        {TYPE_LABELS[t]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">장소 *</Label>
                <Input
                  id="address"
                  value={form.address}
                  onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                  required
                />
              </div>
              <Button type="submit" variant="brand" disabled={isPending || !form.applicationId || !form.type} className="w-full">
                {isPending ? '등록 중...' : '등록'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <SectionCard title="다가오는 일정">
        {sorted.length === 0 ? (
          <p className="text-sm text-ink-600">예정된 일정이 없습니다.</p>
        ) : (
          <ul aria-label="다가오는 일정" className="divide-y divide-line">
            {sorted.map(s => (
              <li
                key={s.id}
                className="flex flex-col gap-x-6 gap-y-2 py-4 text-sm first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1 break-keep">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-ink-900">{s.title}</p>
                    <Badge
                      variant="outline"
                      className={s.type === 'INTERVIEW' ? 'border-brand-100 bg-brand-100 text-brand-700' : 'border-line text-ink-600'}
                    >
                      {TYPE_LABELS[s.type]}
                    </Badge>
                  </div>
                  <p className="text-ink-600">
                    <span>{s.application.company.name}</span> · <span>{s.application.position}</span>
                  </p>
                </div>
                <div className="space-y-1 break-keep sm:shrink-0 sm:text-right">
                  <p className="font-medium text-ink-900">{scheduledAtLabel(s.scheduledAt)}</p>
                  {s.address && <p className="text-ink-600">{s.address}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <InterviewCalendar schedules={schedules} />
    </div>
  )
}
