import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { getUser } from '@netlify/identity'
import type { Order, Wallet } from '../lib/types'

export const Route = createFileRoute('/wallet')({
  component: WalletPage,
})

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pending', color: 'text-yellow-400' },
  matched: { label: 'Matched', color: 'text-blue-400' },
  win: { label: 'Win ✓', color: 'text-emerald-400' },
  loss: { label: 'Loss ✗', color: 'text-red-400' },
  cancelled: { label: 'Cancelled', color: 'text-gray-500' },
  void: { label: 'Void', color: 'text-gray-500' },
}

function WalletPage() {
  const [user, setUser] = useState<{ email: string } | null>(null)
  const [wallet, setWallet] = useState<Wallet | null>(null)
  const [bets, setBets] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [cancellingId, setCancellingId] = useState<string | null>(null)
  const [tab, setTab] = useState<'open' | 'settled'>('open')

  useEffect(() => {
    getUser().then((u) => {
      if (!u) {
        window.location.href = '/login'
        return
      }
      setUser({ email: u.email })
    })
  }, [])

  useEffect(() => {
    if (!user) return
    Promise.all([
      fetch('/api/wallet').then((r) => r.json()),
      fetch('/api/bets').then((r) => r.json()),
    ])
      .then(([w, b]) => {
        setWallet(w)
        setBets(Array.isArray(b) ? b.reverse() : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [user])

  async function cancelBet(betId: string) {
    setCancellingId(betId)
    try {
      const res = await fetch(`/api/bets/${betId}`, { method: 'DELETE' })
      const data = await res.json()
      if (res.ok) {
        setBets((prev) => prev.map((b) => (b.id === betId ? { ...b, status: 'cancelled' as const } : b)))
        setWallet(data.wallet)
      }
    } finally {
      setCancellingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const openBets = bets.filter((b) => b.status === 'pending' || b.status === 'matched')
  const settledBets = bets.filter((b) => b.status === 'win' || b.status === 'loss' || b.status === 'cancelled' || b.status === 'void')
  const totalProfit = settledBets.reduce((sum, b) => sum + (b.profit ?? 0), 0)

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-black mb-6">My Wallet</h1>

      {/* Wallet stats */}
      {wallet && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <StatCard label="Available" value={`£${(wallet.balance - wallet.frozenBalance).toFixed(2)}`} color="emerald" />
          <StatCard label="Total Balance" value={`£${wallet.balance.toFixed(2)}`} color="gray" />
          <StatCard label="In Play" value={`£${wallet.frozenBalance.toFixed(2)}`} color="blue" />
          <StatCard
            label="P&L"
            value={`${totalProfit >= 0 ? '+' : ''}£${totalProfit.toFixed(2)}`}
            color={totalProfit >= 0 ? 'emerald' : 'red'}
          />
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab('open')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${tab === 'open' ? 'bg-emerald-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
        >
          Open Bets ({openBets.length})
        </button>
        <button
          onClick={() => setTab('settled')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${tab === 'settled' ? 'bg-emerald-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
        >
          Settled ({settledBets.length})
        </button>
      </div>

      {/* Bet list */}
      {tab === 'open' && (
        <div>
          {openBets.length === 0 ? (
            <EmptyState message="No open bets" action={<Link to="/" className="text-emerald-400 hover:underline">Browse events →</Link>} />
          ) : (
            <div className="space-y-3">
              {openBets.map((bet) => (
                <BetCard key={bet.id} bet={bet} onCancel={cancelBet} cancellingId={cancellingId} />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'settled' && (
        <div>
          {settledBets.length === 0 ? (
            <EmptyState message="No settled bets yet" />
          ) : (
            <div className="space-y-3">
              {settledBets.map((bet) => (
                <BetCard key={bet.id} bet={bet} onCancel={cancelBet} cancellingId={cancellingId} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  const colorMap: Record<string, string> = {
    emerald: 'text-emerald-400',
    blue: 'text-blue-400',
    red: 'text-red-400',
    gray: 'text-white',
  }
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`text-xl font-black ${colorMap[color] ?? 'text-white'}`}>{value}</p>
    </div>
  )
}

function BetCard({
  bet,
  onCancel,
  cancellingId,
}: {
  bet: Order
  onCancel: (id: string) => void
  cancellingId: string | null
}) {
  const status = STATUS_LABELS[bet.status] ?? { label: bet.status, color: 'text-gray-400' }
  const cost = bet.type === 'back' ? bet.stake : bet.stake * (bet.odds - 1)

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                bet.type === 'back' ? 'bg-blue-900/50 text-blue-400' : 'bg-pink-900/50 text-pink-400'
              }`}
            >
              {bet.type.toUpperCase()}
            </span>
            <span className={`text-xs font-semibold ${status.color}`}>{status.label}</span>
          </div>
          <p className="font-semibold truncate">{bet.selectionName}</p>
          <p className="text-sm text-gray-500">{bet.eventName}</p>
          <p className="text-xs text-gray-600 mt-1">{bet.marketName}</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-lg font-black">@ {bet.odds.toFixed(2)}</p>
          <p className="text-sm text-gray-500">
            {bet.type === 'back' ? `Stake: £${bet.stake.toFixed(2)}` : `Liability: £${cost.toFixed(2)}`}
          </p>
          {bet.profit !== undefined && (
            <p className={`text-sm font-bold ${bet.profit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {bet.profit >= 0 ? '+' : ''}£{bet.profit.toFixed(2)}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-800">
        <p className="text-xs text-gray-600">{new Date(bet.createdAt).toLocaleString()}</p>
        {(bet.status === 'pending' || bet.status === 'matched') && (
          <button
            onClick={() => onCancel(bet.id)}
            disabled={cancellingId === bet.id}
            className="text-xs text-red-400 hover:text-red-300 transition-colors disabled:opacity-50 border border-red-900/50 hover:border-red-800 px-2 py-1 rounded"
          >
            {cancellingId === bet.id ? 'Cancelling...' : 'Cancel'}
          </button>
        )}
      </div>
    </div>
  )
}

function EmptyState({ message, action }: { message: string; action?: React.ReactNode }) {
  return (
    <div className="text-center py-12 bg-gray-900 border border-gray-800 rounded-xl">
      <p className="text-gray-500 mb-2">{message}</p>
      {action}
    </div>
  )
}
