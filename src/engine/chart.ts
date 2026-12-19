import {
  HIDDEN_LABELS,
  STEM_ELEMENT,
  ganzhiFromIndex,
  isBranch,
  isStem,
  isValidGanzhi,
  type Branch,
  type Element,
  type Gender,
  type Stem,
} from './constants'
import {
  changsheng,
  dayIndexFromDate,
  elementOfBranch,
  elementOfStem,
  hiddenOf,
  hourBranchFromClock,
  hourStemFromDay,
  kongwang,
  monthStemFromYear,
  shiftDayIndex,
  tenGod,
  yearIndexFromGregorian,
} from './ganzhi'
import {
  birthLmtMs,
  dongzhiBefore,
  findSurroundingJie,
  formatLmt,
  lichunAfterDongzhi,
  lichunOfYear,
  monthBranchFromJie,
} from './terms'
import type { Chart, ChartInputMeta, HiddenStemView, PillarView } from './types'

export type BirthInput = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  gender: Gender
  longitude: number
  place?: string
  name?: string
  mode?: ChartInputMeta['mode']
  code?: string
}

export type PillarInput = {
  yearStem: Stem
  yearBranch: Branch
  monthStem: Stem
  monthBranch: Branch
  dayStem: Stem
  dayBranch: Branch
  hourStem: Stem
  hourBranch: Branch
  gender: Gender
  name?: string
}

function assertDate(input: BirthInput): void {
  const { year, month, day, hour, minute, longitude } = input
  if (!Number.isInteger(year) || year < 1900 || year > 2050) {
    throw new Error('出生年須介於 1900 至 2050')
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) throw new Error('月份無效')
  if (!Number.isInteger(day) || day < 1 || day > 31) throw new Error('日期無效')
  const probe = new Date(Date.UTC(year, month - 1, day))
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) {
    throw new Error('日期不存在')
  }
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) throw new Error('小時須為 0–23')
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) throw new Error('分鐘須為 0–59')
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error('經度須介於 -180 至 180')
  }
  if (input.gender !== '男' && input.gender !== '女') throw new Error('性別須為男或女')
}

function revealedStems(stems: Stem[], dayStem: Stem): Set<Stem> {
  const set = new Set<Stem>()
  for (const stem of stems) {
    if (stem !== dayStem) set.add(stem)
  }
  return set
}

function buildPillar(
  key: PillarView['key'],
  label: string,
  stem: Stem,
  branch: Branch,
  dayMaster: Stem,
  empty: [Branch, Branch],
  revealed: Set<Stem>,
): PillarView {
  const hidden: HiddenStemView[] = hiddenOf(branch).map((hiddenStem, index) => ({
    stem: hiddenStem,
    role: HIDDEN_LABELS[index] ?? '餘氣',
    tenGod: hiddenStem === dayMaster ? '比肩' : tenGod(dayMaster, hiddenStem),
    element: elementOfStem(hiddenStem),
    revealed: revealed.has(hiddenStem),
  }))
  return {
    key,
    label,
    stem,
    branch,
    name: `${stem}${branch}`,
    stemTenGod: key === 'day' ? '日主' : tenGod(dayMaster, stem),
    stemElement: elementOfStem(stem),
    branchElement: elementOfBranch(branch),
    hidden,
    changsheng: changsheng(dayMaster, branch),
    kongwang: empty.includes(branch),
  }
}

function assembleChart(
  meta: ChartInputMeta,
  yearStem: Stem,
  yearBranch: Branch,
  monthStem: Stem,
  monthBranch: Branch,
  dayStem: Stem,
  dayBranch: Branch,
  hourStem: Stem,
  hourBranch: Branch,
  notes: string[],
  extra: Pick<Chart, 'westShift' | 'lateZi' | 'solar'>,
): Chart {
  const empty = kongwang(dayStem, dayBranch)
  const revealed = revealedStems([yearStem, monthStem, hourStem], dayStem)
  const year = buildPillar('year', '年柱', yearStem, yearBranch, dayStem, empty, revealed)
  const month = buildPillar('month', '月柱', monthStem, monthBranch, dayStem, empty, revealed)
  const day = buildPillar('day', '日柱', dayStem, dayBranch, dayStem, empty, revealed)
  const hour = buildPillar('hour', '時柱', hourStem, hourBranch, dayStem, empty, revealed)
  return {
    meta,
    year,
    month,
    day,
    hour,
    pillars: [year, month, day, hour],
    dayMaster: dayStem,
    dayMasterElement: STEM_ELEMENT[dayStem],
    kongwang: empty,
    genderLabel: meta.gender === '男' ? '乾造' : '坤造',
    notes,
    ...extra,
  }
}

