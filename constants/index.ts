import type { ApplicantStatus } from '../types'

/** All possible applicant statuses in pipeline order. */
export const STATUSES: ApplicantStatus[] = [
  'Pending',
  'Reviewed',
  'Interview',
  'Accepted',
  'Rejected',
]

/** Status color palette mapping. */
export const STATUS_COLORS: Record<ApplicantStatus, string> = {
  Pending: '#b8860b',
  Reviewed: '#2563eb',
  Interview: '#6d28d9',
  Accepted: '#16a34a',
  Rejected: '#dc2626',
}

/** Status background colors (light mode). */
export const STATUS_BG: Record<ApplicantStatus, string> = {
  Pending: '#fef9e7',
  Reviewed: '#eff6ff',
  Interview: '#f5f3ff',
  Accepted: '#f0fdf4',
  Rejected: '#fef2f2',
}

/** Sort options for the applicants table. */
export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'name_asc', label: 'Name A-Z' },
  { value: 'name_desc', label: 'Name Z-A' },
  { value: 'status', label: 'Status' },
] as const

/** Rows per page options. */
export const ROWS_PER_PAGE_OPTIONS = [5, 10, 20, 50] as const

/** Default rows per page. */
export const DEFAULT_ROWS_PER_PAGE = 10

/** Animation durations in seconds. */
export const ANIMATION = {
  fast: 0.15,
  normal: 0.25,
  slow: 0.35,
  drawer: 0.3,
  stagger: 0.05,
} as const

