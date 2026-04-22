import { createFileRoute } from '@tanstack/react-router'
import { getEvent } from '../../lib/blobs'
import { generateOrderBook, BASE_ODDS } from '../../lib/seed-data'

export const Route = createFileRoute('/api/events/$eventId')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        try {
          const event = await getEvent(params.eventId)
          if (!event) {
            return Response.json({ error: 'Event not found' }, { status: 404 })
          }

          const orderBooks: Record<string, ReturnType<typeof generateOrderBook>> = {}
          for (const market of event.markets) {
            for (const sel of market.selections) {
              const baseOdds = BASE_ODDS[sel.id] ?? 2.0
              orderBooks[sel.id] = generateOrderBook(sel.id, baseOdds)
            }
          }

          return Response.json({ event, orderBooks })
        } catch (err) {
          console.error('GET /api/events/:id error:', err)
          return Response.json({ error: 'Failed to load event' }, { status: 500 })
        }
      },
    },
  },
})
