import {
  BRANCHES,
  BRANCH_ELEMENT,
  CHANGSHENG_NAMES,
  CHANGSHENG_START,
  CONTROLS,
  GENERATES,
  HIDDEN_STEMS,
  STEM_ELEMENT,
  STEM_YANG,
  STEMS,
  branchIndex,
  stemIndex,
  type Branch,
  type Element,
  type Stem,
  type TenGod,
} from './constants'

export function tenGod(dayMaster: Stem, other: Stem): TenGod {
  if (dayMaster === other) return '比肩'
  const me = STEM_ELEMENT[dayMaster]
  const it = STEM_ELEMENT[other]
  const samePolarity = STEM_YANG[dayMaster] === STEM_YANG[other]
  if (me === it) return samePolarity ? '比肩' : '劫財'
  if (GENERATES[me] === it) return samePolarity ? '食神' : '傷官'
  if (CONTROLS[me] === it) return samePolarity ? '偏財' : '正財'
  if (CONTROLS[it] === me) return samePolarity ? '七殺' : '正官'
  if (GENERATES[it] === me) return samePolarity ? '偏印' : '正印'
  return '比肩'
}

export function elementOfStem(stem: Stem): Element {
  return STEM_ELEMENT[stem]
}

export function elementOfBranch(branch: Branch): Element {
  return BRANCH_ELEMENT[branch]
}

export function hiddenOf(branch: Branch): Stem[] {
  return HIDDEN_STEMS[branch]
}

export function mainHidden(branch: Branch): Stem {
  return HIDDEN_STEMS[branch][0]
}

export function changsheng(dayMaster: Stem, branch: Branch): string {
  const start = branchIndex(CHANGSHENG_START[dayMaster])
  const current = branchIndex(branch)
  const forward = STEM_YANG[dayMaster]
  const offset = forward ? (current - start + 12) % 12 : (start - current + 12) % 12
  return CHANGSHENG_NAMES[offset]
}

export function kongwang(dayStem: Stem, dayBranch: Branch): [Branch, Branch] {
  const xunStart = (branchIndex(dayBranch) - stemIndex(dayStem) + 12) % 12
  const empty1 = BRANCHES[(xunStart + 10) % 12]
  const empty2 = BRANCHES[(xunStart + 11) % 12]
  return [empty1, empty2]
}

export function monthStemFromYear(yearStem: Stem, monthBranch: Branch): Stem {
  const yinStem = ((stemIndex(yearStem) % 5) * 2 + 2) % 10
  const offset = (branchIndex(monthBranch) - branchIndex('寅') + 12) % 12
  return STEMS[(yinStem + offset) % 10]
}

export function hourStemFromDay(dayStem: Stem, hourBranch: Branch): Stem {
  const ziStem = (stemIndex(dayStem) % 5) * 2
  const offset = branchIndex(hourBranch)
  return STEMS[(ziStem + offset) % 10]
}

export function hourBranchFromClock(hour: number, minute: number): Branch {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new Error('時辰須為 0–23')
  }
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) {
    throw new Error('分鐘須為 0–59')
  }
  if (hour === 23 || hour === 0) return '子'
  return BRANCHES[Math.floor((hour + 1) / 2)]
}

export function isSupportGod(god: TenGod): boolean {
  return god === '比肩' || god === '劫財' || god === '正印' || god === '偏印'
}

export function isBiJie(god: TenGod): boolean {
  return god === '比肩' || god === '劫財'
}

export function isYin(god: TenGod): boolean {
  return god === '正印' || god === '偏印'
}

export function isShiShang(god: TenGod): boolean {
  return god === '食神' || god === '傷官'
}

export function isCai(god: TenGod): boolean {
  return god === '正財' || god === '偏財'
}

export function isGuanSha(god: TenGod): boolean {
  return god === '正官' || god === '七殺'
}

export function yearIndexFromGregorian(year: number): number {
  return ((year - 4) % 60 + 60) % 60
}

/** 以 2000-01-01 戊午日為錨點。日柱於 0:00 換日。 */
export function dayIndexFromDate(year: number, month: number, day: number): number {
  const anchor = Date.UTC(2000, 0, 1)
  const current = Date.UTC(year, month - 1, day)
  const diff = Math.round((current - anchor) / 86400000)
  const anchorIndex = 54 // 戊午
  return ((anchorIndex + diff) % 60 + 60) % 60
}

export function shiftDayIndex(index: number, steps: number): number {
  return ((index + steps) % 60 + 60) % 60
}
