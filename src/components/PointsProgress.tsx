import { MemberType } from '../lib/types'
import { getEligibility, eligibilityThresholdText, POINT_POOL } from '../lib/eligibility'

export function PointsProgress({ memberType, points }: { memberType: MemberType; points: number }) {
  const tier = getEligibility(memberType, points)
  const pct = Math.min(100, Math.round((points / POINT_POOL) * 100))

  const barColor =
    tier.status === 'eligible' ? 'bg-green-500' : tier.status === 'at_risk' ? 'bg-amber-500' : 'bg-red-500'

  return (
    <div>
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-3xl font-bold">{points}</span>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${tier.color}`}>{tier.label}</span>
      </div>
      <div className="w-full bg-neutral-200 rounded-full h-3 overflow-hidden">
        <div className={`h-3 ${barColor} transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-xs text-neutral-500 mt-1">{eligibilityThresholdText(memberType)}</p>
    </div>
  )
}
