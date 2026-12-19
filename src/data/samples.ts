import type { Branch, Gender, Stem } from '../engine/constants'

export type SampleChart = {
  id: string
  title: string
  note: string
  gender: Gender
  year: string
  month: string
  day: string
  hour: string
}

function split(name: string): { stem: Stem; branch: Branch } {
  return { stem: name[0] as Stem, branch: name[1] as Branch }
}

export function samplePillars(sample: SampleChart) {
  const year = split(sample.year)
  const month = split(sample.month)
  const day = split(sample.day)
  const hour = split(sample.hour)
  return {
    yearStem: year.stem,
    yearBranch: year.branch,
    monthStem: month.stem,
    monthBranch: month.branch,
    dayStem: day.stem,
    dayBranch: day.branch,
    hourStem: hour.stem,
    hourBranch: hour.branch,
    gender: sample.gender,
    name: sample.title,
  }
}

export const SAMPLE_CHARTS: SampleChart[] = [
  { id: 'zhengguan', title: '正官格測試', note: '甲日酉月，正官當令。', gender: '男', year: '戊子', month: '辛酉', day: '甲子', hour: '丙寅' },
  { id: 'qisha', title: '七殺格測試', note: '甲日申月，七殺透干，並見印星。', gender: '男', year: '壬申', month: '庚申', day: '甲子', hour: '丙寅' },
  { id: 'zhengcai', title: '正財格測試', note: '甲日未月，正財當令。', gender: '女', year: '戊辰', month: '辛未', day: '甲子', hour: '丙寅' },
  { id: 'piancai', title: '偏財格測試', note: '甲日戌月，偏財當令。', gender: '男', year: '戊辰', month: '甲戌', day: '甲子', hour: '丙寅' },
  { id: 'zhengyin', title: '正印格測試', note: '甲日子月，正印當令，財食稍雜以免誤入從格。', gender: '女', year: '戊辰', month: '丙子', day: '甲寅', hour: '辛未' },
  { id: 'pianyin', title: '偏印格測試', note: '甲日亥月，偏印當令。', gender: '男', year: '戊辰', month: '丁亥', day: '甲子', hour: '辛未' },
  { id: 'shishen', title: '食神格測試', note: '甲日巳月，藏干不透，取食神本氣。', gender: '男', year: '乙丑', month: '癸巳', day: '甲子', hour: '乙亥' },
  { id: 'shangguan', title: '傷官格測試', note: '甲日午月，傷官當令。', gender: '女', year: '戊辰', month: '戊午', day: '甲子', hour: '丙寅' },
  { id: 'jianlu', title: '建祿格測試', note: '甲日寅月建祿，透財官。', gender: '男', year: '戊辰', month: '丙寅', day: '甲子', hour: '辛未' },
  { id: 'yueren', title: '月刃格測試', note: '甲日卯月陽刃，透七殺。', gender: '男', year: '庚申', month: '丁卯', day: '甲子', hour: '丙寅' },
  { id: 'quzhi', title: '曲直格測試', note: '甲木亥卯未成局。', gender: '男', year: '乙亥', month: '己卯', day: '甲寅', hour: '乙未' },
  { id: 'yanshang', title: '炎上格測試', note: '丙火寅午戌成局。', gender: '男', year: '丙寅', month: '甲午', day: '丙午', hour: '戊戌' },
  { id: 'jiase', title: '稼穡格測試', note: '戊土四庫見三支以上。', gender: '男', year: '戊辰', month: '己未', day: '戊戌', hour: '戊午' },
  { id: 'congge', title: '從革格測試', note: '庚金巳酉丑成局。', gender: '女', year: '辛巳', month: '己酉', day: '庚申', hour: '辛丑' },
  { id: 'runxia', title: '潤下格測試', note: '壬水申子辰成局。', gender: '男', year: '壬申', month: '壬子', day: '壬辰', hour: '庚子' },
  { id: 'congcai', title: '從財測試', note: '甲木失令無根，財星成勢。', gender: '男', year: '戊辰', month: '戊辰', day: '甲戌', hour: '戊辰' },
  { id: 'congguan', title: '從官測試', note: '甲木無根，官星成勢。', gender: '女', year: '辛酉', month: '辛酉', day: '甲午', hour: '辛未' },
  { id: 'congsha', title: '從殺測試', note: '甲木無根，七殺成勢。', gender: '男', year: '庚申', month: '庚申', day: '甲午', hour: '庚午' },
  { id: 'conger', title: '從兒測試', note: '甲木無根，食傷成勢。', gender: '女', year: '丙午', month: '丙午', day: '甲午', hour: '丙午' },
  { id: 'congwang', title: '從旺測試', note: '甲木比劫成勢，未會木局。', gender: '男', year: '甲寅', month: '丙寅', day: '甲寅', hour: '乙亥' },
  { id: 'congqiang', title: '從強測試', note: '甲木印星成勢，未會木局。', gender: '女', year: '壬子', month: '壬子', day: '甲子', hour: '壬申' },
  { id: 'liangshen', title: '兩神成象測試', note: '木火兩氣，來源待核。', gender: '男', year: '甲午', month: '丙寅', day: '甲午', hour: '丙寅' },
  { id: 'huaqi_tu', title: '甲己化土測試', note: '甲日己月干，土月。', gender: '男', year: '戊辰', month: '己未', day: '甲辰', hour: '戊辰' },
  { id: 'huaqi_jin', title: '乙庚化金測試', note: '乙日庚月干，金月。', gender: '女', year: '戊辰', month: '庚申', day: '乙酉', hour: '丙子' },
  { id: 'kuigang', title: '魁罡參考', note: '庚辰日，雜格附列。', gender: '男', year: '甲子', month: '丙寅', day: '庚辰', hour: '丁丑' },
]
