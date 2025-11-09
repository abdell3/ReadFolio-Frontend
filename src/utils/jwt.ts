type JwtPayload = {
  exp?: number
  iat?: number
  [key: string]: unknown
}

const decodeSegment = (segment: string) =>
  JSON.parse(
    decodeURIComponent(
      atob(segment)
        .split('')
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    )
  )

export const parseJwt = <T extends JwtPayload = JwtPayload>(token: string): T | null => {
  try {
    const [, payload] = token.split('.')

    if (!payload) {
      return null
    }

    return decodeSegment(payload) as T
  } catch (_error) {
    return null
  }
}

export const isTokenExpired = (token: string | null) => {
  if (!token) {
    return true
  }

  const payload = parseJwt(token)

  if (!payload?.exp) {
    return false
  }

  const now = Math.floor(Date.now() / 1000)
  return payload.exp < now
}


