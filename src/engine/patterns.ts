import { PATTERN_BY_ID, verificationLabel, type PatternRule } from '../data/rules'
import {
  CONTROLS,
  GENERATES,
  TEN_GOD_PATTERN,
  type Branch,
  type Element,
  type Stem,
  type TenGod,
} from './constants'
import {
  adjacentCombine,
  biJieVisible,
  branchHas,
  caiVisible,
  guanShaVisible,
  hasGod,
  isJianlu,
  isYuejie,
  isYueren,
  jealousCombine,
  monthClashed,
  monthMainGod,
  otherStems,
  revealedMonthGods,
  shiShangVisible,
  stemCombinedAway,
  strongController,
  supportVisible,
  weakController,
  yinVisible,
} from './inspect'
import { isBiJie, isCai, isGuanSha, isShiShang, isYin, mainHidden, tenGod } from './ganzhi'
import { earthBureauCount, hasSanheOrSanhui } from './relations'
import { hasAnyRoot, hasMainRoot } from './strength'
import type { Chart, ConditionHit, PatternCard, StrengthResult } from './types'

const HUAQI_ID: Record<Element, string> = {
  土: 'huaqi_tu',
  金: 'huaqi_jin',
  水: 'huaqi_shui',
  木: 'huaqi_mu',
  火: 'huaqi_huo',
}

const ZHUANWANG: {
  id: string
  masters: Stem[]
  element: Element
  months: Branch[]
}[] = [
  { id: 'quzhi', masters: ['甲', '乙'], element: '木', months: ['寅', '卯', '辰', '亥', '未'] },
  { id: 'yanshang', masters: ['丙', '丁'], element: '火', months: ['巳', '午', '未', '寅', '戌'] },
  { id: 'jiase', masters: ['戊', '己'], element: '土', months: ['辰', '戌', '丑', '未'] },
  { id: 'congge', masters: ['庚', '辛'], element: '金', months: ['申', '酉', '戌', '巳', '丑'] },
  { id: 'runxia', masters: ['壬', '癸'], element: '水', months: ['亥', '子', '丑', '申', '辰'] },
]

function ruleOf(id: string): PatternRule {
  const rule = PATTERN_BY_ID[id]
  if (!rule) throw new Error(`缺少格局規則：${id}`)
  return rule
}

function hits(texts: string[], flags: boolean[]): ConditionHit[] {
  return texts.map((text, index) => ({ text, hit: Boolean(flags[index]) }))
}

function card(
  id: string,
  grade: PatternCard['grade'],
  status: PatternCard['status'],
  evidence: string[],
  subtypes: string[],
  formationFlags: boolean[],
  breakingFlags: boolean[],
  rescueFlags: boolean[],
  note?: string,
): PatternCard {
  const rule = ruleOf(id)
  return {
    id,
    name: rule.name,
    category: rule.category,
    subcategory: rule.subcategory,
    verificationStatus: rule.verificationStatus,
    verificationLabel: verificationLabel(rule.verificationStatus),
    chapters: rule.bookChapters,
    bookVolume: rule.bookVolume,
    grade,
    status,
    subtypes,
    evidence,
    formation: hits(rule.formationConditions, formationFlags),
    breaking: hits(rule.breakingConditions, breakingFlags),
    rescue: hits(rule.rescueConditions, rescueFlags),
    favorable: rule.favorableUnfavorableSummary,
    note,
  }
}

function statusFrom(broken: boolean, rescued: boolean, formed: boolean): PatternCard['status'] {
  if (broken && rescued) return '救應'
  if (broken) return '破格'
  if (formed) return '成格'
  return '待參'
}

function bureauFormed(chart: Chart, element: Element): boolean {
  if (element === '土') return earthBureauCount(chart) >= 3
  return hasSanheOrSanhui(chart, element)
}

function bureauAbsorbs(chart: Chart, element: Element, branch: Branch): boolean {
  const branches = chart.pillars.map((pillar) => pillar.branch)
  if (element === '金' && branch === '巳' && (['巳', '酉', '丑'] as Branch[]).every((item) => branches.includes(item))) {
    return true
  }
  if (element === '水' && branch === '辰' && (['申', '子', '辰'] as Branch[]).every((item) => branches.includes(item))) {
    return true
  }
  if (element === '水' && branch === '丑' && (['亥', '子', '丑'] as Branch[]).every((item) => branches.includes(item))) {
    return true
  }
  if (element === '土' && ['辰', '戌', '丑', '未'].includes(branch)) return true
  return false
}

