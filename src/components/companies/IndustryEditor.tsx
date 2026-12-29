import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { useUpdateCompanyIndustry } from '@/hooks/useCompanies'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

// 업종 칸에는 업종명이나 무엇을 하는 회사인지 적는다. 서버 컬럼 길이에 맞춰 255자까지다.
const MAX_LENGTH = 255

export default function IndustryEditor({ companyId, industry }: { companyId: number; industry: string | null }) {
  const { mutate: updateIndustry, isPending, isError, reset } = useUpdateCompanyIndustry(companyId)
  const [draft, setDraft] = useState<string | null>(null)

  const close = () => {
    setDraft(null)
    reset()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateIndustry(draft ?? '', { onSuccess: close })
  }

  if (draft === null) {
    return (
      <span className="inline-flex min-w-0 items-center gap-1">
        <span className="min-w-0 break-words rounded-xl bg-surface px-2.5 py-0.5 text-xs font-medium text-ink-600">
          {industry || '업종 미등록'}
        </span>
        <button
          type="button"
          onClick={() => setDraft(industry ?? '')}
          aria-label="업종 수정"
          title="업종 수정"
          className="rounded p-1 text-ink-400 transition-colors hover:text-brand-600"
        >
          <Pencil size={14} aria-hidden="true" />
        </button>
      </span>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-1.5">
      <div className="flex items-center gap-2">
        <Input
          aria-label="업종"
          placeholder="예: 간편송금 앱 '토스' 운영"
          value={draft}
          maxLength={MAX_LENGTH}
          autoFocus
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => e.key === 'Escape' && close()}
        />
        <Button type="submit" size="sm" disabled={isPending}>
          {isPending ? '저장 중...' : '저장'}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={close}>
          취소
        </Button>
      </div>
      <p className="text-xs text-ink-400">바꾼 내용은 모든 사용자에게 보입니다.</p>
      {isError && <p className="text-xs text-red-500">업종을 저장하지 못했습니다.</p>}
    </form>
  )
}
