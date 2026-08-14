import { Link } from 'react-router-dom'
import { Event } from '../lib/types'

function formatDate(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function EventCard({ event, attended }: { event: Event; attended?: boolean }) {
  return (
    <Link
      to={`/events/${event.id}`}
      className="block bg-white rounded-lg border border-neutral-200 p-4 hover:border-akpsi-maroon transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-neutral-900">{event.title}</h3>
          <p className="text-sm text-neutral-500">
            {formatDate(event.event_date)}
            {event.start_time ? ` · ${event.start_time.slice(0, 5)}` : ''}
            {event.location ? ` · ${event.location}` : ''}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="text-sm font-bold text-akpsi-maroon">{event.points} pts</span>
          {event.is_bonus && (
            <span className="text-[10px] uppercase tracking-wide font-semibold text-akpsi-gold bg-akpsi-maroon px-2 py-0.5 rounded">
              Bonus
            </span>
          )}
          {attended && (
            <span className="text-[10px] uppercase tracking-wide font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded">
              Checked in
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
