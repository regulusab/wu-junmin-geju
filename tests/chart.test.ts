import { describe, expect, it } from 'vitest'
import { buildChartFromBirth, buildChartFromPillars } from '../src/engine/chart'
import { parseBirthCode } from '../src/engine/code'
import { dayIndexFromDate, hourStemFromDay } from '../src/engine/ganzhi'
import { birthLmtMs, findSurroundingJie, jieLmtMs } from '../src/engine/terms'
import terms from '../src/data/de421-terms.json'

const TAIPEI = 121.5654
const NEW_YORK = -74.006

describe('日柱錨點與 0:00 換日', () => {
  it('2000-01-01 為戊午日', () => {
    const chart = buildChartFromBirth({
      year: 2000,
      month: 1,
      day: 1,
      hour: 0,
      minute: 0,
      gender: '男',
      longitude: TAIPEI,
    })
    expect(chart.day.name).toBe('戊午')
    expect(chart.hour.name).toBe('壬子')
    expect(chart.year.name).toBe('己卯')
    expect(chart.month.name).toBe('丙子')
  })

  it('1962-07-15 為甲寅日，00:30 仍屬當日早子時', () => {
    const chart = buildChartFromBirth({
      year: 1962,
      month: 7,
      day: 15,
      hour: 0,
      minute: 30,
      gender: '男',
      longitude: TAIPEI,
      place: '台北',
    })
    expect(chart.year.name).toBe('壬寅')
    expect(chart.month.name).toBe('丁未')
    expect(chart.day.name).toBe('甲寅')
    expect(chart.hour.name).toBe('甲子')
  })

  it('23:30 日柱不換日，時干依次日五鼠遁', () => {
    const chart = buildChartFromBirth({
      year: 1962,
      month: 7,
      day: 15,
      hour: 23,
      minute: 30,
      gender: '男',
      longitude: TAIPEI,
    })
    expect(chart.day.name).toBe('甲寅')
    expect(chart.lateZi).toBe(true)
    // 次日 1962-07-16 為乙卯，乙日子時為丙子
    expect(chart.hour.name).toBe('丙子')
  })

  it('23:59 與翌日 00:00 日柱相差一日', () => {
    const late = buildChartFromBirth({
      year: 1962,
      month: 7,
      day: 15,
      hour: 23,
      minute: 59,
      gender: '女',
      longitude: TAIPEI,
    })
    const next = buildChartFromBirth({
      year: 1962,
      month: 7,
      day: 16,
      hour: 0,
      minute: 0,
      gender: '女',
      longitude: TAIPEI,
    })
    expect(late.day.name).toBe('甲寅')
    expect(next.day.name).toBe('乙卯')
  })
})

describe('東經 70 度以西日柱進位', () => {
  it('紐約經度小於 70，日柱進一位且時柱重推', () => {
    const east = buildChartFromBirth({
      year: 1962,
      month: 7,
      day: 15,
      hour: 0,
      minute: 30,
      gender: '男',
      longitude: TAIPEI,
    })
    const west = buildChartFromBirth({
      year: 1962,
      month: 7,
      day: 15,
      hour: 0,
      minute: 30,
      gender: '男',
      longitude: NEW_YORK,
      place: '紐約',
    })
    expect(east.day.name).toBe('甲寅')
    expect(west.westShift).toBe(true)
    expect(west.day.name).toBe('乙卯')
    expect(west.hour.stem).toBe(hourStemFromDay('乙', '子'))
    expect(west.hour.name).toBe('丙子')
  })

  it('西經晚子時依含進位之次日干推時柱', () => {
    const west = buildChartFromBirth({
      year: 1962,
      month: 7,
      day: 15,
      hour: 23,
      minute: 30,
      gender: '男',
      longitude: NEW_YORK,
    })
    expect(west.day.name).toBe('乙卯')
    // 進位後日干為乙，晚子時用次日丙，丙日子時為戊子
    expect(west.hour.name).toBe('戊子')
  })

  it('東經 70 度本身不進位', () => {
    const chart = buildChartFromBirth({
      year: 1962,
      month: 7,
      day: 15,
      hour: 8,
      minute: 0,
      gender: '男',
      longitude: 70,
    })
    expect(chart.westShift).toBe(false)
    expect(chart.day.name).toBe('甲寅')
  })
})

