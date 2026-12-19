export const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const
export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const

export type Stem = (typeof STEMS)[number]
export type Branch = (typeof BRANCHES)[number]
export type Element = '木' | '火' | '土' | '金' | '水'
export type Gender = '男' | '女'
export type TenGod =
  | '比肩'
  | '劫財'
  | '食神'
  | '傷官'
  | '偏財'
  | '正財'
  | '七殺'
  | '正官'
  | '偏印'
  | '正印'
  | '日主'

export const STEM_ELEMENT: Record<Stem, Element> = {
  甲: '木',
  乙: '木',
  丙: '火',
  丁: '火',
  戊: '土',
  己: '土',
  庚: '金',
  辛: '金',
  壬: '水',
  癸: '水',
}

export const BRANCH_ELEMENT: Record<Branch, Element> = {
  子: '水',
  丑: '土',
  寅: '木',
  卯: '木',
  辰: '土',
  巳: '火',
  午: '火',
  未: '土',
  申: '金',
  酉: '金',
  戌: '土',
  亥: '水',
}

export const STEM_YANG: Record<Stem, boolean> = {
  甲: true,
  乙: false,
  丙: true,
  丁: false,
  戊: true,
  己: false,
  庚: true,
  辛: false,
  壬: true,
  癸: false,
}

/** 地支藏干：本氣、中氣、餘氣 */
export const HIDDEN_STEMS: Record<Branch, Stem[]> = {
  子: ['癸'],
  丑: ['己', '癸', '辛'],
  寅: ['甲', '丙', '戊'],
  卯: ['乙'],
  辰: ['戊', '乙', '癸'],
  巳: ['丙', '戊', '庚'],
  午: ['丁', '己'],
  未: ['己', '丁', '乙'],
  申: ['庚', '壬', '戊'],
  酉: ['辛'],
  戌: ['戊', '辛', '丁'],
  亥: ['壬', '甲'],
}

export const HIDDEN_LABELS = ['本氣', '中氣', '餘氣'] as const

export const GENERATES: Record<Element, Element> = {
  木: '火',
  火: '土',
  土: '金',
  金: '水',
  水: '木',
}

export const CONTROLS: Record<Element, Element> = {
  木: '土',
  土: '水',
  水: '火',
  火: '金',
  金: '木',
}

export const TERM_NAMES = [
  '春分',
  '清明',
  '穀雨',
  '立夏',
  '小滿',
  '芒種',
  '夏至',
  '小暑',
  '大暑',
  '立秋',
  '處暑',
  '白露',
  '秋分',
  '寒露',
  '霜降',
  '立冬',
  '小雪',
  '大雪',
  '冬至',
  '小寒',
  '大寒',
  '立春',
  '雨水',
  '驚蟄',
] as const

/** 十二節 → 月支。奇數 termIndex 為節。 */
export const JIE_TO_MONTH_BRANCH: Record<number, Branch> = {
  21: '寅',
  23: '卯',
  1: '辰',
  3: '巳',
  5: '午',
  7: '未',
  9: '申',
  11: '酉',
  13: '戌',
  15: '亥',
  17: '子',
  19: '丑',
}

export const CHANGSHENG_START: Record<Stem, Branch> = {
  甲: '亥',
  乙: '午',
  丙: '寅',
  丁: '酉',
  戊: '寅',
  己: '酉',
  庚: '巳',
  辛: '子',
  壬: '申',
  癸: '卯',
}

export const CHANGSHENG_NAMES = [
  '長生',
  '沐浴',
  '冠帶',
  '臨官',
  '帝旺',
  '衰',
  '病',
  '死',
  '墓',
  '絕',
  '胎',
  '養',
] as const

export const LU_BRANCH: Record<Stem, Branch> = {
  甲: '寅',
  乙: '卯',
  丙: '巳',
  丁: '午',
  戊: '巳',
  己: '午',
  庚: '申',
  辛: '酉',
  壬: '亥',
  癸: '子',
}

export const YANG_REN_BRANCH: Partial<Record<Stem, Branch>> = {
  甲: '卯',
  丙: '午',
  戊: '午',
  庚: '酉',
  壬: '子',
}

export const YIN_JIE_BRANCH: Partial<Record<Stem, Branch>> = {
  乙: '寅',
  丁: '巳',
  己: '巳',
  辛: '申',
  癸: '亥',
}

