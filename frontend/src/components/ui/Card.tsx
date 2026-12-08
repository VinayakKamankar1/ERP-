import type { ReactNode } from 'react'

interface CardProps {
  title?: string
  subtitle?: string
  accentLeft?: boolean
  interactive?: boolean
  className?: string
  children: ReactNode
}

export function Card({
  title,
  subtitle,
  accentLeft = false,
  interactive = false,
  className = '',
  children,
}: CardProps) {
  return (
    <section
      className={`rounded-none bg-[#ffffff] border border-[#e5e7eb] ${
        accentLeft ? 'border-l-4 border-l-[#3a5a40]' : ''
      } ${interactive ? 'erp-card-interactive' : ''} ${className}`}
    >
      {(title || subtitle) && (
        <header className="px-5 py-4 border-b border-[#e5e7eb]">
          {title && (
            <h2 className="text-base font-bold text-[#1b263b]">{title}</h2>
          )}
          {subtitle && (
            <p className="mt-0.5 text-xs font-normal text-[#5d6b7f]">
              {subtitle}
            </p>
          )}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  )
}
