import { buildChartFromBirth, buildChartFromPillars, countElements, type BirthInput, type PillarInput } from './chart'
import { parseBirthCode } from './code'
import { evaluatePatterns } from './patterns'
import { analyzeRelations } from './relations'
import { evaluateStrength } from './strength'
import type { AnalysisResult, Chart } from './types'

export function analyzeChart(chart: Chart): AnalysisResult {
  const relations = analyzeRelations(chart)
  const elements = countElements(chart)
  const strength = evaluateStrength(chart)
  const patterns = evaluatePatterns(chart, strength)
  return {
    chart,
    relations,
    elements,
    strength,
    main: patterns.main,
    ordinaryReference: patterns.ordinaryReference,
    companions: patterns.companions,
    misc: patterns.misc,
    pipeline: patterns.pipeline,
  }
}

export function analyzeBirth(input: BirthInput): AnalysisResult {
  return analyzeChart(buildChartFromBirth(input))
}

export function analyzeCode(code: string, fallbackLongitude?: number): AnalysisResult {
  const parsed = parseBirthCode(code, fallbackLongitude)
  return analyzeBirth({
    year: parsed.year,
    month: parsed.month,
    day: parsed.day,
    hour: parsed.hour,
    minute: parsed.minute,
    gender: parsed.gender,
    longitude: parsed.longitude,
    place: parsed.place,
    name: parsed.name,
    mode: 'code',
    code: parsed.raw,
  })
}

export function analyzePillars(input: PillarInput): AnalysisResult {
  return analyzeChart(buildChartFromPillars(input))
}