function officerBreaks(chart: Chart, element: Element): { visible: boolean; rooted: boolean } {
  const visible = otherStems(chart).some((item) => isGuanSha(tenGod(chart.dayMaster, item.stem)))
  const rooted = chart.pillars.some((pillar) => {
    if (bureauAbsorbs(chart, element, pillar.branch)) return false
    return isGuanSha(tenGod(chart.dayMaster, mainHidden(pillar.branch)))
  })
  return { visible, rooted }
}

function detectHuaqi(chart: Chart, strength: StrengthResult): PatternCard | null {
  const combo = adjacentCombine(chart)
  if (!combo) return null
  const id = HUAQI_ID[combo.element]
  const rule = ruleOf(id)
  const favorable = (rule.detectionRules.favorableMonths as Branch[]) ?? []
  const monthOk = favorable.includes(chart.month.branch)
  const bureau = bureauFormed(chart, combo.element)
  const jealous = jealousCombine(chart)
  const strongBreak = strongController(chart, combo.element)
  const weakBreak = weakController(chart, combo.element)
  const evidence = [
    `日干${chart.dayMaster}與${combo.position}${combo.partner}緊貼五合，化神為${combo.element}。`,
    monthOk ? `月支${chart.month.branch}屬化神得令或助化之月。` : `月支${chart.month.branch}非化神當令之月。`,
    bureau ? `地支已成${combo.element}局或土勢。` : `地支尚未成${combo.element}局。`,
  ]
  if (jealous) evidence.push('天干見爭合妒合，化氣不純。')
  if (strongBreak) evidence.push(`剋化神之${CONTROLS_NAME(combo.element)}透干通根，化氣受破。`)
  if (weakBreak) evidence.push(`微見剋化神之氣，力量較輕。`)

  const trueHua = monthOk && !jealous && !strongBreak && (bureau || monthOk) && strength.supportRatio < 0.92
  const fakeHua = !trueHua && !jealous && (bureau || monthOk) && !strongBreak
  if (!trueHua && !fakeHua) return null

  const broken = jealous || strongBreak
  const rescued = broken && (yinVisible(chart) > 0 || shiShangVisible(chart) > 0)
  return card(
    id,
    trueHua ? '真格' : '假格',
    statusFrom(broken, rescued, !broken),
    evidence,
    [trueHua ? '真化氣' : '假化氣'],
    [!jealous, monthOk || bureau, !strongBreak],
    [strongBreak, jealous],
    [rescued, weakBreak && !strongBreak],
    trueHua ? undefined : '假化氣格，另附普通格局供參。',
  )
}

function CONTROLS_NAME(element: Element): Element {
  const found = (Object.keys(CONTROLS) as Element[]).find((key) => CONTROLS[key] === element)
  return found ?? element
}

function detectZhuanwang(chart: Chart, strength: StrengthResult): PatternCard | null {
  const spec = ZHUANWANG.find((item) => item.masters.includes(chart.dayMaster))
  if (!spec) return null
  if (!spec.months.includes(chart.month.branch)) return null
  const formed = bureauFormed(chart, spec.element)
  if (!formed) return null
  const ratio = strength.supportRatio
  const officers = officerBreaks(chart, spec.element)
  const officer = officers.visible || officers.rooted
  const officerRooted = officers.rooted
  const officerVisible = officers.visible
  const controlled =
    officerVisible &&
    (shiShangVisible(chart) > 0 || otherStems(chart).some((item) => stemCombinedAway(chart, item.stem) && isGuanSha(tenGod(chart.dayMaster, item.stem))))
  const evidence = [
    `日干${chart.dayMaster}屬${spec.element}，月支${chart.month.branch}在專旺可取之月。`,
    `地支成${spec.element}局或土勢，生扶比例 ${(ratio * 100).toFixed(0)}%。`,
    officer ? '盤中見官殺之氣。' : '盤中不見官殺犯旺。',
  ]
  const trueOne = ratio >= 0.75 && !officerRooted && !(officerVisible && !controlled) && strength.deling >= 30
  const fakeOne = !trueOne && ratio >= 0.68 && officerVisible && !officerRooted && controlled
  if (!trueOne && !fakeOne) return null
  const broken = officerRooted || (officerVisible && !controlled)
  const rescued = broken && controlled
  return card(
    spec.id,
    trueOne ? '真格' : '假格',
    statusFrom(broken, rescued, !broken && ratio >= 0.75),
    evidence,
    [trueOne ? '真專旺' : '假專旺'],
    [true, formed, !officerRooted],
    [officerRooted, caiVisible(chart) >= 2],
    [rescued],
    fakeOne ? '假專旺，另附普通格局供參。' : undefined,
  )
}

