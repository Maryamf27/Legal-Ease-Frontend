import React from 'react'
import Link from 'next/link'
import { cn } from '@/lib/cn'

interface LinkButtonProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  children: React.ReactNode
}

export const LinkButton = React.forwardRef<HTMLAnchorElement, LinkButtonProps>(
  ({
    variant = 'primary',
    size = 'md',
    className,
    children,
    ...props
  }, ref) => {
    const baseStyles = 'font-semibold transition-smooth rounded-lg inline-flex items-center justify-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-accent'

    const variantStyles = {
      primary: 'gradient-accent text-accent-foreground hover:shadow-lg hover:shadow-accent/20 active:scale-95',
      secondary: 'bg-surface border border-border text-foreground hover:bg-surface/80 hover:border-border-hover',
      outline: 'border border-border text-foreground hover:bg-surface/40 hover:border-border-hover',
      ghost: 'text-foreground hover:bg-surface/50 hover:text-purple-600 active:scale-95',
      danger: 'bg-error text-white hover:bg-error/90 active:scale-95',
    }

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg',
      xl: 'px-8 py-4 text-lg',
    }

    return (
      <Link
        ref={ref}
        className={cn(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...(props as any)}
      >
        {children}
      </Link>
    )
  }
)

LinkButton.displayName = 'LinkButton'
