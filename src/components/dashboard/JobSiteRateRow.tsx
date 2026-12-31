import { formatPassRate } from '@/lib/jobSiteStats'

interface Props {
  label: string
  // 막대가 나타내는 비율의 이름. 예: 서류 합격률
  rateName: string
  rate: number
  count: number
  total: number
}

export default function JobSiteRateRow({ label, rateName, rate, count, total }: Props) {
  const percent = Math.round(rate * 100)

  return (
    <li className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 text-sm">
      <span className="truncate text-slate-700">{label}</span>
      <div
        role="meter"
        aria-label={`${label} ${rateName}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${total}건 중 ${count}건, ${percent}%`}
        className="h-2 rounded-full bg-brand-100"
      >
        <div className="h-full rounded-full bg-brand-500" style={{ width: `${percent}%` }} />
      </div>
      <span className="flex items-baseline tabular-nums">
        <span className="w-11 text-right font-semibold text-slate-800">{formatPassRate(rate)}</span>
        <span className="ml-2 w-16 text-xs text-slate-400">
          {count}/{total}건
        </span>
      </span>
    </li>
  )
}
