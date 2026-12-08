import type { ReactNode } from 'react'

type BadgeVariant = 'neutral' | 'success' | 'danger'

interface BadgeProps {
  variant?: BadgeVariant
  className?: string
  children: ReactNode
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-[#f7f9f8] text-[#1b263b] border border-[#d5dde0]',
  success: 'bg-[#dce7d8] text-[#3a5a40] border border-[#3a5a40]/20',
  danger: 'bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/20',
}

export function Badge({
  variant = 'neutral',
  className = '',
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-none px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
