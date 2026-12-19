import termsData from '../data/de421-terms.json'
import { JIE_TO_MONTH_BRANCH, TERM_NAMES, type Branch } from './constants'

export type TermRecord = {
  unixUtcSeconds: number
  termIndex: number
  name: string
}

const TERMS: TermRecord[] = (termsData as [number, number][]).map(([unixUtcSeconds, termIndex]) => ({
  unixUtcSeconds,
  termIndex,
  name: TERM_NAMES[termIndex] ?? `節氣${termIndex}`,
}))

export const TERM_COUNT = TERMS.length
export const TERM_RANGE = {
  startUnix: TERMS[0]?.unixUtcSeconds ?? 0,
  endUnix: TERMS[TERMS.length - 1]?.unixUtcSeconds ?? 0,
}

/** 交節氣地方平時，編碼為 Date.UTC 毫秒，以便與輸入時刻直接比較。 */
export function jieLmtMs(unixUtcSeconds: number, longitude: number): number {
  return unixUtcSeconds * 1000 + longitude * 4 * 60000
}

export function birthLmtMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
): number {
  return Date.UTC(year, month - 1, day, hour, minute)
}

export function formatLmt(ms: number): string {
  const date = new Date(ms)
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, '0')
  const d = String(date.getUTCDate()).padStart(2, '0')
  const hh = String(date.getUTCHours()).padStart(2, '0')
  const mi = String(date.getUTCMinutes()).padStart(2, '0')
  const ss = String(date.getUTCSeconds()).padStart(2, '0')
  return `${y}-${m}-${d} ${hh}:${mi}:${ss}`
}

function isJie(termIndex: number): boolean {
  return termIndex % 2 === 1
}

export function findSurroundingJie(birthMs: number, longitude: number): {
  previous: TermRecord & { lmtMs: number; lmtText: string }
  next: TermRecord & { lmtMs: number; lmtText: string }
} {
  let previous: TermRecord | null = null
  let next: TermRecord | null = null
  for (const term of TERMS) {
    if (!isJie(term.termIndex)) continue
    const lmt = jieLmtMs(term.unixUtcSeconds, longitude)
    if (lmt <= birthMs) previous = term
    if (lmt > birthMs) {
      next = term
      break
    }
  }
  if (!previous || !next) {
    throw new Error('出生時刻超出 DE421 節氣資料範圍（約 1900–2050 年）')
  }
  return {
    previous: {
      ...previous,
      lmtMs: jieLmtMs(previous.unixUtcSeconds, longitude),
      lmtText: formatLmt(jieLmtMs(previous.unixUtcSeconds, longitude)),
    },
    next: {
      ...next,
      lmtMs: jieLmtMs(next.unixUtcSeconds, longitude),
      lmtText: formatLmt(jieLmtMs(next.unixUtcSeconds, longitude)),
    },
  }
}

export function findTermNear(
  birthMs: number,
  longitude: number,
  termIndex: number,
  direction: 'previous' | 'next',
): (TermRecord & { lmtMs: number; lmtText: string }) | null {
  let found: TermRecord | null = null
  if (direction === 'previous') {
    for (const term of TERMS) {
      if (term.termIndex !== termIndex) continue
      const lmt = jieLmtMs(term.unixUtcSeconds, longitude)
      if (lmt <= birthMs) found = term
      else break
    }
  } else {
    for (const term of TERMS) {
      if (term.termIndex !== termIndex) continue
      const lmt = jieLmtMs(term.unixUtcSeconds, longitude)
      if (lmt > birthMs) {
        found = term
        break
      }
    }
  }
  if (!found) return null
  const lmtMs = jieLmtMs(found.unixUtcSeconds, longitude)
  return { ...found, lmtMs, lmtText: formatLmt(lmtMs) }
}

export function monthBranchFromJie(termIndex: number): Branch {
  const branch = JIE_TO_MONTH_BRANCH[termIndex]
  if (!branch) throw new Error(`節氣索引 ${termIndex} 不是換月之節`)
  return branch
}

export function lichunOfYear(year: number, longitude: number): (TermRecord & { lmtMs: number; lmtText: string }) | null {
  for (const term of TERMS) {
    if (term.termIndex !== 21) continue
    const lmtMs = jieLmtMs(term.unixUtcSeconds, longitude)
    const lmtYear = new Date(lmtMs).getUTCFullYear()
    if (lmtYear === year) return { ...term, lmtMs, lmtText: formatLmt(lmtMs) }
  }
  return null
}

export function dongzhiBefore(birthMs: number, longitude: number): (TermRecord & { lmtMs: number; lmtText: string }) | null {
  return findTermNear(birthMs, longitude, 18, 'previous')
}

export function lichunAfterDongzhi(
  dongzhiMs: number,
  longitude: number,
): (TermRecord & { lmtMs: number; lmtText: string }) | null {
  return findTermNear(dongzhiMs, longitude, 21, 'next')
}
