import { createFileRoute } from '@tanstack/react-router'
import { getEvents } from '../../lib/blobs'

export const Route = createFileRoute('/api/events')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const events = await getEvents()
          return Response.json(events)
        } catch (err) {
          console.error('GET /api/events error:', err)
          return Response.json({ error: 'Failed to load events' }, { status: 500 })
        }
      },
    },
  },
})
