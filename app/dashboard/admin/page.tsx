'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Users, Briefcase, Calendar, TrendingUp, AlertCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Navbar } from '@/components/navbar'
import { ProtectedRoute } from '@/components/protected-route'
import { adminApi, ApiUser, ApiLawyer, ApiAppointment, ApiError } from '@/lib/api'

function AdminDashboardContent() {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'lawyers' | 'appointments'>('overview')

  const [stats, setStats] = useState<{
    totalUsers: number
    totalClients: number
    totalLawyers: number
    totalAdmins: number
    totalAppointments: number
    pendingLawyerVerifications: number
  } | null>(null)
  const [users, setUsers] = useState<ApiUser[]>([])
  const [lawyers, setLawyers] = useState<ApiLawyer[]>([])
  const [appointments, setAppointments] = useState<ApiAppointment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setIsLoading(true)
    setError('')
    Promise.all([
      adminApi.stats(),
      adminApi.users({ limit: 50 }),
      adminApi.lawyers({ limit: 50 }),
      adminApi.appointments({ limit: 50 }),
    ])
      .then(([statsRes, usersRes, lawyersRes, appointmentsRes]) => {
        setStats(statsRes.stats)
        setUsers(usersRes.users)
        setLawyers(lawyersRes.lawyers)
        setAppointments(appointmentsRes.appointments)
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Failed to load admin data.'))
      .finally(() => setIsLoading(false))
  }, [])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  }

  return (
    <div className="min-h-screen bg-background pt-20 px-4 pb-12">
      <Navbar showAuth logo="LegalEase" links={[]} />
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Administration Panel</h1>
          <p className="text-muted">Manage users, lawyers, and appointments across the platform</p>
        </motion.div>

        {error && (
          <div className="flex items-center gap-2 p-4 mb-8 rounded-lg bg-error/10 border border-error/30 text-error text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Overview Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
        >
          {[
            { label: 'Total Users', value: stats?.totalUsers, icon: <Users className="w-6 h-6" /> },
            { label: 'Lawyers', value: stats?.totalLawyers, icon: <Briefcase className="w-6 h-6" /> },
            { label: 'Total Appointments', value: stats?.totalAppointments, icon: <Calendar className="w-6 h-6" /> },
            {
              label: 'Pending Verifications',
              value: stats?.pendingLawyerVerifications,
              icon: <TrendingUp className="w-6 h-6" />,
            },
          ].map((stat, i) => (
            <motion.div key={i} variants={itemVariants} className="card-base">
              <div className="flex items-start justify-between mb-4">
                <div className="text-accent">{stat.icon}</div>
              </div>
              <p className="text-muted text-sm mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-foreground">{isLoading ? '—' : stat.value ?? 0}</p>
            </motion.div>
          ))}
        </motion.div>

        {stats && stats.pendingLawyerVerifications > 0 && (
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mb-8">
            <div className="card-base border-l-4 border-l-warning">
              <div className="flex items-start gap-4">
                <AlertCircle className="w-6 h-6 text-warning shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-foreground">
                    {stats.pendingLawyerVerifications} Pending Verification
                    {stats.pendingLawyerVerifications === 1 ? '' : 's'}
                  </h3>
                  <p className="text-sm text-muted mt-1">
                    Lawyers who haven't completed their bar license and fee information yet.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tabs */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" className="card-base">
          <div className="flex gap-4 border-b border-border mb-6 overflow-x-auto pb-4">
            {(['overview', 'users', 'lawyers', 'appointments'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 px-2 font-medium text-sm whitespace-nowrap border-b-2 transition-smooth ${activeTab === tab
                    ? 'border-accent text-accent'
                    : 'border-transparent text-muted hover:text-foreground'
                  }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <motion.div variants={containerVariants} initial="hidden" animate="visible">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <motion.div variants={itemVariants} className="card-interactive p-6">
                  <h3 className="font-semibold text-foreground mb-4">User Breakdown</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Clients</span>
                      <span className="font-semibold">{stats?.totalClients ?? '—'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Lawyers</span>
                      <span className="font-semibold">{stats?.totalLawyers ?? '—'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted">Admins</span>
                      <span className="font-semibold">{stats?.totalAdmins ?? '—'}</span>
                    </div>
                  </div>
                </motion.div>

                <motion.div variants={itemVariants} className="card-interactive p-6">
                  <h3 className="font-semibold text-foreground mb-4">Recent Appointments</h3>
                  <div className="space-y-3">
                    {appointments.slice(0, 3).map((apt) => (
                      <div key={apt._id} className="text-sm p-2 rounded bg-info/10">
                        <p className="font-medium text-foreground">
                          {typeof apt.client_id === 'object' ? apt.client_id.name : 'Client'} →{' '}
                          {typeof apt.lawyer_id === 'object' ? apt.lawyer_id.name : 'Lawyer'}
                        </p>
                        <p className="text-xs text-muted">
                          {new Date(apt.appointment_date).toLocaleDateString()} • {apt.status}
                        </p>
                      </div>
                    ))}
                    {appointments.length === 0 && <p className="text-sm text-muted">No appointments yet.</p>}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}

          {activeTab === 'users' && (
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-muted">Name</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-muted">Email</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-muted">Role</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-muted">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id} className="border-b border-border hover:bg-surface/50 transition-smooth">
                        <td className="py-3 px-4 text-sm text-foreground">{u.name}</td>
                        <td className="py-3 px-4 text-sm text-muted">{u.email}</td>
                        <td className="py-3 px-4 text-sm">
                          <Badge variant="secondary" size="sm">{u.role}</Badge>
                        </td>
                        <td className="py-3 px-4 text-sm text-muted">
                          {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && !isLoading && (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-muted text-sm">
                          No users found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'lawyers' && (
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-muted">Name</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-muted">Specialty</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-muted">Rating</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-muted">Fee/hr</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-muted">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lawyers.map((l) => (
                      <tr key={l._id} className="border-b border-border hover:bg-surface/50 transition-smooth">
                        <td className="py-3 px-4 text-sm text-foreground">
                          {typeof l.user_id === 'object' ? l.user_id.name : '—'}
                        </td>
                        <td className="py-3 px-4 text-sm text-muted">{l.specialization?.join(', ') || '—'}</td>
                        <td className="py-3 px-4 text-sm">
                          <span className="font-semibold">{l.average_rating?.toFixed(1) ?? '0.0'}⭐</span>
                        </td>
                        <td className="py-3 px-4 text-sm text-foreground">${l.fee_per_hour}</td>
                        <td className="py-3 px-4 text-sm">
                          <Badge variant={l.verification_status === 'Verified' ? 'success' : 'warning'} size="sm">
                            {l.verification_status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                    {lawyers.length === 0 && !isLoading && (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-muted text-sm">
                          No lawyers found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'appointments' && (
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-muted">Client</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-muted">Lawyer</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-muted">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-muted">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((apt) => (
                      <tr key={apt._id} className="border-b border-border hover:bg-surface/50 transition-smooth">
                        <td className="py-3 px-4 text-sm text-foreground">
                          {typeof apt.client_id === 'object' ? apt.client_id.name : '—'}
                        </td>
                        <td className="py-3 px-4 text-sm text-foreground">
                          {typeof apt.lawyer_id === 'object' ? apt.lawyer_id.name : '—'}
                        </td>
                        <td className="py-3 px-4 text-sm text-muted">
                          {new Date(apt.appointment_date).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          <Badge
                            variant={
                              apt.status === 'Completed'
                                ? 'success'
                                : apt.status === 'Accepted'
                                  ? 'default'
                                  : apt.status === 'Rejected' || apt.status === 'Cancelled'
                                    ? 'error'
                                    : 'warning'
                            }
                            size="sm"
                          >
                            {apt.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                    {appointments.length === 0 && !isLoading && (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-muted text-sm">
                          No appointments found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  return (
    <ProtectedRoute role="admin">
      <AdminDashboardContent />
    </ProtectedRoute>
  )
}
