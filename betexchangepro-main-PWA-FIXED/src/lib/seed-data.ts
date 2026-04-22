import type { Event } from './types'

const now = new Date()
const past = (h: number) => new Date(now.getTime() - h * 3600000).toISOString()
const future = (h: number) => new Date(now.getTime() + h * 3600000).toISOString()

export const SEED_EVENTS: Event[] = [
  {
    id: 'evt-001',
    sport: 'football',
    homeTeam: 'Real Madrid',
    awayTeam: 'FC Barcelona',
    league: 'La Liga',
    startTime: past(1.5),
    status: 'live',
    markets: [
      {
        id: 'mkt-001-1',
        name: 'Match Winner',
        status: 'open',
        selections: [
          { id: 'sel-001-1-h', name: 'Real Madrid' },
          { id: 'sel-001-1-d', name: 'Draw' },
          { id: 'sel-001-1-a', name: 'FC Barcelona' },
        ],
      },
      {
        id: 'mkt-001-2',
        name: 'Over/Under 2.5 Goals',
        status: 'open',
        selections: [
          { id: 'sel-001-2-o', name: 'Over 2.5' },
          { id: 'sel-001-2-u', name: 'Under 2.5' },
        ],
      },
    ],
  },
  {
    id: 'evt-002',
    sport: 'basketball',
    homeTeam: 'LA Lakers',
    awayTeam: 'Golden State Warriors',
    league: 'NBA',
    startTime: past(0.5),
    status: 'live',
    markets: [
      {
        id: 'mkt-002-1',
        name: 'Match Winner',
        status: 'open',
        selections: [
          { id: 'sel-002-1-h', name: 'LA Lakers' },
          { id: 'sel-002-1-a', name: 'Golden State Warriors' },
        ],
      },
      {
        id: 'mkt-002-2',
        name: 'Total Points',
        status: 'open',
        selections: [
          { id: 'sel-002-2-o', name: 'Over 220.5' },
          { id: 'sel-002-2-u', name: 'Under 220.5' },
        ],
      },
    ],
  },
  {
    id: 'evt-003',
    sport: 'tennis',
    homeTeam: 'Novak Djokovic',
    awayTeam: 'Carlos Alcaraz',
    league: 'Wimbledon',
    startTime: past(0.25),
    status: 'live',
    markets: [
      {
        id: 'mkt-003-1',
        name: 'Match Winner',
        status: 'open',
        selections: [
          { id: 'sel-003-1-h', name: 'Djokovic' },
          { id: 'sel-003-1-a', name: 'Alcaraz' },
        ],
      },
      {
        id: 'mkt-003-2',
        name: 'Total Sets',
        status: 'open',
        selections: [
          { id: 'sel-003-2-3', name: '3 Sets' },
          { id: 'sel-003-2-4', name: '4 Sets' },
          { id: 'sel-003-2-5', name: '5 Sets' },
        ],
      },
    ],
  },
  {
    id: 'evt-004',
    sport: 'football',
    homeTeam: 'Manchester City',
    awayTeam: 'Liverpool FC',
    league: 'Premier League',
    startTime: future(2),
    status: 'upcoming',
    markets: [
      {
        id: 'mkt-004-1',
        name: 'Match Winner',
        status: 'open',
        selections: [
          { id: 'sel-004-1-h', name: 'Manchester City' },
          { id: 'sel-004-1-d', name: 'Draw' },
          { id: 'sel-004-1-a', name: 'Liverpool FC' },
        ],
      },
      {
        id: 'mkt-004-2',
        name: 'Both Teams to Score',
        status: 'open',
        selections: [
          { id: 'sel-004-2-y', name: 'Yes' },
          { id: 'sel-004-2-n', name: 'No' },
        ],
      },
    ],
  },
  {
    id: 'evt-005',
    sport: 'basketball',
    homeTeam: 'Boston Celtics',
    awayTeam: 'Miami Heat',
    league: 'NBA Playoffs',
    startTime: future(5),
    status: 'upcoming',
    markets: [
      {
        id: 'mkt-005-1',
        name: 'Match Winner',
        status: 'open',
        selections: [
          { id: 'sel-005-1-h', name: 'Boston Celtics' },
          { id: 'sel-005-1-a', name: 'Miami Heat' },
        ],
      },
    ],
  },
  {
    id: 'evt-006',
    sport: 'mma',
    homeTeam: 'Jon Jones',
    awayTeam: 'Stipe Miocic',
    league: 'UFC 310',
    startTime: future(24),
    status: 'upcoming',
    markets: [
      {
        id: 'mkt-006-1',
        name: 'Fight Winner',
        status: 'open',
        selections: [
          { id: 'sel-006-1-h', name: 'Jon Jones' },
          { id: 'sel-006-1-a', name: 'Stipe Miocic' },
        ],
      },
      {
        id: 'mkt-006-2',
        name: 'Method of Victory',
        status: 'open',
        selections: [
          { id: 'sel-006-2-ko', name: 'KO/TKO' },
          { id: 'sel-006-2-sub', name: 'Submission' },
          { id: 'sel-006-2-dec', name: 'Decision' },
        ],
      },
    ],
  },
  {
    id: 'evt-007',
    sport: 'tennis',
    homeTeam: 'Rafael Nadal',
    awayTeam: 'Jannik Sinner',
    league: 'Roland Garros',
    startTime: future(48),
    status: 'upcoming',
    markets: [
      {
        id: 'mkt-007-1',
        name: 'Match Winner',
        status: 'open',
        selections: [
          { id: 'sel-007-1-h', name: 'Nadal' },
          { id: 'sel-007-1-a', name: 'Sinner' },
        ],
      },
    ],
  },
  {
    id: 'evt-008',
    sport: 'hockey',
    homeTeam: 'Colorado Avalanche',
    awayTeam: 'Tampa Bay Lightning',
    league: 'NHL Playoffs',
    startTime: future(3),
    status: 'upcoming',
    markets: [
      {
        id: 'mkt-008-1',
        name: 'Match Winner',
        status: 'open',
        selections: [
          { id: 'sel-008-1-h', name: 'Colorado Avalanche' },
          { id: 'sel-008-1-a', name: 'Tampa Bay Lightning' },
        ],
      },
      {
        id: 'mkt-008-2',
        name: 'Total Goals',
        status: 'open',
        selections: [
          { id: 'sel-008-2-o', name: 'Over 5.5' },
          { id: 'sel-008-2-u', name: 'Under 5.5' },
        ],
      },
    ],
  },
]

