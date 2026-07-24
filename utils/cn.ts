import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merge Tailwind classes safely, resolving conflicts.
 * Only used for dynamic class composition; no Tailwind directives needed.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

