import { createFileRoute } from '@tanstack/react-router'
import { getWallet, saveWallet, getUserOrders, addUserOrder, getEvent } from '../../lib/blobs'
import { getUserFromRequest } from '../../lib/auth'
import type { Order, Wallet } from '../../lib/types'

function nanoid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export const Route = createFileRoute('/api/bets')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const user = getUserFromRequest(request)
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
        try {
          const orders = await getUserOrders(user.id)
          return Response.json(orders)
        } catch (err) {
          return Response.json({ error: 'Failed to load bets' }, { status: 500 })
        }
      },

      POST: async ({ request }) => {
        const user = getUserFromRequest(request)
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

        let body: {
          eventId: string
          marketId: string
          selectionId: string
          type: 'back' | 'lay'
          odds: number
          stake: number
        }

        try {
          body = await request.json()
        } catch {
          return Response.json({ error: 'Invalid request body' }, { status: 400 })
        }

        const { eventId, marketId, selectionId, type, odds, stake } = body

        if (!eventId || !marketId || !selectionId || !type || !odds || !stake) {
          return Response.json({ error: 'Missing required fields' }, { status: 400 })
        }
        if (stake < 1 || stake > 10000) {
          return Response.json({ error: 'Stake must be between 1 and 10,000' }, { status: 400 })
        }
        if (odds < 1.01 || odds > 1000) {
          return Response.json({ error: 'Invalid odds' }, { status: 400 })
        }

        try {
          const event = await getEvent(eventId)
          if (!event) return Response.json({ error: 'Event not found' }, { status: 404 })

          const market = event.markets.find((m) => m.id === marketId)
          if (!market) return Response.json({ error: 'Market not found' }, { status: 404 })

          const selection = market.selections.find((s) => s.id === selectionId)
          if (!selection) return Response.json({ error: 'Selection not found' }, { status: 404 })

          const wallet = await getWallet(user.id)

          // Cost calculation
          const cost = type === 'back' ? stake : parseFloat((stake * (odds - 1)).toFixed(2))
          const available = wallet.balance - wallet.frozenBalance

          if (available < cost) {
            return Response.json(
              { error: `Insufficient funds. Available: £${available.toFixed(2)}, Required: £${cost.toFixed(2)}` },
              { status: 400 },
            )
          }

          // Determine status based on event state
          let status: Order['status'] = 'matched'
          let profit: number | undefined

          if (event.status === 'settled' && market.winner) {
            const won = market.winner === selectionId
            status = won ? 'win' : 'loss'
            profit = won
              ? parseFloat((stake * (odds - 1)).toFixed(2))
              : type === 'back'
                ? -stake
                : -parseFloat((stake * (odds - 1)).toFixed(2))
          }

          const order: Order = {
            id: nanoid(),
            userId: user.id,
            userEmail: user.email,
            eventId,
            marketId,
            marketName: market.name,
            selectionId,
            selectionName: selection.name,
            eventName: `${event.homeTeam} vs ${event.awayTeam}`,
            type,
            odds,
            stake,
            matched: stake,
            status,
            profit,
            createdAt: new Date().toISOString(),
          }

          // Update wallet
          const updatedWallet: Wallet = {
            ...wallet,
            frozenBalance:
              status === 'win' || status === 'loss'
                ? wallet.frozenBalance
                : wallet.frozenBalance + cost,
            balance:
              status === 'win'
                ? wallet.balance - cost + cost + (profit ?? 0)
                : status === 'loss'
                  ? wallet.balance - cost
                  : wallet.balance,
          }

          await Promise.all([saveWallet(updatedWallet), addUserOrder(order)])

          return Response.json({ order, wallet: updatedWallet }, { status: 201 })
        } catch (err) {
          console.error('POST /api/bets error:', err)
          return Response.json({ error: 'Failed to place bet' }, { status: 500 })
        }
      },
    },
  },
})
