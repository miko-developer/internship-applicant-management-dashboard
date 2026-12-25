import { api } from './client'
import type { Applicant, ApplicantStatus, PageResult, User } from '../types'
export interface ListParams { page: number; limit: number; search?: string; status?: string; sort?: string }

function capitalizeStatus(s: string): ApplicantStatus {
  const map: Record<string, ApplicantStatus> = { pending: 'Pending', reviewed: 'Reviewed', interview: 'Interview', accepted: 'Accepted', rejected: 'Rejected' }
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
    skills: Array.isArray(raw.skills) ? raw.skills as string[] : [],
    experience: (raw.experienceLevel ?? raw.experience ?? undefined) as string | undefined,
    education: (raw.education ?? undefined) as string | undefined,
    portfolio: (raw.portfolioUrl ?? raw.portfolio ?? undefined) as string | undefined,
    resumeUrl: (raw.resumeUrl ?? raw.resume ?? undefined) as string | undefined,
  }
}

export async function signIn(email: string, password: string) {
  const { data } = await api.post('/auth/login', { email, password })
  const body = data as { accessToken?: string; token?: string; user?: User }
  const user = body.user ? { id: body.user.id ?? '', email: body.user.email ?? email, name: body.user.name } : { id: 'admin', email }
  return { token: body.accessToken ?? body.token ?? '', user }
}

export async function getApplicants(params: ListParams): Promise<PageResult<Applicant>> {
  const { data } = await api.get('/applicants', { params })
  const body = data as { data?: Record<string, unknown>[]; items?: Record<string, unknown>[]; total?: number; page?: number; limit?: number } | Record<string, unknown>[]
  const rows = Array.isArray(body) ? body : body.items ?? body.data ?? []
  const page = Array.isArray(body) ? params.page : body.page ?? params.page
  const limit = Array.isArray(body) ? params.limit : body.limit ?? params.limit
  return { items: rows.map(mapApplicant), total: (Array.isArray(body) ? body.length : body.total ?? rows.length) ?? 0, page, limit }
}

export async function updateApplicantStatus(id: string, status: ApplicantStatus) {
  const { data } = await api.patch(`/applicants/${id}/status`, { status: status.toLowerCase() })
  const raw = data as Record<string, unknown>
  return mapApplicant(raw)
}
