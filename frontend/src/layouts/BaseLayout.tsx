import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/Badge'

interface BaseLayoutProps {
  title: string
  subtitle?: string
  children: ReactNode
}

export function BaseLayout({ title, subtitle, children }: BaseLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f4f6f8] text-[#1b263b] flex flex-col">
      <header className="bg-[#ffffff] border-b border-[#e5e7eb]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="rounded-none bg-[#dce7d8] text-[#3a5a40] px-2.5 py-1 text-xs font-bold uppercase tracking-wider border border-[#3a5a40]/20">
              COLLEGE ERP
            </span>
            <span className="text-[#d5dde0]" aria-hidden="true">
              |
            </span>
            <div>
              <h1 className="text-base font-bold text-[#1b263b] leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs font-normal text-[#5d6b7f] leading-tight">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <Badge variant="neutral">Stage 1: Framework Setup</Badge>
        </div>
      </header>

      <nav
        aria-label="Primary navigation"
        className="bg-[#dce7d8] border-b border-[#d5dde0]"
      >
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#1b263b] border-b-2 border-[#3a5a40] h-full flex items-center">
            System Verification
          </span>
        </div>
      </nav>

      <main className="flex-1 w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </div>
  )
}
