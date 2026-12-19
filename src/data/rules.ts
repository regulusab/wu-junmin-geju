import gejuRules from './geju-rules.json'

export type VerificationStatus = 'chapter_verified_details_pending' | 'unverified'

export type PatternRule = {
  id: string
  name: string
  aliases: string[]
  category: string
  subcategory: string
  bookVolume: string
  bookChapters: string[]
  verificationStatus: VerificationStatus
  verificationNote: string
  detectionRules: Record<string, unknown>
  formationConditions: string[]
  breakingConditions: string[]
  rescueConditions: string[]
  favorableUnfavorableSummary: string
  references: string[]
}

export type GejuRulesFile = {
  meta: {
    project: string
    bookTitle: string
    author: string
    firstEditionYear: number
    companionBook: string
    totalChapters: number
    totalSections: number
    verificationLegend: Record<VerificationStatus, string>
    referenceUrls: string[]
    chartEnginePolicy: Record<string, string | string[]>
  }
  evaluationPipeline: {
    description: string
    steps: { order: number; stage: string; label: string; rule: string }[]
    strengthModelNote: string
  }
  patterns: PatternRule[]
}

export const RULES = gejuRules as GejuRulesFile

export const PATTERN_BY_ID: Record<string, PatternRule> = Object.fromEntries(
  RULES.patterns.map((pattern) => [pattern.id, pattern]),
)

export function verificationLabel(status: VerificationStatus): string {
  return status === 'chapter_verified_details_pending' ? '章節已核實・原書細目待核' : '來源待核'
}

export const CHAPTERS = [
  { no: '凡例', title: '凡例', core: false },
  { no: '第一章', title: '天干地支概說', core: false },
  { no: '第二章', title: '陰陽五行概說', core: false },
  { no: '第三章', title: '天干沖剋合化概說', core: false },
  { no: '第四章', title: '地支沖合會刑穿及其生肖', core: false },
  { no: '第五章', title: '十二時辰、二十四節氣及十二月建', core: false },
  { no: '第六章', title: '十天干周行十二地支的生死歷程', core: false },
  { no: '第七章', title: '地支藏天干及月令分日用事概說', core: true },
  { no: '第八章', title: '五行用事及四時旺相死囚休', core: false },
  { no: '第九章', title: '四柱八字排列法', core: false },
  { no: '第十章', title: '日干生剋定名及其涵義', core: false },
  { no: '第十一章', title: '命宮安置法及其與四柱的關係', core: false },
  { no: '第十二章', title: '命局的關煞及吉凶星概說', core: false },
  { no: '第十三章', title: '大運流年排列法', core: false },
  { no: '第十四章', title: '十天干的性質及其喜忌概說', core: false },
  { no: '第十五章', title: '四時五行宜忌概說', core: false },
  { no: '第十六章', title: '論命的方法及其程序概述', core: false },
  { no: '第十七章', title: '格局的種類及其選定法', core: true },
  { no: '第十八章', title: '命主日干衰旺強弱的辨認法', core: true },
  { no: '第十九章', title: '天干生剋合化及地支沖合會刑穿的關係', core: false },
  { no: '第二十章', title: '比、劫、傷、食、財、官、殺、印的一般作用', core: false },
  { no: '第二十一章', title: '普通格局的用神及其喜忌', core: true },
  { no: '第二十二章', title: '普通格局的成敗得失', core: true },
  { no: '第二十三章', title: '特別格局的成敗得失', core: true },
  { no: '第二十四章', title: '格局用神的變化及其高低的看法', core: true },
  { no: '第二十五章', title: '大運流年及小運的推論法', core: false },
  { no: '第二十六章', title: '富貴吉壽貧賤凶夭的看法', core: false },
  { no: '第二十七章', title: '父母兄弟妻子的看法', core: false },
  { no: '第二十八章', title: '女命的看法', core: false },
  { no: '第二十九章', title: '性情的看法', core: false },
  { no: '第三十章', title: '疾病的看法及體格檢查', core: false },
  { no: '第三十一章', title: '造命論', core: false },
  { no: '第三十二章', title: '瞎子算命的方法', core: false },
] as const
