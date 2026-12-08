import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  children: ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#3a5a40] text-white border border-[#3a5a40] hover:bg-[#314d36] hover:border-[#314d36]',
  secondary:
    'bg-[#f7f9f8] text-[#1b263b] border border-[#d5dde0] hover:bg-[#edf1ef]',
  danger:
    'bg-[#f2e1de] text-[#8f5048] border border-[#d5dde0] hover:bg-[#ebd3cf]',
}

export function Button({
  variant = 'primary',
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled}
      className={`rounded-none px-4 py-2 text-xs font-bold uppercase tracking-wider erp-btn-interactive disabled:opacity-60 disabled:cursor-not-allowed ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
