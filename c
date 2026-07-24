type ApiOptions = {
  params?: Record<string, unknown>
  responseType?: 'blob'
  headers?: Record<string, string>
}

async function apiRequest(
  method: string,
  url: string,
  options: { params?: Record<string, unknown>; data?: unknown; responseType?: 'blob'; headers?: Record<string, string> } = {},
) {
  let requestUrl = url

  if (options.params) {
    const query = new URLSearchParams()
    for (const [key, value] of Object.entries(options.params)) {
      if (value === undefined || value === null) continue
      if (Array.isArray(value)) {
        value.forEach((item) => query.append(key, String(item)))
      } else {
        query.append(key, String(value))
      }
    }
    const queryString = query.toString()
    if (queryString) {
      requestUrl += (url.includes('?') ? '&' : '?') + queryString
    }
  }

  const response = await fetch(requestUrl, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    body: options.data !== undefined ? JSON.stringify(options.data) : undefined,
  })

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`)
  }

  const data = options.responseType === 'blob' ? await response.blob() : await response.json()
  return { data }
}

const api = {
  get(url: string, options?: ApiOptions) {
    return apiRequest('GET', url, options)
  },
  post(url: string, data?: unknown) {
    return apiRequest('POST', url, { data })
  },
  patch(url: string, data?: unknown) {
    return apiRequest('PATCH', url, { data })
  },
  delete(url: string, options?: { data?: unknown }) {
    return apiRequest('DELETE', url, options)
  },
}

type ApplicantStatus = 'Pending' | 'Reviewed' | 'Interview' | 'Accepted' | 'Rejected' | string

type Applicant = {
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
  favorite: boolean
}

type PageResult<T> = {
  items: T[]
  total: number
  page: number
  limit: number
}

type User = {
  id: string
  email: string
  name?: string
}

type StatusChange = {
  id: string
  applicantId: string
  from: ApplicantStatus
  to: ApplicantStatus
  changedAt: string
  changedBy?: string
}

type DashboardStats = {
  total: number
  pending: number
  reviewed: number
  interview: number
  accepted: number
  rejected: number
}

type WeeklyApplications = {
  week: string
  count: number
}

type MonthlyApplications = {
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

function capitalizeStatus(s: string): ApplicantStatus {
  const map: Record<string, ApplicantStatus> = {
    pending: 'Pending',
    reviewed: 'Reviewed',
    interview: 'Interview',
    accepted: 'Accepted',
    rejected: 'Rejected',
  }
  return map[s.toLowerCase()] ?? (s.charAt(0).toUpperCase() + s.slice(1)) as ApplicantStatus
}

function mapApplicant(raw: Record<string, unknown>): Applicant {
  return {
    id: (raw.id ?? raw._id ?? '') as string,
    name: (raw.fullName ?? raw.name ?? '') as string,
    email: (raw.email ?? '') as string,
    phone: (raw.phoneNumber ?? raw.phone ?? undefined) as string | undefined,
    appliedAt: (raw.applicationDate ?? raw.appliedAt ?? raw.createdAt ?? '') as string,
    status: capitalizeStatus((raw.status ?? 'Pending') as string),
    role: (raw.track ?? raw.role ?? '') as string,
    skills: Array.isArray(raw.skills) ? (raw.skills as string[]) : [],
    experience: (raw.experienceLevel ?? raw.experience ?? undefined) as string | undefined,
    education: (raw.education ?? undefined) as string | undefined,
    university: (raw.university ?? undefined) as string | undefined,
    degree: (raw.degree ?? undefined) as string | undefined,
    portfolio: (raw.portfolioUrl ?? raw.portfolio ?? undefined) as string | undefined,
    resumeUrl: (raw.resumeUrl ?? raw.resume ?? undefined) as string | undefined,
    github: (raw.github ?? undefined) as string | undefined,
    linkedin: (raw.linkedin ?? undefined) as string | undefined,
    coverLetter: (raw.coverLetter ?? undefined) as string | undefined,
    avatar: (raw.avatar ?? undefined) as string | undefined,
    favorite: (raw.favorite ?? false) as boolean,
  }
}

function mapStatusChange(raw: Record<string, unknown>): StatusChange {
  return {
    id: (raw.id ?? raw._id ?? '') as string,
    applicantId: (raw.applicantId ?? '') as string,
    from: capitalizeStatus((raw.from ?? 'Pending') as string),
    to: capitalizeStatus((raw.to ?? 'Pending') as string),
    changedAt: (raw.changedAt ?? raw.createdAt ?? '') as string,
    changedBy: (raw.changedBy ?? undefined) as string | undefined,
  }
}

// ─── Authentication ───────────────────────────────────────────

export async function signIn(email: string, password: string) {
  const { data } = await api.post('/auth/login', { email, password })
  const body = data as { accessToken?: string; token?: string; user?: User }
  const user = body.user
    ? { id: body.user.id ?? '', email: body.user.email ?? email, name: body.user.name }
    : { id: 'admin', email }
  return { token: body.accessToken ?? body.token ?? '', user }
}

// ─── Applicants CRUD ──────────────────────────────────────────

export async function getApplicants(params: ListParams): Promise<PageResult<Applicant>> {
  const { data } = await api.get('/applicants', { params })
  const body = data as
    | { data?: Record<string, unknown>[]; items?: Record<string, unknown>[]; total?: number; page?: number; limit?: number }
    | Record<string, unknown>[]
  const rows = Array.isArray(body) ? body : body.items ?? body.data ?? []
  const page = Array.isArray(body) ? params.page : body.page ?? params.page
  const limit = Array.isArray(body) ? params.limit : body.limit ?? params.limit
  return {
    items: rows.map(mapApplicant),
    total: (Array.isArray(body) ? body.length : body.total ?? rows.length) ?? 0,
    page,
    limit,
  }
}

export async function updateApplicantStatus(id: string, status: ApplicantStatus) {
  const { data } = await api.patch(`/applicants/${id}/status`, { status: status.toLowerCase() })
  const raw = data as Record<string, unknown>
  return mapApplicant(raw)
}

// ─── Bulk Operations ──────────────────────────────────────────

export async function bulkUpdateStatus(ids: string[], status: ApplicantStatus) {
  const { data } = await api.patch('/applicants/bulk/status', {
    ids,
    status: status.toLowerCase(),
  })
  const body = data as { modified?: number; items?: Record<string, unknown>[] }
  return {
    modified: body.modified ?? 0,
    items: (body.items ?? []).map(mapApplicant),
  }
}

export async function bulkDelete(ids: string[]) {
  const { data } = await api.delete('/applicants/bulk', { data: { ids } })
  return (data as { deleted?: number }).deleted ?? 0
}

// ─── Favorites ─────────────────────────────────────────────────

export async function toggleFavorite(id: string, favorite: boolean) {
  const { data } = await api.patch(`/applicants/${id}/favorite`, { favorite })
  return mapApplicant(data as Record<string, unknown>)
}

// ─── CSV Export ────────────────────────────────────────────────

export async function exportApplicantsCSV(params?: Partial<ListParams>): Promise<Blob> {
  const { data } = await api.get('/applicants/export', {
    params: { ...params, format: 'csv' },
    responseType: 'blob',
  })
  return data as Blob
}

/**
 * Generate CSV string on the client side (fallback).
 */
export function generateCSV(applicants: Applicant[]): string {
  const headers = [
    'Name', 'Email', 'Phone', 'Role', 'Status', 'Applied At',
    'University', 'Degree', 'Skills', 'Experience', 'Portfolio',
    'GitHub', 'LinkedIn', 'Resume URL',
  ]
  const rows = applicants.map((a) =>
    [
      a.name,
      a.email,
      a.phone ?? '',
      a.role,
      a.status,
      a.appliedAt,
      a.university ?? '',
      a.degree ?? '',
      a.skills.join('; '),
      a.experience ?? '',
      a.portfolio ?? '',
      a.github ?? '',
      a.linkedin ?? '',
      a.resumeUrl ?? '',
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(','),
  )
  return [headers.join(','), ...rows].join('\n')
}

export function downloadCSV(csv: string, filename = 'applicants.csv') {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// ─── Activity / History ───────────────────────────────────────

export async function getStatusHistory(applicantId: string): Promise<StatusChange[]> {
  const { data } = await api.get(`/applicants/${applicantId}/history`)
  const body = data as
    | { items?: Record<string, unknown>[]; data?: Record<string, unknown>[] }
    | Record<string, unknown>[]
  const rows = Array.isArray(body) ? body : body.items ?? body.data ?? []
  return rows.map(mapStatusChange)
}

export async function getRecentActivity(limit = 10): Promise<StatusChange[]> {
  const { data } = await api.get('/applicants/activity', { params: { limit } })
  const body = data as
    | { items?: Record<string, unknown>[]; data?: Record<string, unknown>[] }
    | Record<string, unknown>[]
  const rows = Array.isArray(body) ? body : body.items ?? body.data ?? []
  return rows.map(mapStatusChange)
}

// ─── Dashboard Stats ──────────────────────────────────────────

export async function getDashboardStats(): Promise<DashboardStats> {
  const { data } = await api.get('/applicants/stats')
  const body = data as Record<string, unknown>
  return {
    total: (body.total ?? 0) as number,
    pending: (body.pending ?? 0) as number,
    reviewed: (body.reviewed ?? 0) as number,
    interview: (body.interview ?? 0) as number,
    accepted: (body.accepted ?? 0) as number,
    rejected: (body.rejected ?? 0) as number,
  }
}

export async function getWeeklyApplications(): Promise<WeeklyApplications[]> {
  const { data } = await api.get('/applicants/stats/weekly')
  const body = data as
    | { items?: Record<string, unknown>[]; data?: Record<string, unknown>[] }
    | Record<string, unknown>[]
  const rows = Array.isArray(body) ? body : body.items ?? body.data ?? []
  return rows.map((r) => ({
    week: (r.week ?? '') as string,
    count: (r.count ?? 0) as number,
  }))
}

export async function getMonthlyApplications(): Promise<MonthlyApplications[]> {
  const { data } = await api.get('/applicants/stats/monthly')
  const body = data as
    | { items?: Record<string, unknown>[]; data?: Record<string, unknown>[] }
    | Record<string, unknown>[]
  const rows = Array.isArray(body) ? body : body.items ?? body.data ?? []
  return rows.map((r) => ({
    month: (r.month ?? '') as string,
    count: (r.count ?? 0) as number,
  }))
}