function dominantWeakGod(chart: Chart): '財' | '官' | '殺' | '兒' | '勢' {
  const cai = caiVisible(chart) + chart.pillars.filter((p) => isCai(tenGod(chart.dayMaster, mainHidden(p.branch)))).length
  const guan = (hasGod(chart, '正官', true) ? 2 : 0) + chart.pillars.filter((p) => tenGod(chart.dayMaster, mainHidden(p.branch)) === '正官').length
  const sha = (hasGod(chart, '七殺', true) ? 2 : 0) + chart.pillars.filter((p) => tenGod(chart.dayMaster, mainHidden(p.branch)) === '七殺').length
  const er = shiShangVisible(chart) + chart.pillars.filter((p) => isShiShang(tenGod(chart.dayMaster, mainHidden(p.branch)))).length
  const entries: ['財' | '官' | '殺' | '兒', number][] = [
    ['財', cai],
    ['官', guan],
    ['殺', sha],
    ['兒', er],
  ]
  entries.sort((a, b) => b[1] - a[1])
  const top = entries[0]
  const second = entries[1]
  if (top[1] === 0) return '勢'
  if (second[1] >= top[1] - 1 && second[1] > 0 && top[1] < second[1] + 2) return '勢'
  return top[0]
}

function detectCong(chart: Chart, strength: StrengthResult): PatternCard | null {
  const zhuanwangLike = ZHUANWANG.some(
    (item) => item.masters.includes(chart.dayMaster) && bureauFormed(chart, item.element),
  )

  if (strength.total >= 75 && !zhuanwangLike && strength.supportRatio >= 0.72) {
    const bi = biJieVisible(chart) + chart.pillars.filter((p) => isBiJie(tenGod(chart.dayMaster, mainHidden(p.branch)))).length
    const yin = yinVisible(chart) + chart.pillars.filter((p) => isYin(tenGod(chart.dayMaster, mainHidden(p.branch)))).length
    const caiGuan = caiVisible(chart) + guanShaVisible(chart)
    const id = bi >= yin ? 'congwang' : 'congqiang'
    const broken = guanShaVisible(chart) > 0 && id === 'congwang' ? caiGuan > 0 && guanShaVisible(chart) > 0 : caiVisible(chart) > 0 && id === 'congqiang'
    const fake = broken && (shiShangVisible(chart) > 0 || biJieVisible(chart) > 0)
    if (caiGuan === 0 || fake) {
      return card(
        id,
        broken ? '假格' : '真格',
        statusFrom(broken, fake, !broken),
        [
          `日主旺衰 ${strength.total} 分，生扶比例 ${(strength.supportRatio * 100).toFixed(0)}%。`,
          `比劫勢 ${bi}、印星勢 ${yin}，未成五專旺地支局。`,
          caiGuan === 0 ? '不見有力財官破旺。' : '微見財官，須辨真假。',
        ],
        [id === 'congwang' ? '從旺' : '從強'],
        [strength.total >= 75, caiGuan === 0 || fake, true],
        [broken, false],
        [fake],
        broken ? '假從，另附普通格局供參。' : undefined,
      )
    }
  }

  const outOfSeason = strength.deling < 20
  const noMainRoot = !hasMainRoot(chart)
  if (!outOfSeason || !noMainRoot) return null

  const support = supportVisible(chart)
  const residualRoot = hasAnyRoot(chart)
  const trueFollow = support === 0 && !residualRoot && yinVisible(chart) === 0
  const fakeFollow = !trueFollow && support + yinVisible(chart) <= 1 && strength.total <= 39
  if (!trueFollow && !fakeFollow) return null

  const kind = dominantWeakGod(chart)
  const id =
    kind === '財' ? 'congcai' : kind === '官' ? 'congguan' : kind === '殺' ? 'congsha' : kind === '兒' ? 'conger' : 'congshi'

  let broken = supportVisible(chart) > 0 || yinVisible(chart) > 0
  if (id === 'congguan' && hasGod(chart, '傷官', true)) broken = true
  if (id === 'congsha' && shiShangVisible(chart) > 0) broken = true
  if (id === 'conger' && (yinVisible(chart) > 0 || guanShaVisible(chart) > 0)) broken = true
  if (id === 'congshi' && shiShangVisible(chart) > 0 && guanShaVisible(chart) > 0 && caiVisible(chart) === 0) broken = true
  const rescued = broken && caiVisible(chart) > 0

  return card(
    id,
    trueFollow ? '真格' : '假格',
    statusFrom(broken, rescued, !broken),
    [
      `日主失令（得令 ${strength.deling} 分），地支無本氣比劫根。`,
      trueFollow ? '全盤無比印生扶，論真從。' : '僅見微弱生扶或餘氣根，論假從。',
      `外勢主導歸類為${kind === '勢' ? '財官食傷並見' : kind}。`,
    ],
    [trueFollow ? '真從' : '假從'],
    [true, trueFollow || fakeFollow, true],
    [broken, yinVisible(chart) > 0],
    [rescued],
    trueFollow ? undefined : '假從格，另附普通格局供參。',
  )
}

