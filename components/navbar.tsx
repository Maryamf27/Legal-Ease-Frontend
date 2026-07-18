'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Menu, X, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LinkButton } from '@/components/link-button'
import { cn } from '@/lib/cn'
import { useAuth } from '@/lib/auth-context'

interface NavLink {
  label: string
  href: string
}

interface NavbarProps {
  links?: NavLink[]
  logo?: string
  showAuth?: boolean
}

export const Navbar: React.FC<NavbarProps> = ({
  links = [],
  logo = 'LegalEase',
  showAuth = false,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const { user, logout, dashboardPathFor } = useAuth()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    setIsOpen(false)
    router.push('/login')
  }

  return (
    <nav className="fixed top-0 left-0 w-full max-w-full z-50 bg-background/50 backdrop-blur-xl border-b border-border overflow-x-hidden">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-2">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group min-w-0 shrink">
          <div className="w-8 h-8 rounded-lg bg-gradient-accent flex items-center justify-center shrink-0">
            <span className="text-white font-bold">⚖</span>
          </div>
          <span className="font-semibold text-lg text-foreground group-hover:text-accent transition-smooth truncate">
            {logo}
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8 shrink-0">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-muted hover:text-[#7c3aed] transition-smooth relative group whitespace-nowrap"
            >
              {link.label}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-accent group-hover:w-full transition-all duration-300" />
            </Link>
          ))}
        </div>

        {/* Auth Buttons */}
        {showAuth && (
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {user ? (
              <>
                <span className="text-sm text-muted whitespace-nowrap">
                  Hi, <span className="text-foreground font-medium">{user.name.split(' ')[0]}</span>
                </span>
                <LinkButton variant="ghost" href={dashboardPathFor(user.role)}>
                  Dashboard
                </LinkButton>
                <Button variant="outline" size="md" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" /> Logout
                </Button>
              </>
            ) : (
              <>
                <LinkButton variant="ghost" href="/login">
                  Login
                </LinkButton>
                <LinkButton variant="primary" href="/register">
                  Get Started
                </LinkButton>
              </>
            )}
          </div>
        )}

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2 hover:bg-surface rounded-lg transition-smooth shrink-0"
          aria-label="Toggle menu"
        >
          {isOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="md:hidden w-full max-w-full border-t border-border bg-surface/50 backdrop-blur-xl overflow-x-hidden"
        >
          <div className="container mx-auto px-4 py-4 flex flex-col gap-3 w-full max-w-full box-border">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-sm text-muted hover:text-[#7c3aed] transition-smooth py-2 w-full"
              >
                {link.label}
              </Link>
            ))}
            {showAuth && (
              <div className="flex flex-col gap-2 pt-2 border-t border-border w-full">
                {user ? (
                  <>
                    <LinkButton variant="ghost" className="w-full" href={dashboardPathFor(user.role)}>
                      Dashboard
                    </LinkButton>
                    <Button variant="outline" className="w-full cursor-pointer" onClick={handleLogout}>
                      <LogOut className="w-4 h-4 mr-2" /> Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <LinkButton variant="ghost" className="w-full" href="/login">
                      Login
                    </LinkButton>
                    <LinkButton variant="primary" className="w-full" href="/register">
                      Get Started
                    </LinkButton>
                  </>
                )}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </nav>
  )
}
