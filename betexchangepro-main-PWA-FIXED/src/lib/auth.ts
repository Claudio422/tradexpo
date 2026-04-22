export interface AuthUser {
  id: string
  email: string
  name?: string
}

export function getUserFromRequest(request: Request): AuthUser | null {
  const cookieHeader = request.headers.get('cookie') || ''
  const cookies: Record<string, string> = {}
  cookieHeader.split(';').forEach((c) => {
    const [k, ...v] = c.trim().split('=')
    if (k) cookies[k.trim()] = v.join('=')
  })

  const token = cookies['nf_jwt']
  if (!token) return null

  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    if (!payload.sub) return null
    return {
      id: payload.sub,
      email: payload.email || '',
      name: payload.user_metadata?.full_name,
    }
  } catch {
    return null
  }
}
