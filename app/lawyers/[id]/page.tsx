'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Star, MapPin, DollarSign, Calendar, ArrowLeft, CheckCircle, AlertCircle, Video, Users } from 'lucide-react'
import { LinkButton } from '@/components/link-button'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'
import { Navbar } from '@/components/navbar'
import { useAuth } from '@/lib/auth-context'
import { lawyersApi, appointmentsApi, ApiLawyer, ApiError } from '@/lib/api'

const TIME_SLOTS = ['09:00', '10:30', '13:00', '14:30', '16:00']

function initials(name?: string) {
  if (!name) return '??'
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
}

export default function LawyerDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { user } = useAuth()

  const [lawyer, setLawyer] = useState<ApiLawyer | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [consultationType, setConsultationType] = useState<'Video' | 'Physical'>('Video')
  const [reason, setReason] = useState('')
  const [isBooking, setIsBooking] = useState(false)
  const [bookingError, setBookingError] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState(false)
  const [imgFailed, setImgFailed] = useState(false)

  useEffect(() => {
    if (!params?.id) return
    setIsLoading(true)
    lawyersApi
      .getById(params.id)
      .then(({ lawyer }) => setLawyer(lawyer))
      .catch((err) => setLoadError(err instanceof ApiError ? err.message : 'Failed to load lawyer.'))
      .finally(() => setIsLoading(false))
  }, [params?.id])

  const openBookingModal = () => {
    if (!user) {
      router.push('/login')
      return
    }
    setBookingError('')
    setBookingSuccess(false)
    setIsModalOpen(true)
  }

  const handleConfirmBooking = async () => {
    if (!lawyer || !selectedDate || !selectedTime || !reason.trim()) return
    const lawyerUserId = typeof lawyer.user_id === 'object' ? lawyer.user_id._id : lawyer.user_id

    setIsBooking(true)
    setBookingError('')
    try {
      await appointmentsApi.create({
        lawyerId: lawyerUserId,
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
        consultationType,
        reason: reason.trim(),
      })
      setBookingSuccess(true)
    } catch (err) {
      setBookingError(err instanceof ApiError ? err.message : 'Failed to book appointment.')
    } finally {
      setIsBooking(false)
    }
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedDate('')
    setSelectedTime('')
    setReason('')
    setBookingError('')
    setBookingSuccess(false)
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (loadError || !lawyer) {
    return (
      <div className="min-h-screen bg-background pt-20 px-4 flex items-center justify-center">
        <div className="card-base max-w-md text-center">
          <AlertCircle className="w-10 h-10 text-error mx-auto mb-4" />
          <p className="text-foreground font-semibold mb-2">Couldn&apos;t load this lawyer</p>
          <p className="text-muted text-sm mb-6">{loadError || 'Lawyer not found.'}</p>
          <LinkButton variant="primary" href="/lawyers">Back to Directory</LinkButton>
        </div>
      </div>
    )
  }

  const name = typeof lawyer.user_id === 'object' ? lawyer.user_id.name : 'Unnamed Lawyer'
  const minTomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]

  return (
    <div className="min-h-screen bg-background pt-20 px-4 pb-12">
      <Navbar showAuth logo="LegalEase" links={[{ label: 'Browse Lawyers', href: '/lawyers' }]} />
      <div className="container mx-auto max-w-4xl">
        {/* Back Button */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
          <LinkButton variant="ghost" href="/lawyers" className="inline-flex items-center">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Directory
          </LinkButton>
        </motion.div>

        {/* Header */}
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="card-base mb-8">
          <div className="flex flex-col md:flex-row gap-6 mb-6">
            {lawyer.profile_image && !imgFailed ? (
              <img
                src={lawyer.profile_image}
                alt={name}
                className="w-24 h-24 rounded-full object-cover shrink-0 bg-accent/50"
                onError={() => setImgFailed(true)}
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-accent/50 flex items-center justify-center text-white font-bold text-3xl shrink-0">
                {initials(name)}
              </div>
            )}
            <div className="flex-1">
              <motion.h1 variants={itemVariants} className="text-4xl font-bold text-foreground mb-2">
                {name}
              </motion.h1>
              <motion.p variants={itemVariants} className="text-lg text-accent mb-4">
                {lawyer.specialization?.join(', ') || 'General Practice'}
              </motion.p>
              <motion.div variants={itemVariants} className="flex flex-wrap gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 fill-warning text-warning" />
                  <span className="font-semibold text-foreground">{lawyer.average_rating?.toFixed(1) ?? '0.0'}</span>
                  <span className="text-muted">({lawyer.total_reviews ?? 0} reviews)</span>
                </div>
                {lawyer.city && (
                  <div className="flex items-center gap-2 text-muted">
                    <MapPin className="w-4 h-4" /> {lawyer.city}
                  </div>
                )}
                <div className="flex items-center gap-2 text-muted">
                  <DollarSign className="w-4 h-4" /> ${lawyer.fee_per_hour}/hour
                </div>
              </motion.div>
              <motion.div variants={itemVariants} className="flex gap-3 flex-wrap">
                {(lawyer.consultation_types || []).map((t) => (
                  <Badge key={t} variant="default" className="bg-info/10 text-info border-info/30">
                    {t === 'Video' ? <Video className="w-3 h-3 mr-1" /> : <Users className="w-3 h-3 mr-1" />} {t}
                  </Badge>
                ))}
              </motion.div>
            </div>
          </div>

          <motion.div variants={itemVariants} className="flex gap-3">
            <Button onClick={openBookingModal} variant="primary" size="lg" className="flex-1">
              <Calendar className="w-4 h-4 mr-2" /> Book Appointment
            </Button>
          </motion.div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            <motion.div variants={itemVariants} initial="hidden" animate="visible" className="card-base">
              <h2 className="text-2xl font-bold text-foreground mb-4 border-b border-border pb-4">About</h2>
              <p className="text-foreground text-base leading-relaxed mb-6">
                {lawyer.bio || 'This lawyer has not added a bio yet.'}
              </p>

              <div className="grid grid-cols-2 gap-6 pt-6 border-t border-border">
                <div>
                  <p className="text-sm text-muted mb-2">Experience</p>
                  <p className="text-foreground font-semibold">{lawyer.experience_years ?? 0} years</p>
                </div>
                <div>
                  <p className="text-sm text-muted mb-2">Bar License</p>
                  <p className="text-foreground font-semibold">
                    {lawyer.bar_license_id?.startsWith('PENDING-') ? 'Verification pending' : lawyer.bar_license_id}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Expertise */}
            <motion.div variants={itemVariants} initial="hidden" animate="visible" className="card-base">
              <h2 className="text-2xl font-bold text-foreground mb-4 border-b border-border pb-4">Expertise</h2>
              {lawyer.specialization && lawyer.specialization.length > 0 ? (
                <div className="space-y-3">
                  {lawyer.specialization.map((spec, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-success shrink-0 mt-0.5" />
                      <p className="text-foreground">{spec}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted text-sm">No specializations listed yet.</p>
              )}
              {lawyer.languages && lawyer.languages.length > 0 && (
                <div className="mt-6 pt-6 border-t border-border">
                  <p className="text-sm text-muted mb-3">Languages</p>
                  <div className="flex flex-wrap gap-2">
                    {lawyer.languages.map((lang) => (
                      <Badge key={lang} variant="secondary" size="sm">{lang}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          {/* Sidebar */}
          <motion.div variants={itemVariants} initial="hidden" animate="visible" className="lg:col-span-1">
            <div className="card-base sticky top-24">
              <h3 className="font-bold text-foreground mb-4 border-b border-border pb-4">Booking Summary</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted mb-1">Lawyer</p>
                  <p className="font-semibold text-foreground">{name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted mb-1">Specialty</p>
                  <p className="font-semibold text-foreground">{lawyer.specialization?.[0] || 'General Practice'}</p>
                </div>
                <div className="pt-4 border-t border-border">
                  <p className="text-sm text-muted mb-1">Hourly Rate</p>
                  <p className="text-2xl font-bold text-accent">${lawyer.fee_per_hour}</p>
                </div>
                <Button onClick={openBookingModal} variant="primary" className="w-full" size="lg">
                  Book Now
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Booking Modal */}
      <Modal isOpen={isModalOpen} onClose={closeModal} title="Book Appointment" size="lg">
        {bookingSuccess ? (
          <div className="pt-6 text-center py-8">
            <CheckCircle className="w-12 h-12 text-success mx-auto mb-4" />
            <p className="text-lg font-semibold text-foreground mb-2">Appointment requested!</p>
            <p className="text-muted text-sm mb-6">
              {name} will confirm your appointment shortly. You can track its status from your dashboard.
            </p>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={closeModal}>
                Close
              </Button>
              <Button variant="primary" className="flex-1" onClick={() => router.push('/dashboard/client')}>
                Go to Dashboard
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6 pt-6">
            {bookingError && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-error/10 border border-error/30 text-error text-sm">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{bookingError}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">Select Date</label>
              <input
                type="date"
                min={minTomorrow}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-surface border border-border rounded-lg text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">Select Time</label>
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map((time) => (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setSelectedTime(time)}
                    className={`p-3 rounded-lg border transition-smooth ${selectedTime === time
                        ? 'bg-accent text-white border-accent'
                        : 'border-border bg-surface hover:border-border-hover'
                      }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">Consultation Type</label>
              <div className="grid grid-cols-2 gap-2">
                {(['Video', 'Physical'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setConsultationType(t)}
                    className={`p-3 rounded-lg border transition-smooth flex items-center justify-center gap-2 ${consultationType === t
                        ? 'bg-accent text-white border-accent'
                        : 'border-border bg-surface hover:border-border-hover'
                      }`}
                  >
                    {t === 'Video' ? <Video className="w-4 h-4" /> : <Users className="w-4 h-4" />} {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">
                What do you need help with?
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                placeholder="Briefly describe your legal matter (min. 3 characters)"
                className="w-full px-4 py-2.5 bg-surface border border-border rounded-lg text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent resize-none"
              />
            </div>

            <div className="pt-4 border-t border-border">
              <div className="flex items-center justify-between mb-4">
                <span className="text-foreground">Consultation Duration</span>
                <span className="font-semibold text-foreground">30 minutes</span>
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-foreground">Rate</span>
                <span className="font-semibold text-foreground">${lawyer.fee_per_hour}/hour</span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="font-semibold text-foreground">Estimated Total</span>
                <span className="text-xl font-bold text-accent">${(lawyer.fee_per_hour / 2).toFixed(0)}</span>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={closeModal} className="flex-1">
                Cancel
              </Button>
              <Button
                variant="primary"
                className="flex-1"
                isLoading={isBooking}
                disabled={!selectedDate || !selectedTime || reason.trim().length < 3}
                onClick={handleConfirmBooking}
              >
                Confirm Booking
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
