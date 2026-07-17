'use client'

import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizeMap = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  className,
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          />

          {/* Positioning wrapper: flex-centers the modal and adds viewport padding
              so the modal never touches the screen edges on any device */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn('w-full', sizeMap[size])}
            >
              {/* Inner card: capped to viewport height, scrolls internally
                  if content (like a long form) is taller than the screen */}
              <div
                className={cn(
                  'card-base w-full max-h-[90vh] overflow-y-auto flex flex-col',
                  className
                )}
              >
                {title && (
                  <div className="flex items-center justify-between pb-6 border-b border-border sticky top-0 bg-inherit z-10">
                    <h2 className="text-xl font-semibold text-foreground">{title}</h2>
                    <button
                      onClick={onClose}
                      className="p-1 hover:bg-surface rounded-lg transition-smooth"
                      aria-label="Close modal"
                    >
                      <X className="w-5 h-5 text-muted" />
                    </button>
                  </div>
                )}
                {children}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}

Modal.displayName = 'Modal'