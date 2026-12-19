import {
  BRANCH_CLASH,
  CONTROLS,
  LU_BRANCH,
  STEM_COMBINE,
  STEM_YANG,
  YANG_REN_BRANCH,
  YIN_JIE_BRANCH,
  type Branch,
  type Element,
  type Stem,
  type TenGod,
} from './constants'
import {
  elementOfStem,
  isBiJie,
  isCai,
  isGuanSha,
  isShiShang,
  isSupportGod,
  isYin,
  mainHidden,
  tenGod,
} from './ganzhi'
import type { Chart } from './types'

export type GodPresence = {
  god: TenGod
  stems: string[]
  hidden: string[]
  rooted: boolean
  visible: boolean
}

const OTHER_STEM_KEYS = ['year', 'month', 'hour'] as const

export function otherStems(chart: Chart): { key: string; stem: Stem; label: string }[] {
  return OTHER_STEM_KEYS.map((key) => ({
    key,
    stem: chart[key].stem,
    label: chart[key].label,
  }))
}

export function godsOf(chart: Chart, god: TenGod): GodPresence {
  const stems: string[] = []
  const hidden: string[] = []
  let rooted = false
  for (const item of otherStems(chart)) {
    if (tenGod(chart.dayMaster, item.stem) === god) stems.push(`${item.label}${item.stem}`)
  }
  for (const pillar of chart.pillars) {
    pillar.hidden.forEach((item, index) => {
      if (tenGod(chart.dayMaster, item.stem) !== god) return
      hidden.push(`${pillar.label}${pillar.branch}藏${item.stem}`)
      if (index === 0) rooted = true
    })
  }
  return { god, stems, hidden, rooted, visible: stems.length > 0 }
}

export function hasGod(chart: Chart, god: TenGod, visibleOnly = false): boolean {
  const found = godsOf(chart, god)
  return visibleOnly ? found.visible : found.visible || found.hidden.length > 0
}

export function countVisible(chart: Chart, predicate: (god: TenGod) => boolean): number {
  return otherStems(chart).filter((item) => predicate(tenGod(chart.dayMaster, item.stem))).length
}

export function countAllVisibleGods(chart: Chart): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const item of otherStems(chart)) {
    const god = tenGod(chart.dayMaster, item.stem)
    counts[god] = (counts[god] ?? 0) + 1
  }
  return counts
}

export function monthMainGod(chart: Chart): TenGod {
  return tenGod(chart.dayMaster, mainHidden(chart.month.branch))
}

export function revealedMonthGods(chart: Chart): { stem: Stem; role: string; god: TenGod; rooted: boolean }[] {
  const revealed = new Set(otherStems(chart).map((item) => item.stem))
  return chart.month.hidden
    .filter((hidden) => revealed.has(hidden.stem) && hidden.stem !== chart.dayMaster)
    .map((hidden) => ({
      stem: hidden.stem,
      role: hidden.role,
      god: tenGod(chart.dayMaster, hidden.stem),
      rooted: chart.pillars.some((pillar) => pillar.hidden.some((item) => item.stem === hidden.stem)),
    }))
}

export function isJianlu(chart: Chart): boolean {
  return LU_BRANCH[chart.dayMaster] === chart.month.branch
}

export function isYueren(chart: Chart): boolean {
  return YANG_REN_BRANCH[chart.dayMaster] === chart.month.branch
}

export function isYuejie(chart: Chart): boolean {
  return YIN_JIE_BRANCH[chart.dayMaster] === chart.month.branch
}

export function adjacentCombine(chart: Chart): { partner: Stem; position: '月干' | '時干'; element: Element } | null {
  const day = chart.dayMaster
  const partner = STEM_COMBINE[day]
  if (chart.month.stem === partner) {
    return { partner, position: '月干', element: combineElement(day, partner) }
  }
  if (chart.hour.stem === partner) {
    return { partner, position: '時干', element: combineElement(day, partner) }
  }
  return null
}

function combineElement(a: Stem, b: Stem): Element {
  const key = `${a}${b}`
  const map: Record<string, Element> = {
    甲己: '土',
    己甲: '土',
    乙庚: '金',
    庚乙: '金',
    丙辛: '水',
    辛丙: '水',
    丁壬: '木',
    壬丁: '木',
    戊癸: '火',
    癸戊: '火',
  }
  return map[key]
}

export function jealousCombine(chart: Chart): boolean {
  const combo = adjacentCombine(chart)
  if (!combo) return false
  const dayCount = chart.pillars.filter((pillar) => pillar.stem === chart.dayMaster).length
  const partnerCount = chart.pillars.filter((pillar) => pillar.stem === combo.partner).length
  return dayCount > 1 || partnerCount > 1
}

export function elementForce(chart: Chart, element: Element): number {
  let force = 0
  for (const pillar of chart.pillars) {
    if (pillar.stemElement === element) force += 1.2
    pillar.hidden.forEach((hidden, index) => {
      if (hidden.element === element) force += index === 0 ? 1 : 0.45
    })
  }
  return force
}

export function controllingElement(element: Element): Element {
  const found = (Object.keys(CONTROLS) as Element[]).find((key) => CONTROLS[key] === element)
  if (!found) throw new Error(`找不到剋${element}之五行`)
  return found
}

export function strongController(chart: Chart, target: Element): boolean {
  const killer = controllingElement(target)
  const visible = chart.pillars.some((pillar) => pillar.stemElement === killer)
  const rooted = chart.pillars.some((pillar) => pillar.hidden[0]?.element === killer)
  return visible && rooted
}

export function weakController(chart: Chart, target: Element): boolean {
  const killer = controllingElement(target)
  const visible = chart.pillars.some((pillar) => pillar.key !== 'day' && pillar.stemElement === killer)
  const rooted = chart.pillars.some((pillar) => pillar.hidden.some((hidden) => hidden.element === killer))
  return (visible || rooted) && !strongController(chart, target)
}

export function branchHas(chart: Chart, branch: Branch): number {
  return chart.pillars.filter((pillar) => pillar.branch === branch).length
}

export function monthClashed(chart: Chart): boolean {
  const clash = BRANCH_CLASH[chart.month.branch]
  return chart.year.branch === clash || chart.day.branch === clash
}

export function dayMasterYang(chart: Chart): boolean {
  return STEM_YANG[chart.dayMaster]
}

export function supportVisible(chart: Chart): number {
  return countVisible(chart, isSupportGod)
}

export function biJieVisible(chart: Chart): number {
  return countVisible(chart, isBiJie)
}

export function yinVisible(chart: Chart): number {
  return countVisible(chart, isYin)
}

export function caiVisible(chart: Chart): number {
  return countVisible(chart, isCai)
}

export function guanShaVisible(chart: Chart): number {
  return countVisible(chart, isGuanSha)
}

export function shiShangVisible(chart: Chart): number {
  return countVisible(chart, isShiShang)
}

export function stemCombinedAway(chart: Chart, stem: Stem): boolean {
  const partner = STEM_COMBINE[stem]
  return chart.pillars.some((pillar) => pillar.stem === partner)
}

export { elementOfStem }
