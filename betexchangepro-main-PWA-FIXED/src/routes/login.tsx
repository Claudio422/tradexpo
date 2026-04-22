import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import {
  login,
  signup,
  getUser,
  AuthError,
  MissingIdentityError,
} from '@netlify/identity'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

type Mode = 'login' | 'signup'

function LoginPage() {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    getUser().then((u) => {
      if (u) window.location.href = '/'
    })
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)

    try {
      if (mode === 'login') {
        await login(email, password)
        window.location.href = '/'
      } else {
        const user = await signup(email, password, { full_name: name })
        if (user.emailVerified) {
          window.location.href = '/'
        } else {
          setSuccess('Account created! Check your email to confirm your account.')
        }
      }
    } catch (err) {
      if (err instanceof MissingIdentityError) {
        setError('Identity service is not configured. Please deploy to Netlify to use authentication.')
      } else if (err instanceof AuthError) {
        if (err.status === 401) setError('Invalid email or password.')
        else if (err.status === 403) setError('Signups are not allowed.')
        else if (err.status === 422) setError('Invalid email or password format.')
        else setError(err.message)
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto pt-10">
      <div className="text-center mb-8">
        <Link to="/" className="text-3xl font-black text-emerald-400">⚡ BetExchange</Link>
        <p className="text-gray-400 mt-2 text-sm">Virtual sports betting exchange</p>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
        {/* Mode tabs */}
        <div className="flex gap-1 bg-gray-800 rounded-lg p-1 mb-6">
          <button
            onClick={() => { setMode('login'); setError(null); setSuccess(null) }}
            className={`flex-1 py-2 rounded-md text-sm font-semibold transition-colors ${mode === 'login' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Log In
          </button>
          <button
            onClick={() => { setMode('signup'); setError(null); setSuccess(null) }}
            className={`flex-1 py-2 rounded-md text-sm font-semibold transition-colors ${mode === 'signup' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Sign Up
          </button>
        </div>

        {mode === 'signup' && (
          <div className="bg-emerald-900/20 border border-emerald-800/40 rounded-lg px-4 py-3 mb-5 text-sm text-emerald-300">
            🎉 New accounts start with <strong>£1,000</strong> in virtual currency!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                required
              />
            </div>
          )}

          <div>
            <label className="text-sm text-gray-400 mb-1.5 block">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              required
            />
          </div>

          <div>
            <label className="text-sm text-gray-400 mb-1.5 block">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 8 characters"
              minLength={8}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              required
            />
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-800 rounded-lg px-4 py-2.5 text-sm text-red-400">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-emerald-900/30 border border-emerald-800 rounded-lg px-4 py-2.5 text-sm text-emerald-400">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition-colors"
          >
            {loading ? '...' : mode === 'login' ? 'Log In' : 'Create Account'}
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-gray-600 mt-6">
        BetExchange uses virtual currency only. No real money involved.
      </p>
    </div>
  )
}
