'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, MapPin, Star, DollarSign, ArrowRight, Grid3x3, List, AlertCircle } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { LinkButton } from '@/components/link-button'
import { Badge } from '@/components/ui/badge'
import { Navbar } from '@/components/navbar'
import { lawyersApi, ApiLawyer, ApiError } from '@/lib/api'

const SPECIALTIES = [
  'All',
  'Corporate Law',
  'Real Estate',
  'Family Law',
  'Intellectual Property',
  'Criminal Law',
  'Immigration Law',
]

function initials(name?: string) {
  if (!name) return '??'
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function lawyerName(lawyer: ApiLawyer) {
  const user = lawyer.user_id
  return typeof user === 'object' ? user.name : 'Unnamed Lawyer'
}

function LawyerAvatar({ lawyer, name, sizeClass }: { lawyer: ApiLawyer; name: string; sizeClass: string }) {
  const [imgFailed, setImgFailed] = useState(false)
  if (lawyer.profile_image && !imgFailed) {
    return (
      <img
        src={lawyer.profile_image}
        alt={name}
        className={`${sizeClass} rounded-full object-cover shrink-0 bg-accent/50`}
        onError={() => setImgFailed(true)}
      />
    )
  }
  return (
    <div className={`${sizeClass} rounded-full bg-accent/50 flex items-center justify-center text-white font-semibold shrink-0`}>
      {initials(name)}
    </div>
  )
}

export default function LawyersPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSpecialty, setSelectedSpecialty] = useState('')
  const [lawyers, setLawyers] = useState<ApiLawyer[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError('')

    const timeout = setTimeout(() => {
      lawyersApi
        .list({
          q: searchQuery || undefined,
          specialty: selectedSpecialty && selectedSpecialty !== 'All' ? selectedSpecialty : undefined,
          sort: 'rating',
          limit: 24,
        })
        .then(({ lawyers: results }) => {
          if (!cancelled) setLawyers(results)
        })
        .catch((err) => {
          if (!cancelled) setError(err instanceof ApiError ? err.message : 'Failed to load lawyers.')
        })
        .finally(() => {
          if (!cancelled) setIsLoading(false)
        })
    }, 300) // small debounce so typing doesn't fire a request per keystroke

    return () => {
      cancelled = true
      clearTimeout(timeout)
    }
  }, [searchQuery, selectedSpecialty])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  }

  const LawyerCard = ({ lawyer }: { lawyer: ApiLawyer }) => (
    <motion.div variants={itemVariants} className="card-interactive h-full">
      <div className="flex items-start justify-between mb-4">
        <LawyerAvatar lawyer={lawyer} name={lawyerName(lawyer)} sizeClass="w-12 h-12 text-sm" />
        <Badge variant="success" size="sm">Available</Badge>
      </div>

      <h3 className="text-lg font-semibold text-foreground mb-1">{lawyerName(lawyer)}</h3>
      <p className="text-sm text-muted mb-3">{lawyer.specialization?.[0] || 'General Practice'}</p>

      {lawyer.city && (
        <div className="flex items-center gap-2 text-sm mb-3">
          <MapPin className="w-4 h-4 text-muted" />
          <span className="text-muted">{lawyer.city}</span>
        </div>
      )}

      <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 fill-warning text-warning" />
          <span className="font-semibold text-foreground">{lawyer.average_rating?.toFixed(1) ?? '0.0'}</span>
        </div>
        <span className="text-xs text-muted">({lawyer.total_reviews ?? 0} reviews)</span>
      </div>

      <p className="text-sm text-muted mb-4 line-clamp-2">{lawyer.bio || 'No bio provided yet.'}</p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <DollarSign className="w-4 h-4 text-accent" />
          <span className="font-semibold text-foreground">{lawyer.fee_per_hour}/hr</span>
        </div>
        <LinkButton variant="primary" size="sm" href={`/lawyers/${lawyer._id}`}>
          Book <ArrowRight className="w-3 h-3 ml-1" />
        </LinkButton>
      </div>
    </motion.div>
  )

  return (
    <div className="min-h-screen bg-background pt-20 px-4 pb-12">
      <Navbar showAuth logo="LegalEase" links={[{ label: 'Browse Lawyers', href: '/lawyers' }]} />
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl font-bold text-foreground mb-2">Find Your Lawyer</h1>
          <p className="text-lg text-muted">Browse our network of verified legal professionals</p>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 20 }}
          className="card-base mb-8"
        >
          <Input
            placeholder="Search by name or specialty..."
            icon={<Search className="w-4 h-4" />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="mb-6 flex"
          />

          <div className="flex flex-wrap gap-2 mb-6 pb-6 border-b border-border">
            {SPECIALTIES.map((specialty) => (
              <button
                key={specialty}
                onClick={() => setSelectedSpecialty(specialty)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-smooth ${selectedSpecialty === specialty
                    ? 'bg-accent text-white'
                    : 'bg-surface border border-border text-foreground hover:border-border-hover'
                  }`}
              >
                {specialty}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">
              {isLoading ? 'Loading…' : `Showing ${lawyers.length} results`}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-surface' : 'hover:bg-surface/50'}`}
                aria-label="Grid view"
              >
                <Grid3x3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-surface' : 'hover:bg-surface/50'}`}
                aria-label="List view"
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>

        {error && (
          <div className="flex items-center gap-2 p-4 mb-8 rounded-lg bg-error/10 border border-error/30 text-error text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Lawyers Grid/List */}
        {!error && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className={viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'}
          >
            {lawyers.length > 0 ? (
              lawyers.map((lawyer) =>
                viewMode === 'grid' ? (
                  <LawyerCard key={lawyer._id} lawyer={lawyer} />
                ) : (
                  <motion.div key={lawyer._id} variants={itemVariants} className="card-interactive p-6 flex items-start justify-between">
                    <div className="flex gap-4 flex-1">
                      <LawyerAvatar lawyer={lawyer} name={lawyerName(lawyer)} sizeClass="w-16 h-16" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="text-lg font-semibold text-foreground">{lawyerName(lawyer)}</h3>
                          <Badge variant="success" size="sm">Available</Badge>
                        </div>
                        <p className="text-muted mb-2">{lawyer.specialization?.[0] || 'General Practice'}</p>
                        <div className="flex items-center gap-4 mb-2 text-sm">
                          {lawyer.city && (
                            <span className="flex items-center gap-1 text-muted">
                              <MapPin className="w-4 h-4" /> {lawyer.city}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-warning text-warning" />
                            <span className="font-semibold">{lawyer.average_rating?.toFixed(1) ?? '0.0'}</span>
                            <span className="text-muted">({lawyer.total_reviews ?? 0})</span>
                          </span>
                        </div>
                        <p className="text-sm text-muted line-clamp-1">{lawyer.bio || 'No bio provided yet.'}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-3 shrink-0 ml-4">
                      <p className="font-semibold text-foreground">${lawyer.fee_per_hour}/hr</p>
                      <LinkButton variant="primary" size="sm" href={`/lawyers/${lawyer._id}`}>
                        Book
                      </LinkButton>
                    </div>
                  </motion.div>
                )
              )
            ) : !isLoading ? (
              <motion.div variants={itemVariants} className="col-span-full text-center py-12">
                <p className="text-lg text-muted">No lawyers found matching your criteria.</p>
              </motion.div>
            ) : null}
          </motion.div>
        )}
      </div>
    </div>
  )
}
