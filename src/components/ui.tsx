import { type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
export function Button({ children, className = '', loading, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) { return <button className={`button ${className}`} disabled={loading || props.disabled} {...props}>{loading && <Loader2 size={16} className="spin" />}{children}</button> }
export function Skeleton({ className = '' }: { className?: string }) { return <span className={`skeleton ${className}`} aria-hidden="true" /> }
export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) { return <section className="empty-state"> <div className="empty-icon">{icon}</div><h3>{title}</h3><p>{description}</p>{action}</section> }
export function StatusPill({ status }: { status: string }) { return <span className={`status status-${status.toLowerCase()}`}>{status}</span> }
