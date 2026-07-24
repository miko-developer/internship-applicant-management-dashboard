import { useEffect, useState } from 'react'

/**
 * Debounce a value by a given delay (in ms).
 * Returns the debounced value that updates only after the delay.
 */
export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}