export const STEM_COMBINE: Record<Stem, Stem> = {
  甲: '己',
  己: '甲',
  乙: '庚',
  庚: '乙',
  丙: '辛',
  辛: '丙',
  丁: '壬',
  壬: '丁',
  戊: '癸',
  癸: '戊',
}

export const COMBINE_ELEMENT: Record<string, Element> = {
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

export const BRANCH_CLASH: Record<Branch, Branch> = {
  子: '午',
  午: '子',
  丑: '未',
  未: '丑',
  寅: '申',
  申: '寅',
  卯: '酉',
  酉: '卯',
  辰: '戌',
  戌: '辰',
  巳: '亥',
  亥: '巳',
}

export const BRANCH_COMBINE: Record<Branch, Branch> = {
  子: '丑',
  丑: '子',
  寅: '亥',
  亥: '寅',
  卯: '戌',
  戌: '卯',
  辰: '酉',
  酉: '辰',
  巳: '申',
  申: '巳',
  午: '未',
  未: '午',
}

export const BRANCH_HARM: Record<Branch, Branch> = {
  子: '未',
  未: '子',
  丑: '午',
  午: '丑',
  寅: '巳',
  巳: '寅',
  卯: '辰',
  辰: '卯',
  申: '亥',
  亥: '申',
  酉: '戌',
  戌: '酉',
}

export const SANHE: { branches: [Branch, Branch, Branch]; element: Element; name: string }[] = [
  { branches: ['申', '子', '辰'], element: '水', name: '申子辰三合水局' },
  { branches: ['亥', '卯', '未'], element: '木', name: '亥卯未三合木局' },
  { branches: ['寅', '午', '戌'], element: '火', name: '寅午戌三合火局' },
  { branches: ['巳', '酉', '丑'], element: '金', name: '巳酉丑三合金局' },
]

export const SANHUI: { branches: [Branch, Branch, Branch]; element: Element; name: string }[] = [
  { branches: ['寅', '卯', '辰'], element: '木', name: '寅卯辰三會木局' },
  { branches: ['巳', '午', '未'], element: '火', name: '巳午未三會火局' },
  { branches: ['申', '酉', '戌'], element: '金', name: '申酉戌三會金局' },
  { branches: ['亥', '子', '丑'], element: '水', name: '亥子丑三會水局' },
]

export const XING_GROUPS: { branches: Branch[]; name: string }[] = [
  { branches: ['寅', '巳', '申'], name: '寅巳申三刑' },
  { branches: ['丑', '戌', '未'], name: '丑戌未三刑' },
  { branches: ['子', '卯'], name: '子卯相刑' },
]

export const SELF_XING: Branch[] = ['辰', '午', '酉', '亥']

export const TEN_GOD_PATTERN: Record<Exclude<TenGod, '日主' | '比肩' | '劫財'>, string> = {
  正官: 'zhengguan',
  七殺: 'qisha',
  正財: 'zhengcai',
  偏財: 'piancai',
  正印: 'zhengyin',
  偏印: 'pianyin',
  食神: 'shishen',
  傷官: 'shangguan',
}

export function stemIndex(stem: Stem): number {
  return STEMS.indexOf(stem)
}

export function branchIndex(branch: Branch): number {
  return BRANCHES.indexOf(branch)
}

export function isStem(value: string): value is Stem {
  return (STEMS as readonly string[]).includes(value)
}

export function isBranch(value: string): value is Branch {
  return (BRANCHES as readonly string[]).includes(value)
}

export function ganzhiFromIndex(index: number): { stem: Stem; branch: Branch; name: string } {
  const normalized = ((index % 60) + 60) % 60
  const stem = STEMS[normalized % 10]
  const branch = BRANCHES[normalized % 12]
  return { stem, branch, name: `${stem}${branch}` }
}

export function ganzhiIndex(stem: Stem, branch: Branch): number {
  for (let i = 0; i < 60; i += 1) {
    if (STEMS[i % 10] === stem && BRANCHES[i % 12] === branch) return i
  }
  throw new Error(`無效干支：${stem}${branch}`)
}

export function isValidGanzhi(stem: Stem, branch: Branch): boolean {
  return stemIndex(stem) % 2 === branchIndex(branch) % 2
}
