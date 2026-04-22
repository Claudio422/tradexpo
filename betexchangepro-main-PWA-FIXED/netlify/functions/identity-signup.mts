import type { Handler, HandlerEvent } from '@netlify/functions'
import { getStore } from '@netlify/blobs'

const handler: Handler = async (event: HandlerEvent) => {
  try {
    const { user } = JSON.parse(event.body || '{}')
    if (!user?.id) return { statusCode: 200, body: JSON.stringify({}) }

    const store = getStore({ name: 'betting-wallets', consistency: 'strong' })
    const existing = await store.get(`user/${user.id}`, { type: 'json' })

    if (!existing) {
      await store.setJSON(`user/${user.id}`, {
        userId: user.id,
        balance: 1000,
        frozenBalance: 0,
      })
    }

    return { statusCode: 200, body: JSON.stringify({}) }
  } catch (err) {
    console.error('identity-signup error:', err)
    return { statusCode: 200, body: JSON.stringify({}) }
  }
}

export { handler }
