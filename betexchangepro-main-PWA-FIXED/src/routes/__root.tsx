import { HeadContent, Scripts, createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { getUser, logout, onAuthChange, AUTH_EVENTS, handleAuthCallback } from '@netlify/identity'
import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'BetExchange — Virtual Sports Betting' },
      { name: 'theme-color', content: '#000000' },
    ],
    links: [
      { rel: 'manifest', href: '/manifest.json' },
      { rel: 'icon', href: '/icons/icon-192.png' },
      { rel: 'apple-touch-icon', href: '/icons/icon-192.png' },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body className="bg-gray-950 text-gray-100 min-h-screen">
        <AppLayout>{children}</AppLayout>
        <Scripts />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function () {
                  navigator.serviceWorker.register('/sw.js').catch(function (err) {
                    console.log('Erro ao registrar SW:', err);
                  });
                });
              }
            `,
          }}
        />
      </body>
    </html>
  )
}

function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ email: string } | null>(null)
  const [balance, setBalance] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    handleAuthCallback().catch(() => {})

    getUser().then((u) => {
      setUser(u ? { email: u.email } : null)
      setLoading(false)
    })

    const unsub = onAuthChange((event, u) => {
      if (event === AUTH_EVENTS.LOGIN || event === AUTH_EVENTS.TOKEN_REFRESH) {
        setUser(u ? { email: u.email } : null)
      } else if (event === AUTH_EVENTS.LOGOUT) {
        setUser(null)
        setBalance(null)
      }
    })
    return () => unsub()
  }, [])

  useEffect(() => {
    if (!user) return
    fetch('/api/wallet')
      .then((r) => r.json())
      .then((w) => setBalance(w.balance - w.frozenBalance))
      .catch(() => {})
  }, [user])

  async function handleLogout() {
    await logout()
    window.location.href = '/'
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 font-bold text-lg text-emerald-400 hover:text-emerald-300">
              <span className="text-2xl">⚡</span>
              <span>BetExchange</span>
            </Link>
            <nav className="hidden md:flex items-center gap-4 text-sm">
              <Link to="/" className="text-gray-300 hover:text-white transition-colors [&.active]:text-emerald-400">
                Events
              </Link>
              {user && (
                <Link to="/wallet" className="text-gray-300 hover:text-white transition-colors [&.active]:text-emerald-400">
                  My Bets
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {!loading && (
              <>
                {user ? (
                  <>
                    {balance !== null && (
                      <Link to="/wallet" className="flex items-center gap-1.5 bg-emerald-900/40 border border-emerald-700 text-emerald-400 px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-emerald-900/60 transition-colors">
                        <span>💰</span>
                        <span>£{balance.toFixed(2)}</span>
                      </Link>
                    )}
                    <span className="text-gray-400 text-sm hidden sm:block">{user.email}</span>
                    <button
                      onClick={handleLogout}
                      className="text-sm text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg border border-gray-700 hover:border-gray-600"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold px-4 py-1.5 rounded-lg transition-colors"
                  >
                    Login / Sign Up
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <Outlet />
      </main>

      <footer className="border-t border-gray-800 py-4 px-4 text-center text-xs text-gray-500">
        BetExchange — Virtual money only. No real gambling. For entertainment purposes only.
      </footer>
    </div>
  )
}
