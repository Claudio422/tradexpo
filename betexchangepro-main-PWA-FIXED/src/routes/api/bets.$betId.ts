import { createFileRoute } from '@tanstack/react-router'
import { getUserOrders, saveUserOrders, getWallet, saveWallet } from '../../lib/blobs'
import { getUserFromRequest } from '../../lib/auth'

export const Route = createFileRoute('/api/bets/$betId')({
  server: {
    handlers: {
      DELETE: async ({ request, params }) => {
        const user = getUserFromRequest(request)
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

        try {
          const orders = await getUserOrders(user.id)
          const orderIdx = orders.findIndex((o) => o.id === params.betId)

          if (orderIdx === -1) return Response.json({ error: 'Bet not found' }, { status: 404 })

          const order = orders[orderIdx]
          if (order.status !== 'pending' && order.status !== 'matched') {
            return Response.json({ error: 'Cannot cancel this bet' }, { status: 400 })
          }

          orders[orderIdx] = { ...order, status: 'cancelled' }

          const wallet = await getWallet(user.id)
          const cost =
            order.type === 'back'
              ? order.stake
              : parseFloat((order.stake * (order.odds - 1)).toFixed(2))

          const updatedWallet = {
            ...wallet,
            frozenBalance: Math.max(0, wallet.frozenBalance - cost),
            balance: wallet.balance + cost,
          }

          await Promise.all([saveUserOrders(user.id, orders), saveWallet(updatedWallet)])
          return Response.json({ success: true, wallet: updatedWallet })
        } catch (err) {
          return Response.json({ error: 'Failed to cancel bet' }, { status: 500 })
        }
      },
    },
  },
})
