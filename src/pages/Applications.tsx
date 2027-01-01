import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApplications, useCreateApplication, useUpdateApplicationStatus } from '@/hooks/useApplications'
import CompanyCombobox from '@/components/applications/CompanyCombobox'
import { resolveCompanyId, type CompanySelection } from '@/lib/resolveCompany'
import PassScheduleDialog from '@/components/schedules/PassScheduleDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ACTION_LABELS, NEXT_STATUSES, STATUS_LABELS } from '@/lib/status'
import {
  JOB_SITES,
  JOB_SITE_FILTER_OPTIONS,
  JOB_SITE_LABELS,
  jobSiteLabel,
  matchesJobSite,
  type JobSiteFilter,
} from '@/lib/jobSite'
import { resumeViewLabel } from '@/lib/application'
import { SearchInput } from '@/components/ui/search-input'
import { Pagination } from '@/components/ui/pagination'
import { clampPage, paginate, totalPages } from '@/lib/pagination'
import { cn } from '@/lib/utils'
import type { ApplicationStatus, JobSite } from '@/api/types'

// 불합격은 오류가 아니라 끝난 상태이므로 빨강 대신 회색으로 둔다.
const STATUS_COLORS: Record<ApplicationStatus, string> = {
  RESUME_SUBMITTED: 'border-line bg-white text-ink-900',
  INTERVIEW: 'border-transparent bg-brand-100 text-brand-700',
  ACCEPTED: 'border-transparent bg-success-soft text-success-strong',
  REJECTED: 'border-transparent bg-surface text-ink-600',
}

function StatusBadge({ status, isAutoRejected }: { status: ApplicationStatus; isAutoRejected: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1 whitespace-nowrap">
      <span className={cn('rounded-full border px-2 py-1 text-xs font-medium', STATUS_COLORS[status])}>
        {STATUS_LABELS[status]}
      </span>
      {isAutoRejected && (
        <span title="공고 마감일 + 1달이 지나 자동으로 불합격 처리되었습니다" className="text-xs text-ink-600">
          자동
        </span>
      )}
    </div>
  )
}

function StatusActions({
  id,
  status,
  onPassed,
}: {
  id: number
  status: ApplicationStatus
  onPassed: () => void
}) {
  const { mutate: updateStatus, isPending } = useUpdateApplicationStatus(id)

  return (
    <div className="flex flex-col items-center whitespace-nowrap sm:flex-row sm:justify-center">
      {NEXT_STATUSES[status].map((s) => (
        <Button
          key={s}
          variant="ghost"
          size="sm"
          className={s === 'REJECTED' ? 'text-ink-600' : 'text-brand-700 hover:text-brand-700'}
          disabled={isPending}
          onClick={() => (s === 'INTERVIEW' ? onPassed() : updateStatus(s))}
        >
          {ACTION_LABELS[s]}
        </Button>
      ))}
    </div>
  )
}

const FILTER_OPTIONS: Array<ApplicationStatus | 'ALL'> = [
  'ALL',
  'RESUME_SUBMITTED',
  'INTERVIEW',
  'ACCEPTED',
  'REJECTED',
]

const PAGE_SIZE = 10

const WIDE_ONLY = 'hidden whitespace-nowrap text-ink-600 lg:table-cell'
const WIDEST_ONLY = 'hidden whitespace-nowrap text-ink-600 xl:table-cell'

const EMPTY_FORM = { position: '', appliedDate: '', jobSite: '' as JobSite | '', deadline: '' }

