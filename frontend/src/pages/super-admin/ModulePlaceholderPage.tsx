import { Link, useLocation } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { findNavigationMatch } from '@/config/navigation'

export function ModulePlaceholderPage() {
  const location = useLocation()
  const match = findNavigationMatch(location.pathname)

  return (
    <div className="space-y-6 erp-fade-up">
      <Card
        title={match.pageTitle}
        subtitle={match.pageDescription}
        accentLeft
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success">{match.category.label}</Badge>
            <Badge variant="neutral">Pending Implementation</Badge>
          </div>

          <div className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] p-6 text-center">
            <p className="text-sm font-bold text-[#1b263b]">
              {match.pageTitle}
            </p>
            <p className="mt-1 text-xs font-normal text-[#5d6b7f]">
              No data available. This module workspace will be built in an
              upcoming stage.
            </p>
          </div>

          <div>
            <Link
              to="/super-admin"
              className="inline-block rounded-none bg-[#3a5a40] text-white border border-[#3a5a40] hover:bg-[#314d36] px-4 py-2 text-xs font-bold uppercase tracking-wider erp-btn-interactive"
            >
              Return to Dashboard Overview
            </Link>
          </div>
        </div>
      </Card>
    </div>
  )
}
