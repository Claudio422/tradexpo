import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import type { Event } from '../lib/types'

export const Route = createFileRoute('/')({
  component: EventsLobby,
})

const SPORT_ICONS: Record<string, string> = {
  all: '🏟️',
  football: '⚽',
  basketball: '🏀',
  tennis: '🎾',
  mma: '🥊',
  hockey: '🏒',
}

const STATUS_COLORS = {
  live: 'bg-red-500 text-white',
  upcoming: 'bg-gray-700 text-gray-300',
  settled: 'bg-gray-800 text-gray-500',
}

function EventsLobby() {
  const [events, setEvents] = useState<Event[]>([])
  const [filter, setFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/events')
      .then((r) => r.json())
      .then((data) => {
        setEvents(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const sports = ['all', ...Array.from(new Set(events.map((e) => e.sport)))]
  const filtered = filter === 'all' ? events : events.filter((e) => e.sport === filter)
  const live = filtered.filter((e) => e.status === 'live')
  const upcoming = filtered.filter((e) => e.status === 'upcoming')

  return (
    <div className="flex gap-6">
      {/* Sidebar */}
      <aside className="w-48 shrink-0 hidden md:block">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-3 sticky top-20">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-2">Sports</p>
          {sports.map((sport) => (
            <button
              key={sport}
              onClick={() => setFilter(sport)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors capitalize ${
                filter === sport
                  ? 'bg-emerald-900/50 text-emerald-400 font-semibold'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <span>{SPORT_ICONS[sport] ?? '🏆'}</span>
              {sport}
            </button>
          ))}
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Mobile sport filter */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2 md:hidden">
          {sports.map((sport) => (
            <button
              key={sport}
              onClick={() => setFilter(sport)}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm capitalize transition-colors ${
                filter === sport
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              <span>{SPORT_ICONS[sport] ?? '🏆'}</span>
              {sport}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {live.length > 0 && (
              <section className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <h2 className="font-bold text-lg">Live Now</h2>
                  <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">{live.length}</span>
                </div>
                <div className="grid gap-3">
                  {live.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </section>
            )}

            {upcoming.length > 0 && (
              <section>
                <h2 className="font-bold text-lg mb-4 text-gray-300">Upcoming Events</h2>
                <div className="grid gap-3">
                  {upcoming.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </section>
            )}

            {filtered.length === 0 && (
              <div className="text-center py-20 text-gray-500">
                <p className="text-4xl mb-3">{SPORT_ICONS[filter] ?? '🏆'}</p>
                <p>No events found for {filter}</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function EventCard({ event }: { event: Event }) {
  const startDate = new Date(event.startTime)
  const isLive = event.status === 'live'

  return (
    <Link
      to="/event/$eventId"
      params={{ eventId: event.id }}
      className="block bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-700 hover:bg-gray-900/80 transition-all group"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${STATUS_COLORS[event.status]}`}
            >
              {isLive ? '● LIVE' : event.status}
            </span>
            <span className="text-xs text-gray-500">{event.league}</span>
            <span className="text-xs">{SPORT_ICONS[event.sport]}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-center flex-1">
              <p className="font-bold text-base group-hover:text-white transition-colors">{event.homeTeam}</p>
            </div>
            <div className="text-gray-500 font-bold text-sm px-2">vs</div>
            <div className="text-center flex-1">
              <p className="font-bold text-base group-hover:text-white transition-colors">{event.awayTeam}</p>
            </div>
          </div>

          {!isLive && (
            <p className="text-xs text-gray-500 mt-2">
              {startDate.toLocaleDateString()} {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
        </div>

        <div className="shrink-0 flex flex-col items-end gap-1">
          <span className="text-xs text-gray-500">{event.markets.length} market{event.markets.length !== 1 ? 's' : ''}</span>
          <span className="text-emerald-400 text-xs group-hover:text-emerald-300 transition-colors">Bet now →</span>
        </div>
      </div>
    </Link>
  )
}
