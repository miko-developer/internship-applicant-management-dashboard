import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../components/layout'
import { Skeleton } from '../components/ui'
import { useAuthStore } from '../stores/auth-store'
const LoginPage = lazy(() => import('../pages/LoginPage').then((m) => ({ default: m.LoginPage })))
const DashboardPage = lazy(() => import('../pages/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const ApplicantsPage = lazy(() => import('../pages/ApplicantsPage').then((m) => ({ default: m.ApplicantsPage })))
function Protected() { return useAuthStore((s) => s.token) ? <AppLayout /> : <Navigate to="/login" replace /> }
function Loading() { return <div className="page"><Skeleton className="page-skeleton"/></div> }
export default function App() { return <Suspense fallback={<Loading/>}><Routes><Route path="/login" element={<LoginPage/>}/><Route element={<Protected/>}><Route path="/" element={<DashboardPage/>}/><Route path="/applicants" element={<ApplicantsPage/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes></Suspense> }
