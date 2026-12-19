import {
  BRANCH_CLASH,
  BRANCH_COMBINE,
  BRANCH_HARM,
  SANHE,
  SANHUI,
  SELF_XING,
  XING_GROUPS,
  type Branch,
} from './constants'
import type { Chart, RelationHit } from './types'

const PILLAR_LABEL: Record<string, string> = {
  year: '年支',
  month: '月支',
  day: '日支',
  hour: '時支',
}

export function chartBranches(chart: Chart): { key: string; branch: Branch }[] {
  return chart.pillars.map((pillar) => ({ key: pillar.key, branch: pillar.branch }))
}

export function analyzeRelations(chart: Chart): RelationHit[] {
  const items = chartBranches(chart)
  const hits: RelationHit[] = []
  const seen = new Set<string>()

  const push = (hit: RelationHit) => {
    const key = `${hit.kind}:${hit.name}:${hit.members.join(',')}`
    if (seen.has(key)) return
    seen.add(key)
    hits.push(hit)
  }

  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const a = items[i]
      const b = items[j]
      const left = `${PILLAR_LABEL[a.key]}${a.branch}`
      const right = `${PILLAR_LABEL[b.key]}${b.branch}`
      if (BRANCH_CLASH[a.branch] === b.branch) {
        push({ kind: '六沖', name: `${left}與${right}相沖`, members: [left, right] })
      }
      if (BRANCH_COMBINE[a.branch] === b.branch) {
        push({ kind: '六合', name: `${left}與${right}六合`, members: [left, right] })
      }
      if (BRANCH_HARM[a.branch] === b.branch) {
        push({ kind: '六害', name: `${left}與${right}相害`, members: [left, right] })
      }
      if (
        (a.branch === '子' && b.branch === '卯') ||
        (a.branch === '卯' && b.branch === '子')
      ) {
        push({ kind: '相刑', name: `${left}與${right}相刑`, members: [left, right] })
      }
      if (a.branch === b.branch && SELF_XING.includes(a.branch)) {
        push({ kind: '自刑', name: `${left}與${right}自刑`, members: [left, right] })
      }
    }
  }

  const branches = items.map((item) => item.branch)
  for (const group of SANHE) {
    if (group.branches.every((branch) => branches.includes(branch))) {
      push({
        kind: '三合',
        name: group.name,
        members: group.branches.map((branch) => branch),
      })
    }
  }
  for (const group of SANHUI) {
    if (group.branches.every((branch) => branches.includes(branch))) {
      push({
        kind: '三會',
        name: group.name,
        members: group.branches.map((branch) => branch),
      })
    }
  }
  for (const group of XING_GROUPS) {
    if (group.branches.length === 3 && group.branches.every((branch) => branches.includes(branch))) {
      push({ kind: '三刑', name: group.name, members: [...group.branches] })
    }
  }

  return hits
}

export function branchClashed(chart: Chart, branch: Branch): boolean {
  return chart.pillars.some((pillar) => pillar.branch === BRANCH_CLASH[branch] && pillar.branch !== branch)
}

export function hasSanheOrSanhui(chart: Chart, element: string): boolean {
  const branches = chart.pillars.map((pillar) => pillar.branch)
  return (
    SANHE.some((group) => group.element === element && group.branches.every((branch) => branches.includes(branch))) ||
    SANHUI.some((group) => group.element === element && group.branches.every((branch) => branches.includes(branch)))
  )
}

export function earthBureauCount(chart: Chart): number {
  return chart.pillars.filter((pillar) => ['辰', '戌', '丑', '未'].includes(pillar.branch)).length
}