export default function Applications() {
  const { data: applications = [], isLoading, isError } = useApplications()
  const { mutate: createApplication, isPending } = useCreateApplication()

  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState<ApplicationStatus | 'ALL'>('ALL')
  const [siteFilter, setSiteFilter] = useState<JobSiteFilter>('ALL')
  const [passed, setPassed] = useState<{ id: number; companyName: string } | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [company, setCompany] = useState<CompanySelection | null>(null)
  const [resolving, setResolving] = useState(false)
  const [submitError, setSubmitError] = useState(false)

  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  const keyword = query.trim().toLowerCase()
  // 지원일이 최근인 건이 위로 오도록 정렬한다. 지원일이 같으면 나중에 등록한 건이 먼저 온다.
  // 지원일은 yyyy-MM-dd 형식이라 문자열 비교로 날짜 순서가 맞다.
  const filtered = applications
    .filter(
      (a) =>
        (filter === 'ALL' || a.status === filter) &&
        matchesJobSite(a.jobSite, siteFilter) &&
        (!keyword || a.company.name.toLowerCase().includes(keyword)),
    )
    .sort((a, b) => b.appliedDate.localeCompare(a.appliedDate) || b.id - a.id)
  const pageCount = totalPages(filtered.length, PAGE_SIZE)
  const currentPage = clampPage(page, pageCount)
  const visible = paginate(filtered, currentPage, PAGE_SIZE)

  const siteFilterLabel = JOB_SITE_FILTER_OPTIONS.find((o) => o.value === siteFilter)?.label

  // 필터·검색어가 바뀌면 결과의 처음부터 보여준다.
  const resetPage = () => setPage(1)

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setCompany(null)
    setSubmitError(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!company || !form.jobSite || resolving) return
    setResolving(true)
    setSubmitError(false)
    let companyId: number
    try {
      companyId = await resolveCompanyId(company)
    } catch {
      setSubmitError(true)
      return
    } finally {
      setResolving(false)
    }
    createApplication(
      {
        companyId,
        position: form.position,
        appliedDate: form.appliedDate,
        jobSite: form.jobSite,
        ...(form.deadline ? { deadline: form.deadline } : {}),
      },
      {
        onSuccess: () => {
          setOpen(false)
          resetForm()
        },
      },
    )
  }

  const handleDialogChange = (isOpen: boolean) => {
    setOpen(isOpen)
    if (!isOpen) resetForm()
  }

  if (isLoading) return <div className="text-sm text-ink-600">불러오는 중...</div>
  if (isError) return <div className="text-sm text-danger">데이터를 불러오지 못했습니다.</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-ink-900">지원 현황</h1>
        <Dialog open={open} onOpenChange={handleDialogChange}>
          <DialogTrigger asChild>
            <Button variant="brand">지원 등록</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>지원 등록</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="company">회사 *</Label>
                <CompanyCombobox onSelect={setCompany} />
              </div>
              <div>
                <Label htmlFor="position">직무 *</Label>
                <Input
                  id="position"
                  value={form.position}
                  onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="appliedDate">지원일 *</Label>
                <Input
                  id="appliedDate"
                  type="date"
                  value={form.appliedDate}
                  onChange={(e) => setForm((f) => ({ ...f, appliedDate: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label>지원 사이트 *</Label>
                <Select
                  value={form.jobSite}
                  onValueChange={(v) => setForm((f) => ({ ...f, jobSite: v as JobSite }))}
                >
                  <SelectTrigger aria-label="지원 사이트">
                    <SelectValue placeholder="지원한 사이트 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {JOB_SITES.map((site) => (
                      <SelectItem key={site} value={site}>
                        {JOB_SITE_LABELS[site]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="deadline">공고 마감일</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
                />
              </div>
              {submitError && (
                <p className="text-sm text-danger">회사를 등록하지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
              )}
              <Button
                type="submit"
                variant="brand"
                disabled={isPending || resolving || !company || !form.jobSite}
                className="w-full"
              >
                {isPending || resolving ? '등록 중...' : '등록'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <SearchInput
              label="회사 검색"
              placeholder="회사명으로 검색"
              className="h-10 rounded-md"
              value={query}
              onChange={(v) => {
                setQuery(v)
                resetPage()
              }}
            />
          </div>
          <Select
            value={siteFilter}
            onValueChange={(v) => {
              setSiteFilter(v as JobSiteFilter)
              resetPage()
            }}
          >
            <SelectTrigger aria-label="지원 사이트 필터" className="border-line bg-white sm:w-44">
              {/* 라벨을 따로 두지 않으므로 고르기 전에는 무엇을 고르는 칸인지 보여준다. */}
              <SelectValue>{siteFilter === 'ALL' ? '모든 지원 사이트' : siteFilterLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {JOB_SITE_FILTER_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-wrap gap-1">
          {FILTER_OPTIONS.map((s) => (
            <Button
              key={s}
              variant="ghost"
              size="sm"
              aria-pressed={filter === s}
              className={
                filter === s
                  ? 'bg-brand-100 text-brand-700 hover:bg-brand-100 hover:text-brand-700'
                  : 'text-ink-600'
              }
              onClick={() => {
                setFilter(s)
                resetPage()
              }}
            >
              {s === 'ALL' ? '전체' : STATUS_LABELS[s]}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-sm text-ink-600">
          {filtered.length}건{siteFilter !== 'ALL' && ` · ${siteFilterLabel}`}
        </p>
        <Card className="overflow-hidden rounded-xl border-line shadow-none">
          {filtered.length === 0 ? (
            <p className="p-6 text-sm text-ink-600">
              {applications.length === 0 ? '아직 등록한 지원이 없습니다.' : '조건에 맞는 지원이 없습니다.'}
            </p>
          ) : (
            <Table className="[&_td]:text-center [&_th]:text-center">
              <TableHeader>
                <TableRow className="border-line hover:bg-transparent">
                  <TableHead>회사</TableHead>
                  <TableHead>상태</TableHead>
                  {/* 좁은 화면에서 숨기는 열은 모두 지원 상세에서 볼 수 있다. */}
                  <TableHead className={WIDEST_ONLY}>지원 사이트</TableHead>
                  <TableHead className={WIDE_ONLY}>지원일</TableHead>
                  <TableHead className={WIDE_ONLY}>마감일</TableHead>
                  <TableHead className={WIDEST_ONLY}>열람</TableHead>
                  <TableHead>
                    <span className="sr-only">상태 변경</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((a) => (
                  <TableRow key={a.id} className="border-line hover:bg-surface/50">
                    <TableCell>
                      <Link to={`/applications/${a.id}`} className="group block break-keep">
                        <span className="block font-medium text-ink-900 group-hover:underline">{a.company.name}</span>
                        <span className="block text-ink-600">{a.position}</span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={a.status} isAutoRejected={!!a.autoRejectedAt} />
                    </TableCell>
                    <TableCell className={WIDEST_ONLY}>{jobSiteLabel(a.jobSite)}</TableCell>
                    <TableCell className={WIDE_ONLY}>{a.appliedDate}</TableCell>
                    <TableCell className={WIDE_ONLY}>{a.deadline ?? '-'}</TableCell>
                    <TableCell className={WIDEST_ONLY}>{resumeViewLabel(a.resumeView)}</TableCell>
                    <TableCell className="px-2 py-2">
                      <StatusActions
                        id={a.id}
                        status={a.status}
                        onPassed={() => setPassed({ id: a.id, companyName: a.company.name })}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
        <Pagination page={currentPage} totalPages={pageCount} onChange={setPage} />
      </div>

      {passed && (
        <PassScheduleDialog
          applicationId={passed.id}
          companyName={passed.companyName}
          onClose={() => setPassed(null)}
        />
      )}
    </div>
  )
}