function detectLiangshen(chart: Chart): PatternCard | null {
  const power = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 } as Record<Element, number>
  for (const pillar of chart.pillars) {
    power[pillar.stemElement] += 1
    power[pillar.branchElement] += 1
  }
  const ranked = (Object.entries(power) as [Element, number][]).sort((a, b) => b[1] - a[1])
  const [first, second, third] = ranked
  if (third[1] > 0) return null
  if (first[1] + second[1] < 8) return null
  const ratio = second[1] / first[1]
  if (ratio < 0.35 / 0.65 || first[1] > 5) return null
  const sheng = GENERATES[first[0]] === second[0] || GENERATES[second[0]] === first[0]
  const ke = CONTROLS[first[0]] === second[0] || CONTROLS[second[0]] === first[0]
  if (!sheng && !ke) return null
  return card(
    'liangshen',
    '參考',
    '待參',
    [
      `天干與地支本氣集中於${first[0]}、${second[0]}，字數 ${first[1]}:${second[1]}。`,
      sheng ? '兩神相生。' : '兩神相剋。',
      '第三種五行未見於天干與地支本氣。',
    ],
    [sheng ? '兩神相生' : '兩神相剋'],
    [true, true, true],
    [false, first[1] >= 6],
    [ke],
    '兩神成象格來源待核，僅供對照。',
  )
}

function patternIdFromGod(god: TenGod): string | null {
  if (god === '日主' || god === '比肩' || god === '劫財') return null
  return TEN_GOD_PATTERN[god]
}

function chooseOrdinary(chart: Chart): { id: string; evidence: string[]; companions: string[]; note?: string } {
  const evidence: string[] = []
  const companions: string[] = []
  if (isJianlu(chart)) {
    evidence.push(`月支${chart.month.branch}為日主${chart.dayMaster}之臨官建祿。`)
    for (const item of revealedMonthGods(chart)) {
      const id = patternIdFromGod(item.god)
      if (id) companions.push(id)
    }
    return { id: 'jianlu', evidence, companions, note: companions.length ? '月令另有藏干透出，列為兼格／用神參考。' : undefined }
  }
  if (isYueren(chart) || isYuejie(chart)) {
    evidence.push(
      isYueren(chart)
        ? `月支${chart.month.branch}為日主${chart.dayMaster}之帝旺陽刃。`
        : `月支${chart.month.branch}為陰干月劫，附論月劫格。`,
    )
    for (const item of revealedMonthGods(chart)) {
      const id = patternIdFromGod(item.god)
      if (id) companions.push(id)
    }
    return { id: 'yueren', evidence, companions }
  }

  const revealed = revealedMonthGods(chart)
  const main = chart.month.hidden[0]
  const mainRevealed = revealed.find((item) => item.role === '本氣')
  if (mainRevealed) {
    const id = patternIdFromGod(mainRevealed.god) ?? (mainRevealed.god === '劫財' ? 'yueren' : 'jianlu')
    evidence.push(`月支${chart.month.branch}本氣${main.stem}透干，十神為${mainRevealed.god}。`)
    for (const item of revealed.filter((entry) => entry.role !== '本氣')) {
      const companion = patternIdFromGod(item.god)
      if (companion && companion !== id) companions.push(companion)
    }
    return { id, evidence, companions }
  }
  if (revealed.length > 0) {
    const ranked = [...revealed].sort((a, b) => Number(b.rooted) - Number(a.rooted))
    const chosen = ranked[0]
    const id = patternIdFromGod(chosen.god) ?? (chosen.god === '劫財' ? 'yueren' : 'jianlu')
    evidence.push(`月支本氣未透，取透出之${chosen.role}${chosen.stem}（${chosen.god}）立格。`)
    for (const item of ranked.slice(1)) {
      const companion = patternIdFromGod(item.god)
      if (companion && companion !== id) companions.push(companion)
    }
    return { id, evidence, companions }
  }
  const god = monthMainGod(chart)
  const id = patternIdFromGod(god)
  if (!id) {
    evidence.push(`月支本氣為比劫而未入建祿月刃，改依月令本氣十神再參。`)
    return { id: 'jianlu', evidence, companions }
  }
  evidence.push(`月支藏干全不透干，取月支${chart.month.branch}本氣${main.stem}（${god}）立格。`)
  return { id, evidence, companions }
}

