import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'

interface Props {
  title: string
  description?: string
  // 제목 오른쪽에 두는 링크나 요약 값
  aside?: ReactNode
  children: ReactNode
}

// 대시보드 카드의 제목, 여백, 테두리를 한 곳에서 맞춘다.
export default function DashboardCard({ title, description, aside, children }: Props) {
  return (
    <Card className="rounded-xl border-line p-6 shadow-none">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-base font-semibold text-ink-900">{title}</h2>
        {aside}
      </div>
      {description && <p className="mt-1 text-xs text-ink-600">{description}</p>}
      <div className="mt-4">{children}</div>
    </Card>
  )
}
