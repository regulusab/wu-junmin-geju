import { CONTROLS, GENERATES, type Element, type Stem } from './constants'
import { countElements } from './chart'
import {
  elementOfStem,
  isBiJie,
  isSupportGod,
  isYin,
  mainHidden,
  tenGod,
} from './ganzhi'
import { branchClashed, hasSanheOrSanhui } from './relations'
import type { Chart, ElementCount, StrengthResult } from './types'

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function stemSupports(dayMaster: Stem, stem: Stem): boolean {
  return isSupportGod(tenGod(dayMaster, stem))
}

export function supportRatio(chart: Chart): number {
  let support = 0
  let total = 0
  for (const pillar of chart.pillars) {
    const stemWeight = pillar.key === 'day' ? 1.2 : 1
    total += stemWeight
    if (pillar.key === 'day' || stemSupports(chart.dayMaster, pillar.stem)) support += stemWeight
    pillar.hidden.forEach((hidden, index) => {
      const weight = index === 0 ? 1 : index === 1 ? 0.5 : 0.3
      total += weight
      const god = tenGod(chart.dayMaster, hidden.stem)
      if (isSupportGod(god) || god === '食神' || god === '傷官') support += weight
    })
  }
  return total === 0 ? 0 : support / total
}

export function elementPower(chart: Chart): ElementCount {
  const power: ElementCount = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 }
  for (const pillar of chart.pillars) {
    power[pillar.stemElement] += 1.2
    pillar.hidden.forEach((hidden, index) => {
      power[hidden.element] += index === 0 ? 1 : index === 1 ? 0.5 : 0.3
    })
  }
  return power
}

export function hasMainRoot(chart: Chart): boolean {
  return chart.pillars.some((pillar) => {
    if (pillar.key === 'month') {
      // 月令本氣若為比劫，亦屬通根；從格檢核另計失令。
    }
    const god = tenGod(chart.dayMaster, mainHidden(pillar.branch))
    return isBiJie(god)
  })
}

export function hasAnyRoot(chart: Chart): boolean {
  return chart.pillars.some((pillar) =>
    pillar.hidden.some((hidden) => isBiJie(tenGod(chart.dayMaster, hidden.stem))),
  )
}

export function evaluateStrength(chart: Chart): StrengthResult {
  const details: string[] = []
  const dayMaster = chart.dayMaster
  const month = chart.month
  const monthMainGod = tenGod(dayMaster, mainHidden(month.branch))

  let deling = 0
  if (isBiJie(monthMainGod) || isYin(monthMainGod)) {
    deling = monthMainGod === '比肩' || monthMainGod === '正印' ? 40 : 34
    if (branchClashed(chart, month.branch)) {
      deling = Math.round(deling * 0.65)
      details.push(`月令${month.branch}當令，但遭鄰支沖剋，得令分數酌減。`)
    } else {
      details.push(`月支${month.branch}本氣為${monthMainGod}，日主得令。`)
    }
  } else {
    const residual = month.hidden.filter((hidden, index) => index > 0 && isSupportGod(hidden.tenGod === '日主' ? '比肩' : hidden.tenGod))
    if (residual.length > 0) {
      deling = clamp(10 + residual.length * 4, 10, 20)
      details.push(`月令本氣非比印，但中餘氣見${residual.map((item) => item.stem).join('、')}，得令以餘氣計。`)
    } else {
      details.push(`月支${month.branch}本氣為${monthMainGod}，日主失令。`)
    }
  }
  deling = clamp(Math.round(deling), 0, 40)

  let dedi = 0
  const rootSlots: { pillar: Chart['year']; main: number; mid: number }[] = [
    { pillar: chart.day, main: 15, mid: 6 },
    { pillar: chart.year, main: 10, mid: 4 },
    { pillar: chart.hour, main: 10, mid: 4 },
  ]
  for (const slot of rootSlots) {
    let gained = 0
    slot.pillar.hidden.forEach((hidden, index) => {
      const god = tenGod(dayMaster, hidden.stem)
      if (!isSupportGod(god)) return
      if (index === 0) gained += slot.main
      else if (index === 1) gained += slot.mid
      else gained += 3
    })
    if (gained > 0 && branchClashed(chart, slot.pillar.branch)) {
      gained *= 0.6
      details.push(`${slot.pillar.label}地支${slot.pillar.branch}通根，但逢沖，根氣扣減。`)
    } else if (gained > 0) {
      details.push(`${slot.pillar.label}地支${slot.pillar.branch}見比印通根。`)
    }
    dedi += gained
  }
  if (hasSanheOrSanhui(chart, chart.dayMasterElement)) {
    dedi += 4
    details.push(`地支合成日主${chart.dayMasterElement}局，得地加權。`)
  }
  dedi = clamp(Math.round(dedi), 0, 35)

  let deshi = 0
  const stemSlots: { stem: Stem; base: number; label: string }[] = [
    { stem: chart.month.stem, base: 10, label: '月干' },
    { stem: chart.hour.stem, base: 9, label: '時干' },
    { stem: chart.year.stem, base: 6, label: '年干' },
  ]
  for (const slot of stemSlots) {
    const god = tenGod(dayMaster, slot.stem)
    if (!isSupportGod(god)) continue
    let gained = slot.base
    const combined = chart.pillars.some(
      (pillar) =>
        pillar.stem !== slot.stem &&
        ((slot.stem === '甲' && pillar.stem === '己') ||
          (slot.stem === '己' && pillar.stem === '甲') ||
          (slot.stem === '乙' && pillar.stem === '庚') ||
          (slot.stem === '庚' && pillar.stem === '乙') ||
          (slot.stem === '丙' && pillar.stem === '辛') ||
          (slot.stem === '辛' && pillar.stem === '丙') ||
          (slot.stem === '丁' && pillar.stem === '壬') ||
          (slot.stem === '壬' && pillar.stem === '丁') ||
          (slot.stem === '戊' && pillar.stem === '癸') ||
          (slot.stem === '癸' && pillar.stem === '戊')),
    )
    if (combined) {
      gained *= 0.7
      details.push(`${slot.label}${slot.stem}為${god}，但遭天干合絆，得勢酌減。`)
    } else {
      details.push(`${slot.label}${slot.stem}為${god}，扶助日主。`)
    }
    deshi += gained
  }
  deshi = clamp(Math.round(deshi), 0, 25)

  const total = clamp(deling + dedi + deshi, 0, 100)
  const mainRoot = hasMainRoot(chart)
  let level: StrengthResult['level'] = '中和'
  if (total >= 75) level = '專旺候選'
  else if (total >= 55) level = '身旺'
  else if (total >= 40) level = '中和'
  else if (total >= 15) level = '身弱'
  else level = mainRoot ? '身弱' : '從弱候選'

  const summary = `得令 ${deling}／40、得地 ${dedi}／35、得勢 ${deshi}／25，綜合 ${total} 分，判定為${level}。`

  return {
    deling,
    dedi,
    deshi,
    total,
    level,
    summary,
    details,
    hasMainRoot: mainRoot,
    supportRatio: supportRatio(chart),
    elementPower: elementPower(chart),
  }
}

export function generatesDayMaster(element: Element, dayMasterElement: Element): boolean {
  return GENERATES[element] === dayMasterElement
}

export function controlsDayMaster(element: Element, dayMasterElement: Element): boolean {
  return CONTROLS[element] === dayMasterElement
}

export function dayMasterElementOf(stem: Stem): Element {
  return elementOfStem(stem)
}

export function visibleElementCount(chart: Chart): ElementCount {
  return countElements(chart)
}