function evaluateOrdinary(chart: Chart, strength: StrengthResult, id: string, evidence: string[]): PatternCard {
  const subtypes: string[] = []
  const guan = hasGod(chart, '正官', true)
  const sha = hasGod(chart, '七殺', true)
  const cai = caiVisible(chart) > 0
  const yin = yinVisible(chart) > 0
  const shi = hasGod(chart, '食神', true)
  const shang = hasGod(chart, '傷官', true)
  const xiao = hasGod(chart, '偏印', true)
  const bi = biJieVisible(chart) > 0
  let broken = false
  let rescued = false
  let formed = true

  if (id === 'zhengguan') {
    if (cai && strength.total >= 45) subtypes.push('財旺生官')
    if (yin) subtypes.push('官印相生')
    if (shang && yin) subtypes.push('佩印護官')
    if (shang) {
      broken = true
      if (yin || cai) rescued = true
    }
    if (guan && sha && !stemCombinedAway(chart, otherStems(chart).find((item) => tenGod(chart.dayMaster, item.stem) === '七殺')?.stem ?? chart.dayMaster)) {
      broken = true
      if (otherStems(chart).some((item) => tenGod(chart.dayMaster, item.stem) === '七殺' && stemCombinedAway(chart, item.stem))) rescued = true
    }
    if (monthClashed(chart)) broken = true
    formed = !broken || rescued
  } else if (id === 'qisha') {
    if (shi && !xiao) subtypes.push('食神制殺')
    if (yin) subtypes.push('殺印相生')
    if (isYueren(chart) || chart.pillars.some((p) => p.changsheng === '帝旺')) subtypes.push('陽刃駕殺')
    if (guan && sha) subtypes.push('合殺留官')
    if (strength.total < 40 && !yin && !shi && cai) broken = true
    if (shi && xiao && !hasGod(chart, '偏財', true)) broken = true
    if (yin && caiVisible(chart) >= 2) broken = true
    if (xiao && hasGod(chart, '偏財', true)) rescued = true
    if (strength.total < 45 && yin) rescued = true
    formed = (shi || yin || isYueren(chart)) && (!broken || rescued)
  } else if (id === 'zhengcai' || id === 'piancai') {
    if (guan || sha) subtypes.push('財旺生官')
    if (shiShangVisible(chart) > 0) subtypes.push(id === 'zhengcai' ? '食神生財' : '食傷生財')
    if (yin && strength.total < 50) subtypes.push(id === 'zhengcai' ? '財格佩印' : '財格用印')
    if (biJieVisible(chart) >= 2 && !guan && !sha && shiShangVisible(chart) === 0) broken = true
    if (strength.total < 30 && !bi && !yin) broken = true
    if (broken && (guan || sha || shiShangVisible(chart) > 0)) rescued = true
    formed = strength.total >= 40 || rescued || yin
  } else if (id === 'zhengyin' || id === 'pianyin') {
    if (guan) subtypes.push(id === 'zhengyin' ? '官印相生' : '偏印化殺')
    if (sha) subtypes.push('殺印相生')
    if (shiShangVisible(chart) > 0 && strength.total >= 55) subtypes.push(id === 'zhengyin' ? '印旺用食傷' : '偏印用財')
    if (id === 'pianyin' && cai) subtypes.push('偏印用財')
    if (caiVisible(chart) >= 2 && !guan && biJieVisible(chart) === 0) {
      broken = true
      subtypes.push('貪財壞印（破格）')
    }
    if (id === 'pianyin' && shi && !cai) {
      broken = true
      subtypes.push('梟印奪食（破格）')
    }
    if (broken && (guan || bi || cai)) rescued = true
    formed = !broken || rescued
  } else if (id === 'shishen') {
    if (cai) subtypes.push('食神生財')
    if (sha) subtypes.push('食神制殺')
    if (strength.total >= 55 && !xiao) subtypes.push('食神吐秀')
    if (xiao && !hasGod(chart, '偏財', true)) broken = true
    if (strength.total < 35 && !bi && !yin) broken = true
    if (xiao && hasGod(chart, '偏財', true)) rescued = true
    formed = !broken || rescued
  } else if (id === 'shangguan') {
    if (yin) subtypes.push('傷官佩印')
    if (cai) subtypes.push('傷官生財')
    if (sha) subtypes.push('傷官駕殺')
    if (!guan && !hasGod(chart, '正官')) subtypes.push('傷官傷盡')
    const winterMetalWater =
      (chart.month.branch === '亥' || chart.month.branch === '子' || chart.month.branch === '丑') &&
      (chart.dayMasterElement === '金' || chart.dayMasterElement === '水')
    if (guan && !cai && !yin && !winterMetalWater) {
      broken = true
      subtypes.push('傷官見官（破格警訊）')
    }
    if (guan && (cai || yin)) rescued = true
    formed = !broken || rescued
  } else if (id === 'jianlu') {
    if (guan) subtypes.push('建祿用官')
    if (cai) subtypes.push('建祿用財')
    if (sha) subtypes.push('建祿用殺')
    if (shiShangVisible(chart) > 0) subtypes.push('建祿用食傷')
    if (!guan && !sha && !cai && shiShangVisible(chart) === 0) broken = true
    if (guan && shang && !yin) broken = true
    if (cai && biJieVisible(chart) >= 2 && !guan && !sha && shiShangVisible(chart) === 0) broken = true
    if (broken && (yin || shiShangVisible(chart) > 0 || guan || sha)) rescued = true
    formed = !broken || rescued
  } else if (id === 'yueren') {
    if (sha) subtypes.push('陽刃駕殺')
    if (guan) subtypes.push('陽刃用官')
    if (shiShangVisible(chart) > 0) subtypes.push('陽刃用食傷')
    if (!guan && !sha && shiShangVisible(chart) === 0 && cai) broken = true
    if (monthClashed(chart)) broken = true
    if (guan && shang && !yin) broken = true
    if (broken && (sha || guan || shiShangVisible(chart) > 0)) rescued = true
    formed = (!broken || rescued) && (sha || guan || shiShangVisible(chart) > 0)
  }

  const rule = ruleOf(id)
  return card(
    id,
    '正格',
    statusFrom(broken, rescued, formed),
    evidence,
    subtypes,
    rule.formationConditions.map((_, index) => (index === 0 ? formed || !broken : !broken || rescued)),
    rule.breakingConditions.map((_, index) => broken && index === 0),
    rule.rescueConditions.map((_, index) => rescued && index === 0),
  )
}

