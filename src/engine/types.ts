import type { Branch, Element, Gender, Stem, TenGod } from './constants'

export type HiddenStemView = {
  stem: Stem
  role: '本氣' | '中氣' | '餘氣'
  tenGod: TenGod
  element: Element
  revealed: boolean
}

export type PillarView = {
  key: 'year' | 'month' | 'day' | 'hour'
  label: string
  stem: Stem
  branch: Branch
  name: string
  stemTenGod: TenGod
  stemElement: Element
  branchElement: Element
  hidden: HiddenStemView[]
  changsheng: string
  kongwang: boolean
}

export type ChartInputMeta = {
  mode: 'birth' | 'code' | 'pillars'
  name?: string
  gender: Gender
  place?: string
  longitude?: number
  year?: number
  month?: number
  day?: number
  hour?: number
  minute?: number
  code?: string
}

export type Chart = {
  meta: ChartInputMeta
  year: PillarView
  month: PillarView
  day: PillarView
  hour: PillarView
  pillars: PillarView[]
  dayMaster: Stem
  dayMasterElement: Element
  kongwang: [Branch, Branch]
  genderLabel: string
  westShift: boolean
  lateZi: boolean
  notes: string[]
  solar?: {
    previousJie: string
    previousJieLmt: string
    nextJie: string
    nextJieLmt: string
    lichunNote?: string
    dongzhiHint?: string
  }
}

export type RelationHit = {
  kind: '六沖' | '六合' | '三合' | '三會' | '三刑' | '相刑' | '自刑' | '六害'
  name: string
  members: string[]
}

export type ElementCount = Record<Element, number>

export type StrengthResult = {
  deling: number
  dedi: number
  deshi: number
  total: number
  level: '專旺候選' | '身旺' | '中和' | '身弱' | '從弱候選'
  summary: string
  details: string[]
  hasMainRoot: boolean
  supportRatio: number
  elementPower: ElementCount
}

export type ConditionHit = {
  text: string
  hit: boolean
}

export type PatternCard = {
  id: string
  name: string
  category: string
  subcategory: string
  verificationStatus: 'chapter_verified_details_pending' | 'unverified'
  verificationLabel: string
  chapters: string[]
  bookVolume: string
  grade: '真格' | '假格' | '正格' | '兼格' | '參考'
  status: '成格' | '破格' | '救應' | '待參'
  subtypes: string[]
  evidence: string[]
  formation: ConditionHit[]
  breaking: ConditionHit[]
  rescue: ConditionHit[]
  favorable: string
  note?: string
}

export type AnalysisResult = {
  chart: Chart
  relations: RelationHit[]
  elements: ElementCount
  strength: StrengthResult
  main: PatternCard
  ordinaryReference?: PatternCard
  companions: PatternCard[]
  misc: PatternCard[]
  pipeline: string[]
}
