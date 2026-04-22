export type Sport = 'football' | 'basketball' | 'tennis' | 'mma' | 'hockey'

export interface Event {
  id: string
  sport: Sport
  homeTeam: string
  awayTeam: string
  league: string
  startTime: string
  status: 'upcoming' | 'live' | 'settled'
  markets: Market[]
}

export interface Market {
  id: string
  name: string
  selections: Selection[]
  status: 'open' | 'suspended' | 'settled'
  winner?: string
}

export interface Selection {
  id: string
  name: string
}

export interface Order {
  id: string
  userId: string
  userEmail: string
  eventId: string
  marketId: string
  marketName: string
  selectionId: string
  selectionName: string
  eventName: string
  type: 'back' | 'lay'
  odds: number
  stake: number
  matched: number
  status: 'pending' | 'matched' | 'win' | 'loss' | 'cancelled' | 'void'
  profit?: number
  createdAt: string
  isComputer?: boolean
}

export interface Wallet {
  userId: string
  balance: number
  frozenBalance: number
}

export interface OrderBookEntry {
  odds: number
  available: number
}

export interface OrderBook {
  back: OrderBookEntry[]
  lay: OrderBookEntry[]
}
