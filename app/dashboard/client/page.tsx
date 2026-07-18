'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Bell, Clock, ArrowRight, Plus, AlertCircle, Pencil, X, LucidePencil } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { LinkButton } from '@/components/link-button'
import { Button } from '@/components/ui/button'
import { Navbar } from '@/components/navbar'
import { ProtectedRoute } from '@/components/protected-route'
import { useAuth } from '@/lib/auth-context'
import {
  appointmentsApi,
  notificationsApi,
  ApiAppointment,
  ApiNotification,
  ApiError,
} from '@/lib/api'
import Link from 'next/link'

function lawyerNameOf(appt: ApiAppointment) {
  return typeof appt.lawyer_id === 'object' ? appt.lawyer_id.name : 'Lawyer'
}

function initials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
}

function statusVariant(status: ApiAppointment['status']) {
  switch (status) {
    case 'Accepted':
      return 'success'
    case 'Completed':
      return 'success'
    case 'Rejected':
    case 'Cancelled':
      return 'error'
    default:
      return 'warning'
  }
}

function ClientDashboardContent() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState<ApiAppointment[]>([])
  const [notifications, setNotifications] = useState<ApiNotification[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  const loadData = () => {
    setIsLoading(true)
    setError('')
    Promise.all([
      appointmentsApi.getMine({ sortBy: 'upcoming' }),
      notificationsApi.list().catch(() => ({ notifications: [] as ApiNotification[] })),
    ])
      .then(([apptRes, notifRes]) => {
        setAppointments(apptRes.appointments)
        setNotifications(notifRes.notifications)
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Failed to load your dashboard.'))
      .finally(() => setIsLoading(false))
  }

  useEffect(loadData, [])

  const handleCancel = async (id: string) => {
    setCancellingId(id)
    try {
      await appointmentsApi.updateStatus(id, 'Cancelled')
      loadData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not cancel appointment.')
    } finally {
      setCancellingId(null)
    }
  }

  const upcoming = appointments.filter((a) => ['Pending', 'Accepted'].includes(a.status))
  const unreadCount = notifications.filter((n) => !n.isRead).length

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
      <Navbar showAuth logo="LegalEase" links={[{ label: 'Browse Lawyers', href: '/lawyers' }]} />
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Welcome, {user?.name?.split(' ')[0]}</h1>
            <p className="text-muted">Manage your legal matters and appointments</p>
          </div>
          <Link href="/dashboard/client/profile">
            <Button variant="outline" size="sm" className="flex items-center gap-2 text-accent">
              <Pencil className="w-4 h-4 mr-2" /> Edit Profile
            </Button>
          </Link>
        </motion.div>


        {error && (
          <div className="flex items-center gap-2 p-4 mb-8 rounded-lg bg-error/10 border border-error/30 text-error text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Quick Stats */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
        >
          {[
            { label: 'Upcoming Appointments', value: upcoming.length, icon: '📅' },
            { label: 'Total Appointments', value: appointments.length, icon: '📋' },
            { label: 'Unread Notifications', value: unreadCount, icon: '🔔' },
          ].map((stat, i) => (
            <motion.div key={i} variants={itemVariants} className="card-base">
              <div className="text-2xl mb-2">{stat.icon}</div>
              <p className="text-muted text-sm mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-foreground">{isLoading ? '—' : stat.value}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upcoming Appointments */}
            <motion.div variants={itemVariants} initial="hidden" animate="visible" className="card-base">
              <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Your Appointments</h2>
                  <p className="text-sm text-muted mt-1">Scheduled consultations</p>
                </div>
                <LinkButton variant="outline" size="sm" href="/lawyers">
                  <Plus className="w-4 h-4 mr-2" /> Book New
                </LinkButton>
              </div>

              {isLoading ? (
                <p className="text-muted text-sm">Loading…</p>
              ) : appointments.length === 0 ? (
                <p className="text-muted text-sm">
                  You don't have any appointments yet. Browse our{' '}
                  <LinkButton variant="ghost" href="/lawyers" className="px-0 text-accent">
                    lawyer directory
                  </LinkButton>{' '}
                  to book one.
                </p>
              ) : (
                <div className="space-y-4">
                  {appointments.map((appointment) => (
                    <motion.div
                      key={appointment._id}
                      className="card-interactive p-4 flex items-start justify-between flex-col sm:flex-row sm:items-start sm:justify-between gap-4 "
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-full bg-accent/50 flex items-center justify-center text-white font-semibold text-sm shrink-0">
                          {initials(lawyerNameOf(appointment))}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">{lawyerNameOf(appointment)}</h3>
                          <p className="text-sm text-muted mb-2">{appointment.reason}</p>
                          <div className="flex items-center gap-4 text-xs text-muted">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />{' '}
                              {new Date(appointment.appointment_date).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {appointment.appointment_time}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-row sm:flex-col justify-between items-center gap-8">
                        <Badge variant={statusVariant(appointment.status)} size="sm">
                          {appointment.status}
                        </Badge>
                        {['Pending', 'Accepted'].includes(appointment.status) && (
                          <button
                            onClick={() => handleCancel(appointment._id)}
                            disabled={cancellingId === appointment._id}
                            className="text-xs text-muted hover:text-error transition-smooth flex items-center gap-1 disabled:opacity-50"
                          >
                            <X className="w-3 h-3" />
                            {cancellingId === appointment._id ? 'Cancelling…' : 'Cancel'}
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Notifications */}
            <motion.div variants={itemVariants} initial="hidden" animate="visible" className="card-base">
              <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-accent" />
                  <h2 className="text-lg font-semibold text-foreground">Notifications</h2>
                  {unreadCount > 0 && (
                    <Badge variant="default" size="sm">
                      {unreadCount}
                    </Badge>
                  )}
                </div>
              </div>

              {notifications.length === 0 ? (
                <p className="text-sm text-muted">No notifications yet.</p>
              ) : (
                <div className="space-y-3">
                  {notifications.slice(0, 6).map((notif) => (
                    <motion.div
                      key={notif._id}
                      className={`p-3 rounded-lg border ${notif.isRead ? 'border-border bg-surface/30' : 'border-accent/30 bg-accent/5'
                        }`}
                    >
                      <p className="text-sm text-foreground font-medium">{notif.message}</p>
                      <p className="text-xs text-muted mt-1">
                        {new Date(notif.createdAt).toLocaleString()}
                      </p>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Quick Actions */}
            <motion.div variants={itemVariants} initial="hidden" animate="visible" className="card-base">
              <h2 className="text-lg font-semibold text-foreground mb-4 border-b border-border pb-4">Quick Actions</h2>
              <div className="space-y-3">
                <LinkButton variant="outline" className="w-full justify-start" href="/lawyers">
                  <ArrowRight className="w-4 h-4 mr-2" /> Browse Lawyers
                </LinkButton>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ClientDashboard() {
  return (
    <ProtectedRoute role="client">
      <ClientDashboardContent />
    </ProtectedRoute>
  )
}
