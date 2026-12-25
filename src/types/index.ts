export type ApplicantStatus = 'Pending' | 'Reviewed' | 'Interview' | 'Accepted' | 'Rejected'

export interface Applicant {
  id: string
  name: string
  email: string
  phone?: string
  appliedAt: string
  status: ApplicantStatus
  role: string
  skills: string[]
  experience?: string
  education?: string
  university?: string
  degree?: string
  portfolio?: string
  resumeUrl?: string
  github?: string
  linkedin?: string
  coverLetter?: string
  avatar?: string
  favorite?: boolean
}

export interface StatusChange {
  id: string
  applicantId: string
  from: ApplicantStatus
  to: ApplicantStatus
  changedAt: string
  changedBy?: string
}

export interface PageResult<T> {
  items: T[]
  total: number
  page: number
  limit: number
}

export interface User {
  id: string
  email: string
  name?: string
}

export interface DashboardStats {
  total: number
  pending: number
  reviewed: number
  interview: number
  accepted: number
  rejected: number
}

export interface WeeklyApplications {
  week: string
  count: number
}

export interface MonthlyApplications {
  month: string
  count: number
}

export interface ListParams {
  page: number
  limit: number
  search?: string
  status?: string
  university?: string
  skills?: string[]
  hasResume?: boolean
  hasPortfolio?: boolean
  dateFrom?: string
  dateTo?: string
  sort?: string
}

export type SortField = 'name' | 'appliedAt' | 'status' | 'role'
export type SortDirection = 'asc' | 'desc'

export interface SortConfig {
  field: SortField
  direction: SortDirection
}
