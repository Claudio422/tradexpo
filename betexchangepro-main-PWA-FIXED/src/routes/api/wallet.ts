import { createFileRoute } from '@tanstack/react-router'
import { getWallet } from '../../lib/blobs'
import { getUserFromRequest } from '../../lib/auth'

export const Route = createFileRoute('/api/wallet')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const user = getUserFromRequest(request)
        if (!user) {
          return Response.json({ error: 'Unauthorized' }, { status: 401 })
        }
        try {
          const wallet = await getWallet(user.id)
          return Response.json(wallet)
        } catch (err) {
          console.error('GET /api/wallet error:', err)
          return Response.json({ error: 'Failed to load wallet' }, { status: 500 })
        }
      },
    },
  },
})