describe('DE421 交節氣邊界', () => {
  it('節氣資料共 3626 筆', () => {
    expect(terms).toHaveLength(3626)
  })

  it('立春前後年柱與月柱交接', () => {
    const lichun = (terms as [number, number][]).find((item) => {
      if (item[1] !== 21) return false
      const lmt = new Date(jieLmtMs(item[0], TAIPEI))
      return lmt.getUTCFullYear() === 1970
    })
    expect(lichun).toBeTruthy()
    const lmtMs = jieLmtMs(lichun![0], TAIPEI)
    const before = new Date(lmtMs - 60_000)
    const after = new Date(lmtMs + 60_000)
    const beforeChart = buildChartFromBirth({
      year: before.getUTCFullYear(),
      month: before.getUTCMonth() + 1,
      day: before.getUTCDate(),
      hour: before.getUTCHours(),
      minute: before.getUTCMinutes(),
      gender: '男',
      longitude: TAIPEI,
    })
    const afterChart = buildChartFromBirth({
      year: after.getUTCFullYear(),
      month: after.getUTCMonth() + 1,
      day: after.getUTCDate(),
      hour: after.getUTCHours(),
      minute: after.getUTCMinutes(),
      gender: '男',
      longitude: TAIPEI,
    })
    expect(beforeChart.year.name).toBe('己酉')
    expect(beforeChart.month.branch).toBe('丑')
    expect(afterChart.year.name).toBe('庚戌')
    expect(afterChart.month.branch).toBe('寅')
  })

  it('交節後一分鐘歸入新節，交節前一分鐘仍屬前節', () => {
    const birthMs = birthLmtMs(1962, 7, 15, 12, 0)
    const { previous } = findSurroundingJie(birthMs, TAIPEI)
    const after = new Date(previous.lmtMs + 60_000)
    const before = new Date(previous.lmtMs - 60_000)
    const afterChart = buildChartFromBirth({
      year: after.getUTCFullYear(),
      month: after.getUTCMonth() + 1,
      day: after.getUTCDate(),
      hour: after.getUTCHours(),
      minute: after.getUTCMinutes(),
      gender: '男',
      longitude: TAIPEI,
    })
    const beforeChart = buildChartFromBirth({
      year: before.getUTCFullYear(),
      month: before.getUTCMonth() + 1,
      day: before.getUTCDate(),
      hour: before.getUTCHours(),
      minute: before.getUTCMinutes(),
      gender: '男',
      longitude: TAIPEI,
    })
    expect(afterChart.solar?.previousJie).toBe(previous.name)
    expect(beforeChart.solar?.previousJie).not.toBe(previous.name)
  })
})

describe('命造代碼與直接四柱', () => {
  it('解析標準命造代碼', () => {
    const parsed = parseBirthCode('19620715-0030-男-台北-範例')
    expect(parsed.year).toBe(1962)
    expect(parsed.month).toBe(7)
    expect(parsed.day).toBe(15)
    expect(parsed.hour).toBe(0)
    expect(parsed.minute).toBe(30)
    expect(parsed.gender).toBe('男')
    expect(parsed.place).toBe('台北')
    expect(parsed.name).toBe('範例')
    expect(parsed.longitude).toBeGreaterThan(120)
  })

  it('直接輸入四柱可建立命盤', () => {
    const chart = buildChartFromPillars({
      yearStem: '壬',
      yearBranch: '寅',
      monthStem: '丁',
      monthBranch: '未',
      dayStem: '甲',
      dayBranch: '寅',
      hourStem: '甲',
      hourBranch: '子',
      gender: '男',
    })
    expect(chart.pillars.map((pillar) => pillar.name)).toEqual(['壬寅', '丁未', '甲寅', '甲子'])
    expect(chart.dayMaster).toBe('甲')
  })

  it('日柱索引與錨點一致', () => {
    expect(dayIndexFromDate(2000, 1, 1)).toBe(54)
  })
})
