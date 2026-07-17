'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { LinkButton } from '@/components/link-button'
import { useAuth } from '@/lib/auth-context'
import { ApiError } from '@/lib/api'

export default function RegisterPage() {
  const router = useRouter()
  const { register, dashboardPathFor } = useAuth()
  const [role, setRole] = useState<'client' | 'lawyer'>('client')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.fullName) newErrors.fullName = 'Full name is required'
    if (!formData.email) newErrors.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email'
    if (!formData.password) newErrors.password = 'Password is required'
    else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters'
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (!validateForm()) return
    setIsLoading(true)
    try {
      const user = await register({
        name: formData.fullName,
        email: formData.email,
        password: formData.password,
        role,
      })
      router.push(dashboardPathFor(user.role))
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  }

  const passwordStrength = () => {
    const pwd = formData.password
    if (!pwd) return { score: 0, text: '', color: '' }
    if (pwd.length < 8) return { score: 1, text: 'Weak', color: 'text-error' }
    if (pwd.length < 12 || !/[A-Z]/.test(pwd) || !/[0-9]/.test(pwd)) return { score: 2, text: 'Fair', color: 'text-warning' }
    return { score: 3, text: 'Strong', color: 'text-success' }
  }

  const strength = passwordStrength()

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-20">
      {/* Background Gradient */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl opacity-20" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl opacity-20" />
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md relative z-10"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 group mb-4">
            <div className="w-3 h-10 rounded-lg bg-gradient-accent flex items-center justify-center">
              <span className="text-white font-bold">⚖</span>
            </div>
            <span className="font-semibold text-lg text-foreground">LegalEase</span>
          </Link>
          <h1 className="text-3xl font-bold text-foreground mb-2">Create Account</h1>
          <p className="text-muted">Join thousands of legal professionals</p>
        </motion.div>

        {/* Role Selection */}
        <motion.div variants={itemVariants} className="flex gap-3 mb-8">
          {(['client', 'lawyer'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`flex-1 py-3 rounded-lg font-medium transition-smooth border ${role === r
                ? 'bg-accent text-white border-accent'
                : 'bg-surface border-border text-foreground hover:border-border-hover'
                }`}
            >
              {r === 'client' ? 'As Client' : 'As Lawyer'}
            </button>
          ))}
        </motion.div>

        {/* Form */}
        <motion.form
          variants={containerVariants}
          onSubmit={handleSubmit}
          className="card-base space-y-6"
        >
          {formError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2 p-3 rounded-lg bg-error/10 border border-error/30 text-error text-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </motion.div>
          )}

          <motion.div variants={itemVariants}>
            <Input
              label="Full Name"
              type="text"
              placeholder="John Doe"
              icon={<User className="w-4 h-4" />}
              value={formData.fullName}
              onChange={(e) => {
                setFormData({ ...formData, fullName: e.target.value })
                if (errors.fullName) setErrors({ ...errors, fullName: '' })
              }}
              error={errors.fullName}
              disabled={isLoading}
            />
          </motion.div>

          <motion.div variants={itemVariants}>
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              icon={<Mail className="w-4 h-4" />}
              value={formData.email}
              onChange={(e) => {
                setFormData({ ...formData, email: e.target.value })
                if (errors.email) setErrors({ ...errors, email: '' })
              }}
              error={errors.email}
              disabled={isLoading}
            />
          </motion.div>

          <motion.div variants={itemVariants}>
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => {
                setFormData({ ...formData, password: e.target.value })
                if (errors.password) setErrors({ ...errors, password: '' })
              }}
              error={errors.password}
              disabled={isLoading}
              icon={<Lock className="w-4 h-4" />}
            />
            {formData.password && (
              <div className="flex items-center justify-between mt-2">
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className={`h-1 w-6 rounded-full ${i < strength.score ? 'bg-accent' : 'bg-surface'
                        }`}
                    />
                  ))}
                </div>
                <span className={`text-xs font-medium ${strength.color}`}>{strength.text}</span>
              </div>
            )}
          </motion.div>

          <motion.div variants={itemVariants}>
            <div className="relative">
              <Input
                label="Confirm Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={(e) => {
                  setFormData({ ...formData, confirmPassword: e.target.value })
                  if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' })
                }}
                error={errors.confirmPassword}
                disabled={isLoading}
                icon={<Lock className="w-4 h-4" />}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-10 text-muted hover:text-foreground transition-smooth"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded bg-surface border border-border checked:bg-accent mt-0.5"
                disabled={isLoading}
                defaultChecked
              />
              <span className="text-sm text-muted">
                I agree to the{' '}
                <Link href="#" className="text-accent hover:text-accent-light">
                  Terms of Service
                </Link>
                {' '}and{' '}
                <Link href="#" className="text-accent hover:text-accent-light">
                  Privacy Policy
                </Link>
              </span>
            </label>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={isLoading}
            >
              Create Account <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </motion.div>
        </motion.form>

        {/* Sign In Link */}
        <motion.p variants={itemVariants} className="text-center text-muted mt-5">
          Already have an account?{' '}
          <LinkButton variant="ghost" href="/login" className="text-accent hover:text-accent-light px-0">
            Sign in
          </LinkButton>
        </motion.p>
      </motion.div>
    </div>
  )
}
