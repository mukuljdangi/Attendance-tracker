import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabaseClient'
import { Event } from '../lib/types'
import { PointsProgress } from '../components/PointsProgress'
import { EventCard } from '../components/EventCard'

export function MemberDashboard() {
  const { profile } = useAuth()
  const [points, setPoints] = useState(0)
  const [semesterName, setSemesterName] = useState('')
  const [upcoming, setUpcoming] = useState<Event[]>([])
  const [recent, setRecent] = useState<Event[]>([])
  const [attendedIds, setAttendedIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profile) return
    load()
  }, [profile])

  async function load() {
    if (!profile) return
    setLoading(true)

    const { data: pointsRow } = await supabase
      .from('member_points')
      .select('*')
      .eq('member_id', profile.id)
      .maybeSingle()

    setPoints(pointsRow?.total_points ?? 0)
    setSemesterName(pointsRow?.semester_name ?? '')

    const today = new Date().toISOString().slice(0, 10)

    const { data: upcomingEvents } = await supabase
      .from('events')
      .select('*')
      .gte('event_date', today)
      .order('event_date', { ascending: true })

    const { data: pastEvents } = await supabase
      .from('events')
      .select('*')
      .lt('event_date', today)
      .order('event_date', { ascending: false })
      .limit(10)

    const { data: myAttendance } = await supabase.from('attendance').select('event_id').eq('member_id', profile.id)

    setUpcoming(upcomingEvents ?? [])
    setRecent(pastEvents ?? [])
    setAttendedIds(new Set((myAttendance ?? []).map((a) => a.event_id)))
    setLoading(false)
  }

  if (!profile) return null

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-white rounded-xl border border-neutral-200 p-5">
        <p className="text-sm text-neutral-500 mb-2">
          {semesterName || 'Current semester'} · {profile.full_name}
        </p>
        <PointsProgress memberType={profile.member_type} points={points} />
      </div>

      <div>
        <h2 className="font-semibold text-neutral-800 mb-2">Upcoming events</h2>
        {loading ? (
          <p className="text-sm text-neutral-400">Loading…</p>
        ) : upcoming.length === 0 ? (
          <p className="text-sm text-neutral-400">No upcoming events scheduled yet.</p>
        ) : (
          <div className="space-y-2">
            {upcoming.map((ev) => (
              <EventCard key={ev.id} event={ev} attended={attendedIds.has(ev.id)} />
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="font-semibold text-neutral-800 mb-2">Recent events</h2>
        {loading ? (
          <p className="text-sm text-neutral-400">Loading…</p>
        ) : recent.length === 0 ? (
          <p className="text-sm text-neutral-400">No past events yet.</p>
        ) : (
          <div className="space-y-2">
            {recent.map((ev) => (
              <EventCard key={ev.id} event={ev} attended={attendedIds.has(ev.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
