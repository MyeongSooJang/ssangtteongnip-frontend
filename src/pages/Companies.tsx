import { useState } from 'react'
import { isAxiosError } from 'axios'
import { useCompanies, useCreateCompany } from '@/hooks/useCompanies'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { SearchInput } from '@/components/ui/search-input'
import { Pagination } from '@/components/ui/pagination'
import { Card } from '@/components/ui/card'
import CompanyRow from '@/components/companies/CompanyRow'
import { filterCompanies } from '@/lib/companySearch'
import { clampPage, paginate, totalPages } from '@/lib/pagination'

const PAGE_SIZE = 8

export default function Companies() {
  const { data: companies = [], isLoading, isError } = useCompanies()
  const { mutate: createCompany, isPending, error, reset } = useCreateCompany()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', industry: '', website: '' })
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  const filtered = filterCompanies(companies, query)
  const pageCount = totalPages(filtered.length, PAGE_SIZE)
  const currentPage = clampPage(page, pageCount)
  const visible = paginate(filtered, currentPage, PAGE_SIZE)

  // 검색어가 바뀌면 결과의 처음부터 보여준다.
  const handleQueryChange = (value: string) => {
    setQuery(value)
    setPage(1)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createCompany(form, {
      onSuccess: () => {
        setOpen(false)
        setForm({ name: '', industry: '', website: '' })
      },
    })
  }

  const handleDialogChange = (isOpen: boolean) => {
    setOpen(isOpen)
    if (!isOpen) {
      setForm({ name: '', industry: '', website: '' })
      reset()
    }
  }

  if (isLoading) return <div className="text-sm text-ink-600">불러오는 중...</div>
  if (isError) return <div className="text-sm text-danger">데이터를 불러오지 못했습니다.</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="break-keep">
          <h1 className="text-2xl font-bold text-ink-900">회사</h1>
          <p className="mt-1 text-sm text-ink-600">회사를 선택해 면접 후기를 확인해 보세요.</p>
        </div>
        <Dialog open={open} onOpenChange={handleDialogChange}>
          <DialogTrigger asChild>
            <Button variant="brand">회사 등록</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>회사 등록</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">회사명 *</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="industry">업종</Label>
                <Input
                  id="industry"
                  value={form.industry}
                  onChange={e => setForm(f => ({ ...f, industry: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">홈페이지</Label>
                <Input
                  id="website"
                  value={form.website}
                  onChange={e => setForm(f => ({ ...f, website: e.target.value }))}
                />
              </div>
              {error && (
                <p className="text-sm text-danger">
                  {isAxiosError(error) && error.response?.status === 409
                    ? '이미 등록된 회사입니다.'
                    : '회사를 등록하지 못했습니다.'}
                </p>
              )}
              <Button type="submit" variant="brand" disabled={isPending} className="w-full">
                {isPending ? '등록 중...' : '등록'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <SearchInput
        label="회사 검색"
        className="h-10 rounded-md"
        value={query}
        onChange={handleQueryChange}
        placeholder="회사명 또는 업종으로 검색"
      />

      <div className="space-y-3">
        <p className="text-sm text-ink-600">{filtered.length}개 회사</p>
        <Card className="overflow-hidden rounded-xl border-line shadow-none">
          {filtered.length === 0 ? (
            <p className="p-6 text-sm text-ink-600">
              {companies.length === 0 ? (
                '등록된 회사가 없습니다.'
              ) : (
                <>&lsquo;{query.trim()}&rsquo;에 대한 검색 결과가 없습니다.</>
              )}
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {visible.map(c => (
                <li key={c.id}>
                  <CompanyRow company={c} />
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Pagination page={currentPage} totalPages={pageCount} onChange={setPage} />
      </div>
    </div>
  )
}
