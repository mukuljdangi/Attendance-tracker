import { FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabaseClient'

function randomCode(len = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no ambiguous chars
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export function ExecNewEvent() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [points, setPoints] = useState(10)
  const [isBonus, setIsBonus] = useState(false)
  const [semesterId, setSemesterId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    supabase
      .from('semesters')
      .select('id')
      .eq('is_current', true)
      .maybeSingle()
      .then(({ data }) => setSemesterId(data?.id ?? null))
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!profile || !semesterId) {
      setError('No current semester is set up. Ask an exec to create one in Supabase.')
      return
    }
    setSubmitting(true)
    setError(null)
    const { data, error } = await supabase
      .from('events')
      .insert({
        semester_id: semesterId,
        title,
        description: description || null,
        location: location || null,
        event_date: eventDate,
        start_time: startTime || null,
        end_time: endTime || null,
        points,
        is_bonus: isBonus,
        checkin_code: randomCode(),
        created_by: profile.id,
      })
      .select()
      .single()
    setSubmitting(false)
    if (error) {
      setError(error.message)
      return
    }
    navigate(`/events/${data.id}`)
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <h1 className="text-lg font-semibold text-neutral-800 mb-4">New event</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-neutral-200 p-5 space-y-3">
        <input
          required
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
        />
        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
          rows={3}
        />
        <input
          placeholder="Location (optional)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-3 gap-2">
          <label className="text-xs text-neutral-500">
            Date
            <input
              required
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full border border-neutral-300 rounded px-3 py-2 text-sm mt-1"
            />
          </label>
          <label className="text-xs text-neutral-500">
            Start time
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full border border-neutral-300 rounded px-3 py-2 text-sm mt-1"
            />
          </label>
          <label className="text-xs text-neutral-500">
            End time
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full border border-neutral-300 rounded px-3 py-2 text-sm mt-1"
            />
          </label>
        </div>
        <div className="flex items-center gap-4">
          <label className="text-xs text-neutral-500 flex-1">
            Points
            <input
              type="number"
              min={0}
              value={points}
              onChange={(e) => setPoints(Number(e.target.value))}
              className="w-full border border-neutral-300 rounded px-3 py-2 text-sm mt-1"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-neutral-700 mt-4">
            <input type="checkbox" checked={isBonus} onChange={(e) => setIsBonus(e.target.checked)} />
            Bonus event
          </label>
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-akpsi-maroon text-white rounded py-2 font-medium disabled:opacity-50"
        >
          {submitting ? 'Creating…' : 'Create event'}
        </button>
      </form>
    </div>
  )
}