function miscCard(id: string, evidence: string[], formed: boolean, broken: boolean): PatternCard {
  const rule = ruleOf(id)
  return card(
    id,
    '參考',
    broken ? '破格' : formed ? '成格' : '待參',
    evidence,
    [],
    rule.formationConditions.map(() => formed),
    rule.breakingConditions.map(() => broken),
    rule.rescueConditions.map(() => false),
    '傳統雜格來源待核，不覆蓋主格局。',
  )
}

export function detectMisc(chart: Chart): PatternCard[] {
  const found: PatternCard[] = []
  const day = chart.day.name
  const branches = chart.pillars.map((pillar) => pillar.branch)
  const stems = chart.pillars.map((pillar) => pillar.stem)
  const has = (branch: Branch) => branches.includes(branch)
  const visibleGuanSha = guanShaVisible(chart) > 0

  if ((day === '庚子' || day === '壬子') && branchHas(chart, '子') >= 2 && !has('午') && !has('丑') && !visibleGuanSha) {
    found.push(miscCard('feitian_luma', [`日柱${day}，地支見${branchHas(chart, '子')}子，未見午填實、丑合絆與明官殺。`], true, false))
  }
  if ((day === '辛亥' || day === '癸亥') && branchHas(chart, '亥') >= 2 && !has('巳') && !has('寅') && !visibleGuanSha) {
    found.push(miscCard('feitian_luma', [`日柱${day}，地支見${branchHas(chart, '亥')}亥，未見巳填實、寅合絆與明官殺。`], true, false))
  }
  if (day === '丙午' && branchHas(chart, '午') >= 2 && !has('子') && !has('未') && !visibleGuanSha) {
    found.push(miscCard('daochong_luma', ['日柱丙午，地支多午，未見子填實、未合絆與明水官殺。'], true, false))
  }
  if (day === '丁巳' && branchHas(chart, '巳') >= 2 && !has('亥') && !has('申') && !visibleGuanSha) {
    found.push(miscCard('daochong_luma', ['日柱丁巳，地支多巳，未見亥填實、申合絆與明水官殺。'], true, false))
  }
  if (chart.day.stem === '庚' && ['庚申', '庚子', '庚辰'].includes(day)) {
    const full = (['申', '子', '辰'] as Branch[]).every((branch) => has(branch))
    const threeShen = branchHas(chart, '申') >= 3
    if ((full || threeShen) && !has('巳') && !has('午') && !has('寅') && !has('戌') && !stems.includes('丙') && !stems.includes('丁')) {
      found.push(miscCard('jinglancha', [full ? '庚日地支申子辰全。' : '庚日地支三申。', '未見火土財官填實。'], true, false))
    }
  }
  if (chart.dayMaster === '乙' && chart.hour.name === '丙子' && !visibleGuanSha && !has('申') && !has('酉') && !has('午') && !has('丑') && !has('未')) {
    found.push(miscCard('liuyi_shugui', ['乙日丙子時，未見明官殺與午沖、丑合、未穿。'], true, false))
  }
  if (day === '壬辰' && (branchHas(chart, '辰') >= 2 || branchHas(chart, '寅') >= 2) && !has('戌') && !has('酉')) {
    found.push(miscCard('renqi_longbei', ['日柱壬辰，地支重辰或重寅，未見戌填實與酉合。'], true, false))
  }
  if (['乙丑', '己巳', '癸酉'].includes(chart.hour.name)) {
    const fire = chart.pillars.some((pillar) => pillar.stemElement === '火' || pillar.branchElement === '火')
    found.push(
      miscCard(
        'jinshen',
        [`時柱${chart.hour.name}為金神。`, fire ? '命局見火，有制伏之象。' : '命局火氣未顯，成格條件較弱。'],
        fire,
        !fire,
      ),
    )
  }
  if (['壬辰', '庚戌', '庚辰', '戊戌'].includes(day)) {
    found.push(miscCard('kuigang', [`日柱${day}為魁罡日。`], true, monthClashed(chart)))
  }
  if (['甲寅', '丙辰', '戊辰', '庚辰', '壬戌'].includes(day)) {
    found.push(miscCard('ride', [`日柱${day}為日德。`], true, monthClashed(chart)))
  }
  if (['丁酉', '丁亥', '癸巳', '癸卯'].includes(day)) {
    found.push(miscCard('rigui', [`日柱${day}自坐天乙貴人。`], !chart.day.kongwang, chart.day.kongwang || monthClashed(chart)))
  }
  if (chart.dayMaster === '辛' && chart.hour.name === '戊子' && branchHas(chart, '子') === 1 && !has('午') && !has('丑') && !stems.includes('丙') && !stems.includes('丁') && !has('巳') && !has('午')) {
    found.push(miscCard('liuyin_chaoyang', ['辛日戊子時，單子無沖合，未見明火官殺。'], true, false))
  }
  const gongLu = [
    ['癸亥', '癸丑', '子'],
    ['癸丑', '癸亥', '子'],
    ['丁巳', '丁未', '午'],
    ['己未', '己巳', '午'],
    ['戊辰', '戊午', '巳'],
  ]
  const gongGui = [
    ['甲申', '甲戌', '酉'],
    ['甲寅', '甲子', '丑'],
    ['戊申', '戊午', '未'],
    ['辛丑', '辛卯', '寅'],
    ['乙未', '乙巳', '午'],
  ]
  for (const [dayPillar, hourPillar, arch] of [...gongLu, ...gongGui]) {
    if (day === dayPillar && chart.hour.name === hourPillar && !has(arch as Branch)) {
      found.push(miscCard('gonglu_gonggui', [`日柱${day}、時柱${hourPillar}，虛拱${arch}，四柱未填實。`], true, false))
    }
  }
  if (['辰', '戌', '丑', '未'].includes(chart.month.branch)) {
    const revealed = revealedMonthGods(chart).filter((item) => isCai(item.god) || isGuanSha(item.god) || isYin(item.god) || isShiShang(item.god))
    if (revealed.length > 0) {
      found.push(miscCard('zaqi_caiguan', [`生於${chart.month.branch}月，庫中${revealed.map((item) => item.stem + item.god).join('、')}透干。`], true, revealed.length > 2))
    }
  }
  if (stems.every((stem) => stem === stems[0])) {
    found.push(miscCard('tianyuan_yiqi', [`四柱天干同為${stems[0]}。`], true, false))
  }
  if (branches.every((branch) => branch === branches[0])) {
    found.push(miscCard('dizhi_yiqi', [`四柱地支同為${branches[0]}。`], true, false))
  }
  return found
}

