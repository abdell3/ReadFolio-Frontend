export const persistItem = (key: string, value: string) => {
  localStorage.setItem(key, value)
}

export const persistJSON = (key: string, value: unknown) => {
  persistItem(key, JSON.stringify(value))
}

export const readItem = (key: string) => localStorage.getItem(key)

export const readJSON = <T>(key: string): T | null => {
  const rawValue = readItem(key)

  if (!rawValue) {
    return null
  }

  try {
    return JSON.parse(rawValue) as T
  } catch (_error) {
    return null
  }
}

export const removeItem = (key: string) => {
  localStorage.removeItem(key)
}


