'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Calendar, Star, Clock, CheckCircle, XCircle, AlertCircle, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Navbar } from '@/components/navbar'
import { ProtectedRoute } from '@/components/protected-route'
import { useAuth } from '@/lib/auth-context'
import { appointmentsApi, lawyersApi, ApiAppointment, ApiLawyer, ApiError } from '@/lib/api'

function clientNameOf(appt: ApiAppointment) {
  return typeof appt.client_id === 'object' ? appt.client_id.name : 'Client'
}

function initials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
}

const todayStr = () => new Date().toDateString()

function LawyerDashboardContent() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState<ApiAppointment[]>([])
  const [profile, setProfile] = useState<ApiLawyer | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const loadData = () => {
    setIsLoading(true)
    setError('')
    Promise.all([
      appointmentsApi.getMine({ sortBy: 'upcoming', history: 'true' }),
      lawyersApi.getMyProfile().catch(() => ({ lawyer: null as ApiLawyer | null })),
    ])
      .then(([apptRes, profileRes]) => {
        setAppointments(apptRes.appointments)
        setProfile(profileRes.lawyer)
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Failed to load your dashboard.'))
      .finally(() => setIsLoading(false))
  }

  useEffect(loadData, [])

  const handleStatusUpdate = async (id: string, status: 'Accepted' | 'Rejected' | 'Completed') => {
    setUpdatingId(id)
    try {
      await appointmentsApi.updateStatus(id, status)
      loadData()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update appointment.')
    } finally {
      setUpdatingId(null)
    }
  }

  const todayAppointments = appointments.filter(
    (a) => new Date(a.appointment_date).toDateString() === todayStr() && ['Pending', 'Accepted'].includes(a.status)
  )
  const pendingAppointments = appointments.filter((a) => a.status === 'Pending')
  const upcomingAppointments = appointments.filter(
    (a) => a.status === 'Accepted' && new Date(a.appointment_date).toDateString() !== todayStr()
  )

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
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Welcome, {user?.name}</h1>
            <p className="text-muted">Manage your appointments and client matters</p>
          </div>
          <Link href="/dashboard/lawyer/profile" >
            <Button variant="outline" size="sm" className='text-accent cursor-pointer'>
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

        {profile?.bar_license_id?.startsWith('PENDING-') && (
          <div className="flex items-center gap-2 p-4 mb-8 rounded-lg bg-warning/10 border border-warning/30 text-warning text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              Your profile is pending verification. Set your fee, specialization and bar license number from your
              profile to appear in the public directory.
            </span>
          </div>
        )}

        {/* Stats */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
        >
          {[
            { label: 'Today', value: todayAppointments.length, icon: '📅' },
            { label: 'Pending Requests', value: pendingAppointments.length, icon: '⏳' },
            { label: 'Upcoming', value: upcomingAppointments.length, icon: '📋' },
            { label: 'Avg Rating', value: profile?.average_rating?.toFixed(1) ?? '—', icon: '⭐' },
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
            {/* Pending Requests */}
            <motion.div variants={itemVariants} initial="hidden" animate="visible" className="card-base">
              <div className="mb-6 border-b border-border pb-4">
                <h2 className="text-xl font-semibold text-foreground">Pending Requests</h2>
                <p className="text-sm text-muted mt-1">Accept or decline new appointment requests</p>
              </div>

              {isLoading ? (
                <p className="text-muted text-sm">Loading…</p>
              ) : pendingAppointments.length === 0 ? (
                <p className="text-muted text-sm">No pending requests right now.</p>
              ) : (
                <div className="space-y-4">
                  {pendingAppointments.map((apt) => (
                    <motion.div key={apt._id} className="card-interactive p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-accent flex items-center justify-center text-white font-semibold text-sm">
                            {initials(clientNameOf(apt))}
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground">{clientNameOf(apt)}</h3>
                            <p className="text-sm text-muted">{apt.reason}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-foreground">{apt.appointment_time}</p>
                          <p className="text-xs text-muted">
                            {new Date(apt.appointment_date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="primary"
                          className="flex-1"
                          disabled={updatingId === apt._id}
                          onClick={() => handleStatusUpdate(apt._id, 'Accepted')}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" /> Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          disabled={updatingId === apt._id}
                          onClick={() => handleStatusUpdate(apt._id, 'Rejected')}
                        >
                          <XCircle className="w-4 h-4 mr-1" /> Decline
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Upcoming / Accepted */}
            <motion.div variants={itemVariants} initial="hidden" animate="visible" className="card-base">
              <div className="mb-6 border-b border-border pb-4">
                <h2 className="text-xl font-semibold text-foreground">Upcoming Appointments</h2>
                <p className="text-sm text-muted mt-1">Confirmed consultations</p>
              </div>

              {isLoading ? (
                <p className="text-muted text-sm">Loading…</p>
              ) : [...todayAppointments.filter((a) => a.status === 'Accepted'), ...upcomingAppointments].length ===
                0 ? (
                <p className="text-muted text-sm">Nothing scheduled yet.</p>
              ) : (
                <div className="space-y-3">
                  {[...todayAppointments.filter((a) => a.status === 'Accepted'), ...upcomingAppointments].map(
                    (meeting) => (
                      <motion.div
                        key={meeting._id}
                        className="flex items-start justify-between gap-4 pb-4 border-b border-border last:border-0 last:pb-0"
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center shrink-0">
                            <Calendar className="w-5 h-5 text-accent" />
                          </div>
                          <div>
                            <p className="font-semibold text-foreground text-sm">{clientNameOf(meeting)}</p>
                            <p className="text-xs text-muted mt-1">
                              {meeting.consultation_type} • {new Date(meeting.appointment_date).toLocaleDateString()}{' '}
                              at {meeting.appointment_time}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={updatingId === meeting._id}
                          onClick={() => handleStatusUpdate(meeting._id, 'Completed')}
                        >
                          Mark Completed
                        </Button>
                      </motion.div>
                    )
                  )}
                </div>
              )}
            </motion.div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Profile Snapshot */}
            <motion.div variants={itemVariants} initial="hidden" animate="visible" className="card-base">
              <div className="mb-6 border-b border-border pb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">Your Profile</h2>
                <Link href="/dashboard/lawyer/profile" className="text-xs font-medium text-accent hover:underline">
                  Edit
                </Link>
              </div>
              {profile ? (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Specialization</span>
                    <span className="text-foreground font-medium">
                      {profile.specialization?.join(', ') || '—'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Fee / hour</span>
                    <span className="text-foreground font-medium">${profile.fee_per_hour}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted">Experience</span>
                    <span className="text-foreground font-medium">{profile.experience_years} yrs</span>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted">Loading profile…</p>
              )}
            </motion.div>

            {/* Rating */}
            <motion.div variants={itemVariants} initial="hidden" animate="visible" className="card-interactive text-center py-6">
              <div className="flex justify-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.round(profile?.average_rating ?? 0) ? 'fill-warning text-warning' : 'text-muted'
                    }`}
                  />
                ))}
              </div>
              <p className="text-2xl font-bold text-foreground">{profile?.average_rating?.toFixed(1) ?? '0.0'} Rating</p>
              <p className="text-xs text-muted mt-1">Based on {profile?.total_reviews ?? 0} reviews</p>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LawyerDashboard() {
  return (
    <ProtectedRoute role="lawyer">
      <LawyerDashboardContent />
    </ProtectedRoute>
  )
}
