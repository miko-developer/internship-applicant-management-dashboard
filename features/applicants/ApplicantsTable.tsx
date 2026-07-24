import { ArrowUpDown, ChevronLeft, ChevronRight, Eye, Search, SlidersHorizontal, UsersRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import type { Applicant, ApplicantStatus } from '../../types'
import { Button, EmptyState, Skeleton, StatusPill } from '../../components/ui'
import { useUpdateStatus } from './use-applicants'

const statuses: Array<'All' | ApplicantStatus> = ['All', 'Pending', 'Reviewed', 'Interview', 'Accepted', 'Rejected']

export function ApplicantsTable({
  applicants,
  total,
  isLoading,
  isError,
  onRetry,
  page,
  onPage,
  search,
  onSearch,
  status,
  onStatus,
  sort,
  onSort,
  onSelect,
}: {
  applicants: Applicant[]
  total: number
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  page: number
  onPage: (page: number) => void
  search: string
  onSearch: (value: string) => void
  status: string
  onStatus: (value: string) => void
  sort: string
  onSort: (value: string) => void
  onSelect: (applicant: Applicant) => void
}) {
  const [term, setTerm] = useState(search)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const mutation = useUpdateStatus()
  const count = Math.max(1, Math.ceil(total / 10))

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  const handleSearch = (value: string) => {
    setTerm(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => onSearch(value), 500)
  }

  const changeStatus = (id: string, next: ApplicantStatus) =>
    mutation.mutate(
      { id, status: next },
      { onSuccess: () => toast.success('Applicant status updated') },
    )

  if (isLoading) return <TableSkeleton />
  if (isError)
    return (
      <EmptyState
        icon={<UsersRound />}
        title="We couldn't load applicants"
        description="Check your connection, then try again."
        action={<Button onClick={onRetry}>Try again</Button>}
      />
    )

  return (
    <section className="table-card">
      <div className="list-toolbar">
        <label className="search">
          <Search size={17} />
          <input
            value={term}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search applicants"
            aria-label="Search applicants"
          />
        </label>
        <div className="filters">
          <label>
            <SlidersHorizontal size={16} />
            <select
              value={status}
              onChange={(e) => onStatus(e.target.value)}
              aria-label="Filter by status"
            >
              {statuses.map((item) => (
                <option key={item} value={item === 'All' ? '' : item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            <ArrowUpDown size={16} />
            <select
              value={sort}
              onChange={(e) => onSort(e.target.value)}
              aria-label="Sort applicants"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="name_asc">Name A-Z</option>
              <option value="name_desc">Name Z-A</option>
              <option value="status">Status</option>
            </select>
          </label>
        </div>
      </div>

      {applicants.length === 0 ? (
        <EmptyState
          icon={<UsersRound />}
          title="No applicants found"
          description="Try a different search or clear the active filters."
          action={
            <Button
              className="secondary"
              onClick={() => {
                onSearch('')
                onStatus('')
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="desktop-table">
            <table>
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Role</th>
                  <th>Applied</th>
                  <th>Status</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {applicants.map((applicant) => (
                  <tr key={applicant.id}>
                    <td>
                      <div className="person">
                        <span className="avatar">
                          {applicant.name.slice(0, 2).toUpperCase()}
                        </span>
                        <span>
                          <strong>{applicant.name}</strong>
                          <small>{applicant.email}</small>
                        </span>
                      </div>
                    </td>
                    <td>{applicant.role}</td>
                    <td>
                      {new Date(applicant.appliedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td>
                      <select
                        className="status-select"
                        value={applicant.status}
                        onChange={(e) =>
                          changeStatus(applicant.id, e.target.value as ApplicantStatus)
                        }
                        aria-label={`Update ${applicant.name}'s status`}
                      >
                        {statuses.slice(1).map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        className="row-action"
                        onClick={() => onSelect(applicant)}
                        aria-label={`View ${applicant.name}`}
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mobile-cards">
            {applicants.map((applicant) => (
              <article
                className="applicant-card"
                key={applicant.id}
                onClick={() => onSelect(applicant)}
              >
                <div className="person">
                  <span className="avatar">
                    {applicant.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span>
                    <strong>{applicant.name}</strong>
                    <small>{applicant.role}</small>
                  </span>
                </div>
                <StatusPill status={applicant.status} />
                <small>{applicant.email}</small>
              </article>
            ))}
          </div>
        </>
      )}

      <footer className="pagination">
        <span>
          Showing {applicants.length} of {total} applicants
        </span>
        <div>
          <button
            onClick={() => onPage(page - 1)}
            disabled={page === 1}
            aria-label="Previous page"
          >
            <ChevronLeft size={18} />
          </button>
          <span>
            Page {page} of {count}
          </span>
          <button
            onClick={() => onPage(page + 1)}
            disabled={page === count}
            aria-label="Next page"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </footer>
    </section>
  )
}

function TableSkeleton() {
  return (
    <section className="table-card">
      <div className="list-toolbar">
        <Skeleton className="search-skeleton" />
        <Skeleton className="filter-skeleton" />
      </div>
      {Array.from({ length: 6 }, (_, i) => (
        <div className="skeleton-row" key={i}>
          <Skeleton />
          <Skeleton />
          <Skeleton />
        </div>
      ))}
    </section>
  )
}