export type OrdinaryChoice = ReturnType<typeof chooseOrdinary>

export function evaluatePatterns(chart: Chart, strength: StrengthResult): {
  main: PatternCard
  ordinaryReference?: PatternCard
  companions: PatternCard[]
  misc: PatternCard[]
  pipeline: string[]
} {
  const pipeline: string[] = []
  const ordinaryChoice = chooseOrdinary(chart)
  const ordinary = evaluateOrdinary(chart, strength, ordinaryChoice.id, ordinaryChoice.evidence)
  const companions = ordinaryChoice.companions.map((id) => {
    const companion = evaluateOrdinary(chart, strength, id, [`月令兼見，列為兼格參考。`])
    companion.grade = '兼格'
    return companion
  })

  const huaqi = detectHuaqi(chart, strength)
  pipeline.push(huaqi ? `階段一：命中${huaqi.name}（${huaqi.grade}）。` : '階段一：未成化氣格。')
  const zhuanwang = huaqi?.grade === '真格' ? null : detectZhuanwang(chart, strength)
  pipeline.push(zhuanwang ? `階段二：命中${zhuanwang.name}（${zhuanwang.grade}）。` : '階段二：未成專旺格。')
  const cong = huaqi?.grade === '真格' || zhuanwang?.grade === '真格' ? null : detectCong(chart, strength)
  pipeline.push(cong ? `階段三：命中${cong.name}（${cong.grade}）。` : '階段三：未成從格。')
  const liangshen =
    huaqi?.grade === '真格' || zhuanwang?.grade === '真格' || cong?.grade === '真格' ? null : detectLiangshen(chart)
  pipeline.push(liangshen ? '階段四：命中兩神成象格（來源待核）。' : '階段四：未成兩神成象。')

  const special = [huaqi, zhuanwang, cong, liangshen].find((item) => item && item.grade === '真格')
    ?? [huaqi, zhuanwang, cong].find((item) => item && item.grade === '假格')
    ?? liangshen

  let main = ordinary
  let ordinaryReference: PatternCard | undefined
  if (special && special.grade === '真格') {
    main = special
    pipeline.push(`階段五：真特別格局成立，普通格局${ordinary.name}僅作對照。`)
    ordinaryReference = ordinary
  } else if (special && special.grade === '假格') {
    main = special
    ordinaryReference = ordinary
    pipeline.push(`階段五：假特別格局並列普通格局${ordinary.name}供參。`)
  } else if (special && special.id === 'liangshen') {
    main = special
    ordinaryReference = ordinary
    pipeline.push(`階段五：兩神成象來源待核，並列普通格局${ordinary.name}。`)
  } else {
    pipeline.push(`階段五：依月令取格，主格局為${ordinary.name}。`)
  }

  const misc = detectMisc(chart)
  pipeline.push(misc.length ? `階段六：另見 ${misc.length} 項傳統雜格候選，獨立附列。` : '階段六：未見傳統雜格候選。')

  return { main, ordinaryReference, companions, misc, pipeline }
}

export function patternCatalogSize(): number {
  return Object.keys(PATTERN_BY_ID).length
}
