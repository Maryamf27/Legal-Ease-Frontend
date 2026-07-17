import React from 'react'
import { cn } from '@/lib/cn'

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'error' | 'info'
  size?: 'sm' | 'md'
}

export const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ variant = 'default', size = 'sm', className, ...props }, ref) => {
    const variantStyles = {
      default: 'bg-accent/10 text-accent border border-accent/30',
      secondary: 'bg-surface border border-border text-foreground',
      success: 'bg-success/10 text-success border border-success/30',
      warning: 'bg-warning/10 text-warning border border-warning/30',
      error: 'bg-error/10 text-error border border-error/30',
      info: 'bg-info/10 text-info border border-info/30',
    }

    const sizeStyles = {
      sm: 'px-2 py-1 text-xs font-medium rounded-md',
      md: 'px-3 py-1.5 text-sm font-medium rounded-lg',
    }

    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex items-center font-semibold',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      />
    )
  }
)

Badge.displayName = 'Badge'
