# BetExchange — Virtual Sports Betting Exchange

A full-featured sports betting exchange platform using virtual currency. Place back and lay bets on live and upcoming sports events — no real money involved.

## Features

- **Betting Exchange**: Back (bet for) or Lay (bet against) outcomes, just like a real exchange
- **Order Book**: Visual ladder showing available back/lay odds with liquidity depth
- **Multi-Sport**: Football, Basketball, Tennis, MMA, Hockey events
- **Virtual Wallet**: Start with £1,000 virtual currency, track balance and in-play funds
- **Bet Management**: View open bets, settled history, cancel pending bets
- **Authentication**: Sign up / log in via Netlify Identity

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | TanStack Start (SSR) |
| Router | TanStack Router v1 (file-based) |
| Styling | Tailwind CSS v4 |
| Auth | Netlify Identity (`@netlify/identity`) |
| Storage | Netlify Blobs (`@netlify/blobs`) |
| Deployment | Netlify |

## How It Works

### Back vs Lay

- **BACK** (blue): Bet that a selection **will** win. Stake is your max loss; profit = stake × (odds − 1).
- **LAY** (pink): Bet that a selection **will not** win. Liability = stake × (odds − 1); profit = stake.

### Order Book

Each market shows 3 levels of back and lay odds. Click any odds cell to open a bet slip with quick-stake buttons (£5, £10, £25, £50, £100).

### Virtual Currency

All accounts start with £1,000 in virtual funds. Placed bets freeze funds (back stake or lay liability) until the event settles. Winnings are credited automatically.

## Running Locally

```bash
# Install dependencies
npm install

# Start local dev server (uses Netlify CLI for Identity + Blobs emulation)
netlify dev
```

The app runs at `http://localhost:8888`.

## Project Structure

```
src/
  lib/
    types.ts          # TypeScript interfaces
    blobs.ts          # Netlify Blobs helpers
    auth.ts           # JWT cookie parser
    seed-data.ts      # Sample events + order book generator
  routes/
    __root.tsx        # Root layout + header with live wallet balance
    index.tsx         # Events lobby with sport filter
    event.$eventId.tsx # Event detail + order book + bet slip
    wallet.tsx        # Wallet stats + open/settled bets
    login.tsx         # Login / sign up
    api/
      events.ts       # GET /api/events
      events.$eventId.ts # GET /api/events/:id
      wallet.ts       # GET /api/wallet
      bets.ts         # GET/POST /api/bets
      bets.$betId.ts  # DELETE /api/bets/:id
netlify/
  functions/
    identity-signup.mts  # Init £1,000 wallet on new signup
```
