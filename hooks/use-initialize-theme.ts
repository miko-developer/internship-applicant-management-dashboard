import { useEffect } from 'react'
import { useThemeStore } from '../stores/theme-store'

/**
 * Hydrate the theme on initial load.
 * Call this once at the root of the application.
 */
export function useInitializeTheme() {
  const hydrate = useThemeStore((s) => s._hydrate)

  useEffect(() => {
    hydrate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

