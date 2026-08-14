import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabaseClient'
import { Event, Profile } from '../lib/types'

function formatDate(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

export function EventDetail() {
  const { id } = useParams<{ id: string }>()
  const { profile } = useAuth()
  const [event, setEvent] = useState<Event | null>(null)
  const [code, setCode] = useState('')
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [checkedIn, setCheckedIn] = useState(false)
  const [roster, setRoster] = useState<(Profile & { checked_in_at: string })[]>([])
  const [allMembers, setAllMembers] = useState<Profile[]>([])
  const [submitting, setSubmitting] = useState(false)

  const isExec = profile?.role === 'exec'

  useEffect(() => {
    if (!id) return
    load()
  }, [id, profile])

  async function load() {
    if (!id) return
    const { data: ev } = await supabase.from('events').select('*').eq('id', id).single()
    setEvent(ev)

    if (profile) {
      const { data: mine } = await supabase
        .from('attendance')
        .select('id')
        .eq('event_id', id)
        .eq('member_id', profile.id)
        .maybeSingle()
      setCheckedIn(!!mine)
    }

    if (profile?.role === 'exec') {
      const { data: attendance } = await supabase
        .from('attendance')
        .select('member_id, checked_in_at, profiles(*)')
        .eq('event_id', id)

      const rosterRows = (attendance ?? []).map((a: any) => ({ ...a.profiles, checked_in_at: a.checked_in_at }))
      setRoster(rosterRows)

      const { data: members } = await supabase.from('profiles').select('*').order('full_name')
      setAllMembers(members ?? [])
    }
  }

  async function handleCheckIn(e: React.FormEvent) {
    e.preventDefault()
    if (!id) return
    setSubmitting(true)
    setMessage(null)
    const { data, error } = await supabase.rpc('check_in', { p_event_id: id, p_code: code.trim() })
    setSubmitting(false)
    if (error) {
      setMessage({ ok: false, text: error.message })
      return
    }
    const result = Array.isArray(data) ? data[0] : data
    setMessage({ ok: result.ok, text: result.message })
    if (result.ok) {
      setCheckedIn(true)
      setCode('')
    }
  }

  async function manualToggle(memberId: string, isPresent: boolean) {
    if (!event) return
    if (isPresent) {
      await supabase.from('attendance').delete().eq('event_id', event.id).eq('member_id', memberId)
    } else {
      await supabase
        .from('attendance')
        .insert({ event_id: event.id, member_id: memberId, points_awarded: event.points })
    }
    load()
  }

  if (!event) return <div className="max-w-2xl mx-auto px-4 py-6 text-neutral-400">Loading…</div>

  const checkinUrl = `${window.location.origin}/checkin?event=${event.id}&code=${event.checkin_code}`
  const presentIds = new Set(roster.map((r) => r.id))

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <Link to="/events" className="text-sm text-akpsi-maroon">
        ← Back to events
      </Link>

      <div className="bg-white rounded-xl border border-neutral-200 p-5">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-neutral-900">{event.title}</h1>
            <p className="text-sm text-neutral-500 mt-1">
              {formatDate(event.event_date)}
              {event.start_time ? ` · ${event.start_time.slice(0, 5)}` : ''}
              {event.location ? ` · ${event.location}` : ''}
            </p>
          </div>
          <span className="text-lg font-bold text-akpsi-maroon shrink-0">{event.points} pts</span>
        </div>
        {event.is_bonus && (
          <span className="inline-block mt-2 text-[10px] uppercase tracking-wide font-semibold text-akpsi-gold bg-akpsi-maroon px-2 py-0.5 rounded">
            Bonus event
          </span>
        )}
        {event.description && <p className="text-sm text-neutral-700 mt-3">{event.description}</p>}
      </div>

      {!isExec && (
        <div className="bg-white rounded-xl border border-neutral-200 p-5">
          {checkedIn ? (
            <p className="text-green-700 font-medium">✓ You're checked in to this event.</p>
          ) : (
            <>
              <h2 className="font-semibold mb-2">Check in</h2>
              <p className="text-sm text-neutral-500 mb-3">
                Scan the QR code an exec is displaying, or enter the code manually below.
              </p>
              <form onSubmit={handleCheckIn} className="flex gap-2">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="CODE"
                  className="flex-1 border border-neutral-300 rounded px-3 py-2 text-sm uppercase tracking-widest"
                />
                <button
                  type="submit"
                  disabled={submitting || !code}
                  className="bg-akpsi-maroon text-white rounded px-4 py-2 text-sm font-medium disabled:opacity-50"
                >
                  Check in
                </button>
              </form>
              {message && (
                <p className={`text-sm mt-2 ${message.ok ? 'text-green-700' : 'text-red-600'}`}>{message.text}</p>
              )}
            </>
          )}
        </div>
      )}

      {isExec && (
        <>
          <div className="bg-white rounded-xl border border-neutral-200 p-5 text-center">
            <h2 className="font-semibold mb-3">Display for self check-in</h2>
            <div className="flex justify-center mb-3">
              <QRCodeSVG value={checkinUrl} size={200} />
            </div>
            <p className="text-sm text-neutral-500">Code</p>
            <p className="text-2xl font-mono font-bold tracking-widest text-akpsi-maroon">{event.checkin_code}</p>
          </div>

          <div className="bg-white rounded-xl border border-neutral-200 p-5">
            <h2 className="font-semibold mb-3">Roster ({roster.length} checked in)</h2>
            <div className="divide-y divide-neutral-100">
              {allMembers.map((m) => {
                const present = presentIds.has(m.id)
                return (
                  <div key={m.id} className="flex items-center justify-between py-2">
                    <span className="text-sm">{m.full_name}</span>
                    <button
                      onClick={() => manualToggle(m.id, present)}
                      className={`text-xs px-3 py-1 rounded-full font-medium ${
                        present ? 'bg-green-100 text-green-700' : 'bg-neutral-100 text-neutral-500'
                      }`}
                    >
                      {present ? 'Present' : 'Mark present'}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
