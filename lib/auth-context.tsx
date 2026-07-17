'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import {
  ApiUser,
  authApi,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
  clearToken,
} from '@/lib/api'

interface AuthContextValue {
  user: ApiUser | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<ApiUser>
  register: (data: {
    name: string
    email: string
    password: string
    role: 'client' | 'lawyer'
    phone?: string
  }) => Promise<ApiUser>
  logout: () => void
  dashboardPathFor: (role?: ApiUser['role']) => string
  updateProfile: (data: { name?: string; phone?: string; email?: string; password?: string }) => Promise<ApiUser>
  uploadProfileImage: (base64Image: string) => Promise<ApiUser>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function dashboardPathForRole(role?: ApiUser['role']) {
  switch (role) {
    case 'admin':
      return '/dashboard/admin'
    case 'lawyer':
      return '/dashboard/lawyer'
    case 'client':
    default:
      return '/dashboard/client'
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // On mount, hydrate from localStorage, then verify the token is still valid.
  useEffect(() => {
    const stored = getStoredUser<ApiUser>()
    const token = getToken()

    if (stored && token) {
      setUser(stored)
    }

    if (token) {
      authApi
        .me()
        .then(({ user: freshUser }) => {
          setUser(freshUser)
          setStoredUser(freshUser)
        })
        .catch(() => {
          // Token invalid/expired
          clearToken()
          setUser(null)
        })
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const { jwt_token, user: loggedInUser } = await authApi.login({ email, password })
    setToken(jwt_token)
    setStoredUser(loggedInUser)
    setUser(loggedInUser)
    return loggedInUser
  }, [])

  const register = useCallback(
    async (data: { name: string; email: string; password: string; role: 'client' | 'lawyer'; phone?: string }) => {
      await authApi.register(data)
      // Registration doesn't return a token, so log the new user in right after.
      return login(data.email, data.password)
    },
    [login]
  )

  const logout = useCallback(() => {
    authApi.logout().catch(() => {
      /* stateless JWT — ignore network errors on logout */
    })
    clearToken()
    setUser(null)
  }, [])

  const updateProfile = useCallback(
    async (data: { name?: string; phone?: string; email?: string; password?: string }) => {
      const { user: updatedUser } = await authApi.updateMe(data)
      setUser(updatedUser)
      setStoredUser(updatedUser)
      return updatedUser
    },
    []
  )

 const uploadProfileImage = useCallback(async (base64Image: string) => {
  const { user: updatedUser } = await authApi.uploadProfileImage(base64Image)
  setUser(updatedUser)
  setStoredUser(updatedUser)
  return updatedUser
}, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        logout,
        dashboardPathFor: dashboardPathForRole,
        updateProfile,
        uploadProfileImage,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}