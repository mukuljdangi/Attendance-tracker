import { MemberType } from './types'

// Thresholds sourced from the chapter's Spring Quarter point system doc.
// Percentages are all against a 250-point quarterly pool (175/0.70 = 250, etc).
export const POINT_POOL = 250

export interface EligibilityTier {
  status: 'eligible' | 'at_risk' | 'ineligible'
  label: string
  color: string
}

const THRESHOLDS: Record<MemberType, { eligible: number; atRisk: number | null; pct: number }> = {
  active: { eligible: 175, atRisk: 150, pct: 70 },
  senior: { eligible: 125, atRisk: null, pct: 50 },
  employed: { eligible: 150, atRisk: 125, pct: 60 },
}

export function getEligibility(memberType: MemberType, points: number): EligibilityTier {
  const t = THRESHOLDS[memberType]
  if (points >= t.eligible) {
    return { status: 'eligible', label: 'Eligible for retreat', color: 'text-green-700 bg-green-100' }
  }
  if (t.atRisk !== null && points >= t.atRisk) {
    return { status: 'at_risk', label: 'At risk', color: 'text-amber-700 bg-amber-100' }
  }
  return { status: 'ineligible', label: 'Ineligible', color: 'text-red-700 bg-red-100' }
}

export function eligibilityThresholdText(memberType: MemberType): string {
  const t = THRESHOLDS[memberType]
  if (t.atRisk !== null) {
    return `≥${t.eligible} pts (${t.pct}%) eligible · ${t.atRisk}–${t.eligible - 1} at risk · <${t.atRisk} ineligible`
  }
  return `≥${t.eligible} pts (${t.pct}%) eligible · <${t.eligible} ineligible`
}

export function memberTypeLabel(memberType: MemberType): string {
  return { active: 'Active', senior: 'Senior', employed: 'Employed' }[memberType]
}
