import { useState } from 'react'
import StatusBadge from '@/components/applications/StatusBadge'
import DashboardCard from '@/components/dashboard/DashboardCard'
import { RECENT_VISIBLE } from '@/lib/recentApplications'
import type { Application } from '@/api/types'

interface Props {
  // 기간 필터와 최신순 정렬이 끝난 목록
  applications: Application[]
  days: number
}

export default function RecentApplications({ applications, days }: Props) {
  const [expanded, setExpanded] = useState(false)
  const hiddenCount = applications.length - RECENT_VISIBLE
  const visible = expanded ? applications : applications.slice(0, RECENT_VISIBLE)

  return (
    <DashboardCard title="최근 지원 현황" description={`최근 ${days}일 동안 지원한 건`}>
        {applications.length === 0 ? (
          <p className="text-sm text-ink-600">최근 {days}일 동안 지원한 내역이 없습니다.</p>
        ) : (
          <>
            <ul className="divide-y divide-line">
              {visible.map(a => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3 text-sm first:pt-0 last:pb-0">
                  <div className="min-w-0 break-keep">
                    <p className="font-medium text-ink-900">{a.company.name}</p>
                    <p className="text-ink-600">{a.position}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={() => setExpanded(prev => !prev)}
                aria-expanded={expanded}
                className="mt-2 w-full rounded-md py-2 text-sm text-ink-600 hover:bg-surface"
              >
                {expanded ? '접기' : `더보기 (${hiddenCount}건)`}
              </button>
            )}
          </>
        )}
    </DashboardCard>
  )
}
