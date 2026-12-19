import { describe, expect, it } from 'vitest'
import { analyzePillars } from '../src/engine/analyze'
import { SAMPLE_CHARTS, samplePillars } from '../src/data/samples'
import { RULES } from '../src/data/rules'

function analyzeSample(id: string) {
  const sample = SAMPLE_CHARTS.find((item) => item.id === id)
  if (!sample) throw new Error(`missing sample ${id}`)
  return analyzePillars(samplePillars(sample))
}

describe('格局規則資料', () => {
  it('收錄 42 種格局', () => {
    expect(RULES.patterns).toHaveLength(42)
    expect(RULES.patterns.filter((item) => item.verificationStatus === 'unverified')).toHaveLength(15)
  })
})

describe('普通格局', () => {
  it.each([
    'zhengguan',
    'qisha',
    'zhengcai',
    'piancai',
    'zhengyin',
    'pianyin',
    'shishen',
    'shangguan',
    'jianlu',
    'yueren',
  ])('%s 以月令取為主格', (id) => {
    const result = analyzeSample(id)
    expect(result.main.id).toBe(id)
    expect(result.main.verificationStatus).toBe('chapter_verified_details_pending')
    expect(result.main.evidence.length).toBeGreaterThan(0)
  })
})

describe('特別格局', () => {
  it.each(['quzhi', 'yanshang', 'jiase', 'congge', 'runxia', 'huaqi_tu', 'huaqi_jin'])('%s 成立', (id) => {
    const result = analyzeSample(id)
    expect(result.main.id).toBe(id)
    expect(result.ordinaryReference).toBeTruthy()
  })

  it.each(['congcai', 'congguan', 'congsha', 'conger', 'congwang', 'congqiang'])('%s 進入從格', (id) => {
    const result = analyzeSample(id)
    expect(result.main.id).toBe(id)
  })
})

describe('破格救應與雜格', () => {
  it('正官見傷而無救則破格', () => {
    const result = analyzePillars({
      yearStem: '丁',
      yearBranch: '卯',
      monthStem: '辛',
      monthBranch: '酉',
      dayStem: '甲',
      dayBranch: '子',
      hourStem: '丁',
      hourBranch: '卯',
      gender: '男',
    })
    expect(result.main.id).toBe('zhengguan')
    expect(result.main.status).toBe('破格')
  })

  it('正官見傷得印則救應', () => {
    const result = analyzePillars({
      yearStem: '癸',
      yearBranch: '酉',
      monthStem: '辛',
      monthBranch: '酉',
      dayStem: '甲',
      dayBranch: '子',
      hourStem: '丁',
      hourBranch: '卯',
      gender: '男',
    })
    expect(result.main.id).toBe('zhengguan')
    expect(result.main.status).toBe('救應')
    expect(result.main.subtypes).toContain('佩印護官')
  })

  it('魁罡雜格獨立附列且不覆蓋主格', () => {
    const result = analyzeSample('kuigang')
    expect(result.misc.some((item) => item.id === 'kuigang')).toBe(true)
    expect(result.main.category).not.toBe('傳統雜格／外格')
    expect(result.misc.every((item) => item.verificationLabel === '來源待核')).toBe(true)
  })
})