export function buildChartFromBirth(input: BirthInput): Chart {
  assertDate(input)
  const birthMs = birthLmtMs(input.year, input.month, input.day, input.hour, input.minute)
  const { previous, next } = findSurroundingJie(birthMs, input.longitude)
  const monthBranch = monthBranchFromJie(previous.termIndex)

  let ganzhiYear = input.year
  const lichun = lichunOfYear(input.year, input.longitude)
  const lichunMs = lichun?.lmtMs ?? null
  if (lichunMs !== null && birthMs < lichunMs) ganzhiYear = input.year - 1

  const yearGz = ganzhiFromIndex(yearIndexFromGregorian(ganzhiYear))
  const monthStem = monthStemFromYear(yearGz.stem, monthBranch)

  let dayIndex = dayIndexFromDate(input.year, input.month, input.day)
  const westShift = input.longitude < 70
  if (westShift) dayIndex = shiftDayIndex(dayIndex, 1)
  const dayGz = ganzhiFromIndex(dayIndex)

  const lateZi = input.hour === 23
  const hourBranch = hourBranchFromClock(input.hour, input.minute)
  const hourDayIndex = lateZi ? shiftDayIndex(dayIndex, 1) : dayIndex
  const hourDayStem = ganzhiFromIndex(hourDayIndex).stem
  const hourStem = hourStemFromDay(hourDayStem, hourBranch)

  const notes = [
    '輸入時刻視為出生地地方平時，不扣夏令時，亦不另作真太陽時偏移。',
    '日柱於 0:00 換日；年柱以立春交接，月柱以十二節交接。',
  ]
  if (westShift) {
    notes.push('出生地經度小於東經 70°，日柱干支進一位，日期不變；時柱依進位後（晚子時則依次日）日干以五鼠遁推算。')
  }
  if (lateZi) {
    notes.push('晚子時（23:00–24:00）日柱仍屬當日，時干依次日日干推算。')
  }

  let dongzhiHint: string | undefined
  const dongzhi = dongzhiBefore(birthMs, input.longitude)
  if (dongzhi) {
    const lichunNext = lichunAfterDongzhi(dongzhi.lmtMs, input.longitude)
    if (lichunNext && birthMs >= dongzhi.lmtMs && birthMs < lichunNext.lmtMs) {
      dongzhiHint =
        '此生辰落在冬至與立春之間。吳俊民《命理新論》上冊頁 64 曾主張年柱自冬至更換；若依該說，年柱干支會進一位。本站依立春換年口徑排盤，此處僅作學術附註。'
    }
  }

  return assembleChart(
    {
      mode: input.mode ?? 'birth',
      name: input.name,
      gender: input.gender,
      place: input.place,
      longitude: input.longitude,
      year: input.year,
      month: input.month,
      day: input.day,
      hour: input.hour,
      minute: input.minute,
      code: input.code,
    },
    yearGz.stem,
    yearGz.branch,
    monthStem,
    monthBranch,
    dayGz.stem,
    dayGz.branch,
    hourStem,
    hourBranch,
    notes,
    {
      westShift,
      lateZi,
      solar: {
        previousJie: previous.name,
        previousJieLmt: previous.lmtText,
        nextJie: next.name,
        nextJieLmt: next.lmtText,
        lichunNote: lichunMs !== null ? `當年立春地方平時：${formatLmt(lichunMs)}` : undefined,
        dongzhiHint,
      },
    },
  )
}

export function buildChartFromPillars(input: PillarInput): Chart {
  const pairs: [Stem, Branch, string][] = [
    [input.yearStem, input.yearBranch, '年柱'],
    [input.monthStem, input.monthBranch, '月柱'],
    [input.dayStem, input.dayBranch, '日柱'],
    [input.hourStem, input.hourBranch, '時柱'],
  ]
  for (const [stem, branch, label] of pairs) {
    if (!isStem(stem) || !isBranch(branch) || !isValidGanzhi(stem, branch)) {
      throw new Error(`${label}干支無效`)
    }
  }
  if (input.gender !== '男' && input.gender !== '女') throw new Error('性別須為男或女')

  return assembleChart(
    {
      mode: 'pillars',
      name: input.name,
      gender: input.gender,
    },
    input.yearStem,
    input.yearBranch,
    input.monthStem,
    input.monthBranch,
    input.dayStem,
    input.dayBranch,
    input.hourStem,
    input.hourBranch,
    ['此盤由直接輸入之四柱干支建立，未再依出生時刻重排年柱、月柱。'],
    { westShift: false, lateZi: false },
  )
}

export function countElements(chart: Chart): Record<Element, number> {
  const counts: Record<Element, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 }
  for (const pillar of chart.pillars) {
    counts[pillar.stemElement] += 1
    counts[pillar.branchElement] += 1
  }
  return counts
}
