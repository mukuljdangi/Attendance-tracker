import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { MemberType, Profile, Role } from '../lib/types'
import { memberTypeLabel } from '../lib/eligibility'

export function ExecMembers() {
  const [members, setMembers] = useState<Profile[]>([])
  const [points, setPoints] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setLoading(true)
    const { data: profiles } = await supabase.from('profiles').select('*').order('full_name')
    const { data: pointsRows } = await supabase.from('member_points').select('member_id, total_points')
    setMembers(profiles ?? [])
    setPoints(Object.fromEntries((pointsRows ?? []).map((p) => [p.member_id, p.total_points])))
    setLoading(false)
  }

  async function updateRole(id: string, role: Role) {
    await supabase.from('profiles').update({ role }).eq('id', id)
    load()
  }

  async function updateMemberType(id: string, member_type: MemberType) {
    await supabase.from('profiles').update({ member_type }).eq('id', id)
    load()
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-lg font-semibold text-neutral-800 mb-4">Members</h1>
      {loading ? (
        <p className="text-sm text-neutral-400">Loading…</p>
      ) : (
        <div className="bg-white rounded-xl border border-neutral-200 divide-y divide-neutral-100">
          {members.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
              <div>
                <p className="text-sm font-medium">{m.full_name}</p>
                <p className="text-xs text-neutral-500">
                  {m.email} · {points[m.id] ?? 0} pts
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={m.member_type}
                  onChange={(e) => updateMemberType(m.id, e.target.value as MemberType)}
                  className="text-xs border border-neutral-300 rounded px-2 py-1"
                >
                  <option value="active">{memberTypeLabel('active')}</option>
                  <option value="senior">{memberTypeLabel('senior')}</option>
                  <option value="employed">{memberTypeLabel('employed')}</option>
                </select>
                <select
                  value={m.role}
                  onChange={(e) => updateRole(m.id, e.target.value as Role)}
                  className="text-xs border border-neutral-300 rounded px-2 py-1"
                >
                  <option value="member">Member</option>
                  <option value="exec">Exec</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
