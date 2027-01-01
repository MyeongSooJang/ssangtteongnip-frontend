import type { ReactNode } from 'react'
import { Label } from '@/components/ui/label'

interface Props {
  label: string
  // 입력 요소의 id. 넘기면 이름을 눌러도 입력으로 이동한다.
  htmlFor?: string
  description?: ReactNode
  children: ReactNode
}

// 지원 정보 한 줄. 이름과 설명은 왼쪽, 값과 입력은 오른쪽에 둔다. 좁으면 입력이 아래로 내려간다.
export default function DetailRow({ label, htmlFor, description, children }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 text-sm first:pt-0 last:pb-0">
      <div className="min-w-0 flex-1 basis-48 space-y-1 break-keep">
        {htmlFor ? <Label htmlFor={htmlFor}>{label}</Label> : <p className="font-medium leading-none">{label}</p>}
        {description}
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )
}