export function generateOrderBook(selectionId: string, baseOdds: number) {
  const spread = 0.02
  const levels = 5
  const back: { odds: number; available: number }[] = []
  const lay: { odds: number; available: number }[] = []

  for (let i = 0; i < levels; i++) {
    const backOdds = parseFloat((baseOdds - spread * i).toFixed(2))
    const layOdds = parseFloat((baseOdds + spread * (i + 1)).toFixed(2))
    if (backOdds > 1.01) {
      back.push({ odds: backOdds, available: Math.floor(50 + Math.random() * 200) })
    }
    lay.push({ odds: layOdds, available: Math.floor(50 + Math.random() * 200) })
  }

  return { selectionId, back, lay }
}

export const BASE_ODDS: Record<string, number> = {
  'sel-001-1-h': 2.1,
  'sel-001-1-d': 3.4,
  'sel-001-1-a': 3.6,
  'sel-001-2-o': 1.85,
  'sel-001-2-u': 2.0,
  'sel-002-1-h': 2.3,
  'sel-002-1-a': 1.75,
  'sel-002-2-o': 1.9,
  'sel-002-2-u': 1.95,
  'sel-003-1-h': 1.65,
  'sel-003-1-a': 2.4,
  'sel-003-2-3': 2.2,
  'sel-003-2-4': 2.5,
  'sel-003-2-5': 3.5,
  'sel-004-1-h': 1.9,
  'sel-004-1-d': 3.5,
  'sel-004-1-a': 4.2,
  'sel-004-2-y': 1.75,
  'sel-004-2-n': 2.1,
  'sel-005-1-h': 1.55,
  'sel-005-1-a': 2.6,
  'sel-006-1-h': 1.45,
  'sel-006-1-a': 2.9,
  'sel-006-2-ko': 2.0,
  'sel-006-2-sub': 4.5,
  'sel-006-2-dec': 2.8,
  'sel-007-1-h': 1.5,
  'sel-007-1-a': 2.7,
  'sel-008-1-h': 1.8,
  'sel-008-1-a': 2.1,
  'sel-008-2-o': 1.85,
  'sel-008-2-u': 2.0,
}
