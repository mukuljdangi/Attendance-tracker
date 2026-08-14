import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabaseClient'
import { Event } from '../lib/types'
import { EventCard } from '../components/EventCard'

export function EventsList() {
  const { profile } = useAuth()
  const [events, setEvents] = useState<Event[]>([])
  const [attendedIds, setAttendedIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    load()
  }, [profile])

  async function load() {
    setLoading(true)
    const { data } = await supabase.from('events').select('*').order('event_date', { ascending: false })
    setEvents(data ?? [])

    if (profile) {
      const { data: myAttendance } = await supabase.from('attendance').select('event_id').eq('member_id', profile.id)
      setAttendedIds(new Set((myAttendance ?? []).map((a) => a.event_id)))
    }
    setLoading(false)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-2">
      <h1 className="font-semibold text-lg text-neutral-800 mb-2">All events</h1>
      {loading ? (
        <p className="text-sm text-neutral-400">Loading…</p>
      ) : events.length === 0 ? (
        <p className="text-sm text-neutral-400">No events yet.</p>
      ) : (
        events.map((ev) => <EventCard key={ev.id} event={ev} attended={attendedIds.has(ev.id)} />)
      )}
    </div>
  )
}
