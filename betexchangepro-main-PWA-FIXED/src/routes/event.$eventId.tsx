import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { getUser } from '@netlify/identity'
import type { Event, OrderBook } from '../lib/types'

export const Route = createFileRoute('/event/$eventId')({
  component: EventPage,
})

type BetType = 'back' | 'lay'

interface BetSlip {
  type: BetType
  selectionId: string
  selectionName: string
  marketId: string
  marketName: string
  odds: number
  stake: string
}

const SPORT_ICONS: Record<string, string> = {
  football: '⚽',
  basketball: '🏀',
  tennis: '🎾',
  mma: '🥊',
  hockey: '🏒',
}

function EventPage() {
  const { eventId } = Route.useParams()
  const [event, setEvent] = useState<Event | null>(null)
  const [orderBooks, setOrderBooks] = useState<Record<string, { back: { odds: number; available: number }[]; lay: { back: { odds: number; available: number }[] } }>>({})
  const [betSlip, setBetSlip] = useState<BetSlip | null>(null)
  const [loading, setLoading] = useState(true)
  const [placing, setPlacing] = useState(false)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [user, setUser] = useState<{ email: string } | null>(null)
  const [balance, setBalance] = useState<number | null>(null)
  const [activeMarket, setActiveMarket] = useState<string | null>(null)

  useEffect(() => {
    getUser().then((u) => setUser(u ? { email: u.email } : null))
  }, [])

  useEffect(() => {
    if (!user) return
    fetch('/api/wallet')
      .then((r) => r.json())
      .then((w) => setBalance(w.balance - w.frozenBalance))
      .catch(() => {})
  }, [user])

  useEffect(() => {
    fetch(`/api/events/${eventId}`)
      .then((r) => r.json())
      .then((data) => {
        setEvent(data.event)
        setOrderBooks(data.orderBooks ?? {})
        if (data.event?.markets?.[0]) setActiveMarket(data.event.markets[0].id)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [eventId])

  function selectBet(type: BetType, selectionId: string, selectionName: string, marketId: string, marketName: string, odds: number) {
    if (!user) {
      window.location.href = '/login'
      return
    }
    setBetSlip({ type, selectionId, selectionName, marketId, marketName, odds, stake: '' })
    setMsg(null)
  }

  async function placeBet() {
    if (!betSlip || !event) return
    const stake = parseFloat(betSlip.stake)
    if (!stake || stake <= 0) {
      setMsg({ type: 'error', text: 'Enter a valid stake' })
      return
    }

    setPlacing(true)
    setMsg(null)

    try {
      const res = await fetch('/api/bets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          marketId: betSlip.marketId,
          selectionId: betSlip.selectionId,
          type: betSlip.type,
          odds: betSlip.odds,
          stake,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setMsg({ type: 'error', text: data.error ?? 'Failed to place bet' })
      } else {
        const newBalance = data.wallet.balance - data.wallet.frozenBalance
        setBalance(newBalance)
        setMsg({
          type: 'success',
          text: `Bet placed! ${betSlip.type === 'back' ? 'Backing' : 'Laying'} ${betSlip.selectionName} @ ${betSlip.odds}`,
        })
        setBetSlip(null)
      }
    } catch {
      setMsg({ type: 'error', text: 'Network error. Please try again.' })
    } finally {
      setPlacing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!event) {
    return (
      <div className="text-center py-20">
        <p className="text-2xl mb-2">Event not found</p>
        <Link to="/" className="text-emerald-400 hover:underline">← Back to events</Link>
      </div>
    )
  }

  const currentMarket = event.markets.find((m) => m.id === activeMarket)

  const liability = betSlip?.type === 'lay' && betSlip.stake
    ? parseFloat(betSlip.stake) * (betSlip.odds - 1)
    : null
  const potentialProfit = betSlip?.type === 'back' && betSlip.stake
    ? parseFloat(betSlip.stake) * (betSlip.odds - 1)
    : null

  return (
    <div>
      <Link to="/" className="text-gray-500 hover:text-white text-sm mb-4 inline-flex items-center gap-1 transition-colors">
        ← All Events
      </Link>

      {/* Event header */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-6">
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          {event.status === 'live' && (
            <span className="flex items-center gap-1 text-xs font-bold bg-red-500/20 text-red-400 px-2.5 py-1 rounded-full uppercase tracking-wide">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
              Live
            </span>
          )}
          <span className="text-sm text-gray-400">{event.league}</span>
          <span>{SPORT_ICONS[event.sport]}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-black">
            {event.homeTeam} <span className="text-gray-500 font-normal">vs</span> {event.awayTeam}
          </h1>
          {user && balance !== null && (
            <div className="text-right shrink-0">
              <p className="text-xs text-gray-500">Available</p>
              <p className="font-bold text-emerald-400">£{balance.toFixed(2)}</p>
            </div>
          )}
        </div>
        {event.status === 'upcoming' && (
          <p className="text-gray-500 text-sm mt-2">
            {new Date(event.startTime).toLocaleString()}
          </p>
        )}
      </div>

      {/* Market tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {event.markets.map((m) => (
          <button
            key={m.id}
            onClick={() => setActiveMarket(m.id)}
            className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeMarket === m.id
                ? 'bg-emerald-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            {m.name}
          </button>
        ))}
      </div>

      {/* Order book */}
      {currentMarket && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden mb-6">
          <div className="grid grid-cols-2 bg-gray-800/50 border-b border-gray-800">
            <div className="px-4 py-2 text-center">
              <span className="text-sm font-bold text-blue-400">BACK</span>
              <span className="text-xs text-gray-500 ml-2">Bet for</span>
            </div>
            <div className="px-4 py-2 text-center border-l border-gray-800">
              <span className="text-sm font-bold text-pink-400">LAY</span>
              <span className="text-xs text-gray-500 ml-2">Bet against</span>
            </div>
          </div>

          {currentMarket.selections.map((sel, i) => {
            const ob = orderBooks[sel.id] as OrderBook | undefined
            const backOrders = ob?.back?.slice(0, 3) ?? []
            const layOrders = ob?.lay?.slice(0, 3) ?? []
            const bestBack = backOrders[0]
            const bestLay = layOrders[0]

            return (
              <div
                key={sel.id}
                className={`border-b border-gray-800 last:border-0 ${i % 2 === 1 ? 'bg-gray-900/30' : ''}`}
              >
                <div className="px-4 py-2 text-sm font-semibold text-gray-300 border-b border-gray-800/50">
                  {sel.name}
                </div>
                <div className="grid grid-cols-2">
                  {/* Back side */}
                  <div className="flex justify-center gap-1 p-2">
                    {backOrders.length > 0
                      ? [...backOrders].reverse().map((o, idx) => (
                          <button
                            key={idx}
                            onClick={() => selectBet('back', sel.id, sel.name, currentMarket.id, currentMarket.name, o.odds)}
                            className={`flex flex-col items-center px-2 py-1.5 rounded-lg transition-all min-w-[60px] ${
                              idx === backOrders.length - 1
                                ? 'bg-blue-600 hover:bg-blue-500 text-white'
                                : 'bg-blue-900/30 hover:bg-blue-900/50 text-blue-300'
                            }`}
                          >
                            <span className="font-bold text-sm">{o.odds.toFixed(2)}</span>
                            <span className="text-xs opacity-70">£{o.available}</span>
                          </button>
                        ))
                      : <span className="text-gray-600 text-xs self-center">—</span>}
                  </div>

                  {/* Lay side */}
                  <div className="flex justify-center gap-1 p-2 border-l border-gray-800">
                    {layOrders.length > 0
                      ? layOrders.map((o, idx) => (
                          <button
                            key={idx}
                            onClick={() => selectBet('lay', sel.id, sel.name, currentMarket.id, currentMarket.name, o.odds)}
                            className={`flex flex-col items-center px-2 py-1.5 rounded-lg transition-all min-w-[60px] ${
                              idx === 0
                                ? 'bg-pink-600 hover:bg-pink-500 text-white'
                                : 'bg-pink-900/30 hover:bg-pink-900/50 text-pink-300'
                            }`}
                          >
                            <span className="font-bold text-sm">{o.odds.toFixed(2)}</span>
                            <span className="text-xs opacity-70">£{o.available}</span>
                          </button>
                        ))
                      : <span className="text-gray-600 text-xs self-center">—</span>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Bet slip */}
      {betSlip && (
        <div className="fixed bottom-0 left-0 right-0 z-40 p-4 bg-gray-950 border-t border-gray-800 md:relative md:border md:rounded-xl md:border-gray-800 md:bg-gray-900">
          <div className="max-w-md mx-auto">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold">
                <span className={`mr-2 ${betSlip.type === 'back' ? 'text-blue-400' : 'text-pink-400'}`}>
                  {betSlip.type.toUpperCase()}
                </span>
                {betSlip.selectionName}
              </h3>
              <button onClick={() => setBetSlip(null)} className="text-gray-500 hover:text-white text-xl leading-none">×</button>
            </div>

            <div className="flex gap-3 mb-3 text-sm text-gray-400">
              <span>{betSlip.marketName}</span>
              <span>•</span>
              <span className="font-bold text-white">@ {betSlip.odds.toFixed(2)}</span>
            </div>

            <div className="flex gap-3 mb-3">
              <div className="flex-1">
                <label className="text-xs text-gray-500 mb-1 block">
                  {betSlip.type === 'back' ? 'Stake (£)' : 'Backer\'s stake to accept (£)'}
                </label>
                <input
                  type="number"
                  min="1"
                  max="10000"
                  step="1"
                  value={betSlip.stake}
                  onChange={(e) => setBetSlip({ ...betSlip, stake: e.target.value })}
                  placeholder="0.00"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white font-bold focus:outline-none focus:border-emerald-500"
                  autoFocus
                />
              </div>
              <div className="text-right">
                {betSlip.type === 'back' && potentialProfit !== null && !isNaN(potentialProfit) && (
                  <>
                    <p className="text-xs text-gray-500 mb-1">Potential Profit</p>
                    <p className="font-bold text-emerald-400">£{potentialProfit.toFixed(2)}</p>
                  </>
                )}
                {betSlip.type === 'lay' && liability !== null && !isNaN(liability) && (
                  <>
                    <p className="text-xs text-gray-500 mb-1">Liability</p>
                    <p className="font-bold text-red-400">£{liability.toFixed(2)}</p>
                  </>
                )}
              </div>
            </div>

            {/* Quick stake buttons */}
            <div className="flex gap-2 mb-3">
              {[5, 10, 25, 50, 100].map((v) => (
                <button
                  key={v}
                  onClick={() => setBetSlip({ ...betSlip, stake: String(v) })}
                  className="flex-1 py-1 text-xs bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
                >
                  £{v}
                </button>
              ))}
            </div>

            {msg && (
              <div className={`mb-3 px-3 py-2 rounded-lg text-sm ${msg.type === 'success' ? 'bg-emerald-900/40 text-emerald-400' : 'bg-red-900/40 text-red-400'}`}>
                {msg.text}
              </div>
            )}

            <button
              onClick={placeBet}
              disabled={placing || !betSlip.stake}
              className={`w-full py-3 rounded-lg font-bold text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                betSlip.type === 'back'
                  ? 'bg-blue-600 hover:bg-blue-500'
                  : 'bg-pink-600 hover:bg-pink-500'
              }`}
            >
              {placing ? 'Placing...' : `Place ${betSlip.type === 'back' ? 'Back' : 'Lay'} Bet`}
            </button>
          </div>
        </div>
      )}

      {msg && !betSlip && (
        <div className={`px-4 py-3 rounded-xl text-sm ${msg.type === 'success' ? 'bg-emerald-900/40 border border-emerald-800 text-emerald-400' : 'bg-red-900/40 border border-red-800 text-red-400'}`}>
          {msg.text}
          {msg.type === 'success' && (
            <Link to="/wallet" className="ml-2 underline hover:no-underline">View in My Bets →</Link>
          )}
        </div>
      )}

      {!user && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center">
          <p className="text-gray-400 mb-3">Log in to place bets on this event</p>
          <Link to="/login" className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-2.5 rounded-lg inline-block transition-colors">
            Login / Sign Up
          </Link>
        </div>
      )}
    </div>
  )
}
