import { getStore } from '@netlify/blobs'
import type { Event, Order, Wallet } from './types'
import { SEED_EVENTS } from './seed-data'

function eventsStore() {
  return getStore({ name: 'betting-events', consistency: 'strong' })
}

function ordersStore() {
  return getStore({ name: 'betting-orders', consistency: 'strong' })
}

function walletsStore() {
  return getStore({ name: 'betting-wallets', consistency: 'strong' })
}

export async function getEvents(): Promise<Event[]> {
  const store = eventsStore()
  const data = await store.get('all', { type: 'json' }) as Event[] | null
  if (!data) {
    await store.setJSON('all', SEED_EVENTS)
    return SEED_EVENTS
  }
  return data
}

export async function getEvent(id: string): Promise<Event | null> {
  const events = await getEvents()
  return events.find((e) => e.id === id) ?? null
}

export async function saveEvents(events: Event[]): Promise<void> {
  await eventsStore().setJSON('all', events)
}

export async function getWallet(userId: string): Promise<Wallet> {
  const store = walletsStore()
  const data = await store.get(`user/${userId}`, { type: 'json' }) as Wallet | null
  if (!data) {
    const wallet: Wallet = { userId, balance: 1000, frozenBalance: 0 }
    await store.setJSON(`user/${userId}`, wallet)
    return wallet
  }
  return data
}

export async function saveWallet(wallet: Wallet): Promise<void> {
  await walletsStore().setJSON(`user/${wallet.userId}`, wallet)
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  const store = ordersStore()
  const data = await store.get(`user/${userId}`, { type: 'json' }) as Order[] | null
  return data ?? []
}

export async function saveUserOrders(userId: string, orders: Order[]): Promise<void> {
  await ordersStore().setJSON(`user/${userId}`, orders)
}

export async function addUserOrder(order: Order): Promise<void> {
  const orders = await getUserOrders(order.userId)
  orders.push(order)
  await saveUserOrders(order.userId, orders)
}

export async function updateUserOrder(userId: string, orderId: string, updates: Partial<Order>): Promise<void> {
  const orders = await getUserOrders(userId)
  const idx = orders.findIndex((o) => o.id === orderId)
  if (idx !== -1) {
    orders[idx] = { ...orders[idx], ...updates }
    await saveUserOrders(userId, orders)
  }
}
