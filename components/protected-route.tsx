'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import type { ApiUser } from '@/lib/api'

/**
 * Wrap a dashboard page in this to require authentication (and optionally a
 * specific role). Redirects to /login if not authenticated, or to the
 * person's own dashboard if they're logged in with the wrong role.
 */
export function ProtectedRoute({
  role,
  children,
}: {
  role?: ApiUser['role']
  children: React.ReactNode
}) {
  const { user, isLoading, dashboardPathFor } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return
    if (!user) {
      router.replace('/login')
      return
    }
    if (role && user.role !== role) {
      router.replace(dashboardPathFor(user.role))
    }
  }, [isLoading, user, role, router, dashboardPathFor])

  if (isLoading || !user || (role && user.role !== role)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return <>{children}</>
}
