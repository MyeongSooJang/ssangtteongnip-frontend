// 페이지 번호는 1부터 시작하며 [1, total] 범위로 제한한다.
export function clampPage(page: number, total: number): number {
  return Math.min(Math.max(page, 1), Math.max(total, 1))
}

// 항목이 없어도 화면에는 1페이지가 있다.
export function totalPages(totalItems: number, pageSize: number): number {
  return Math.max(Math.ceil(totalItems / pageSize), 1)
}

export function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  const current = clampPage(page, totalPages(items.length, pageSize))
  const start = (current - 1) * pageSize
  return items.slice(start, start + pageSize)
}

// 페이지가 이보다 많으면 일부를 생략한다. 번호와 생략 표시를 합한 칸 수는 항상 이 값이라 버튼 위치가 흔들리지 않는다.
const MAX_SLOTS = 7

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i)

// 화면에 보여줄 페이지 번호. 첫 페이지, 마지막 페이지, 현재 페이지 주변만 남기고 생략한 자리는 null이다.
export function visiblePages(page: number, total: number): Array<number | null> {
  if (total <= MAX_SLOTS) return range(1, total)
  const edge = MAX_SLOTS - 2
  if (page < edge) return [...range(1, edge), null, total]
  if (page > total - edge + 1) return [1, null, ...range(total - edge + 1, total)]
  return [1, null, ...range(page - 1, page + 1), null, total]
}
