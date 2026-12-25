import { ArrowUpRight, CheckCircle2, Clock3, RotateCcw, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, EmptyState, Skeleton, StatusPill } from '../components/ui'
import { useApplicants } from '../features/applicants/use-applicants'
export function DashboardPage() {
  const query = useApplicants({ page: 1, limit: 5, sort: 'newest' })
  const applicants = query.data?.items ?? []
  const total = query.data?.total ?? 0
  const cards = [
    { label: 'Total applicants', value: total, icon: Users, note: 'All time submissions' },
    { label: 'In review', value: applicants.filter((a) => a.status === 'Reviewed').length, icon: Clock3, note: 'Awaiting a decision' },
    { label: 'Accepted', value: applicants.filter((a) => a.status === 'Accepted').length, icon: CheckCircle2, note: 'Offers extended' },
  ]

  if (query.isError) {
    return (
      <div className="page">
        <EmptyState
          icon={<Users />}
          title="Unable to load dashboard"
          description="Something went wrong while fetching your pipeline data."
          action={
            <Button onClick={() => query.refetch()}>
              <RotateCcw size={16} /> Try again
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page-heading">
        <div>
          <span className="eyebrow">Tuesday, 23 July</span>
          <h1>Good morning, team.</h1>
          <p>Here’s how your internship pipeline is moving today.</p>
        </div>
        <Link className="button" to="/applicants">
          View applicants
          <ArrowUpRight size={16} />
        </Link>
      </header>

      <section className="metric-grid">
        {cards.map(({ label, value, icon: Icon, note }) => (
          <article className="metric-card" key={label}>
            <div className="metric-icon">
              <Icon size={19} />
            </div>
            <span>{label}</span>
            <strong>
              {query.isLoading ? <Skeleton className="value-skeleton" /> : value}
            </strong>
            <small>{note}</small>
          </article>
        ))}
      </section>

      <section className="overview-grid">
        <article className="recent-card">
          <header>
            <div>
              <h2>Recent applicants</h2>
              <p>The latest additions to your pipeline.</p>
            </div>
            <Link to="/applicants">View all</Link>
          </header>
          {query.isLoading
            ? Array.from({ length: 4 }, (_, i) => (
                <div className="recent-row" key={i}>
                  <Skeleton />
                  <Skeleton />
                </div>
              ))
            : applicants.length
              ? applicants.map((applicant) => (
                  <div className="recent-row" key={applicant.id}>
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
                  </div>
                ))
              : <p className="muted center">No recent applications yet.</p>}
        </article>

        <article className="insight-card">
          <span className="eyebrow">Pipeline health</span>
          <h2>Keep the momentum.</h2>
          <p>
            Make time to review new applications within 48 hours so promising
            candidates never lose interest.
          </p>
          <div className="progress">
            <span />
          </div>
          <strong>Review cadence: building</strong>
        </article>
      </section>
    </div>
  )
}
