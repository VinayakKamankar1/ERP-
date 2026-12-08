import { Card } from '@/components/ui/Card'
import type { AdmissionOverviewStats } from '@/types/admissions'

interface AdmissionOverviewCardsProps {
  stats: AdmissionOverviewStats | null
  loading: boolean
}

const METRIC_ITEMS: Array<{
  key: keyof AdmissionOverviewStats
  label: string
  valueClass?: string
}> = [
  { key: 'total', label: 'Total Applications', valueClass: 'text-[#1b263b]' },
  { key: 'draft', label: 'Draft Applications', valueClass: 'text-[#5d6b7f]' },
  { key: 'submitted', label: 'Submitted', valueClass: 'text-[#1b263b]' },
  { key: 'under_review', label: 'Under Review', valueClass: 'text-[#3a5a40]' },
  {
    key: 'documents_pending',
    label: 'Documents Pending',
    valueClass: 'text-[#8f5048]',
  },
  { key: 'approved', label: 'Approved', valueClass: 'text-[#3a5a40]' },
  { key: 'rejected', label: 'Rejected', valueClass: 'text-[#8f5048]' },
  { key: 'enrolled', label: 'Enrolled', valueClass: 'text-[#3a5a40]' },
]

export function AdmissionOverviewCards({
  stats,
  loading,
}: AdmissionOverviewCardsProps) {
  return (
    <section aria-label="Admissions overview statistics">
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
        {METRIC_ITEMS.map((item) => (
          <Card key={item.key} accentLeft interactive>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] leading-snug">
              {item.label}
            </p>
            {loading && !stats ? (
              <div className="mt-2 h-7 w-10 bg-[#edf1ef]" />
            ) : (
              <p
                data-testid={`adm-stat-${item.key}`}
                className={`mt-2 text-2xl font-bold ${item.valueClass ?? 'text-[#1b263b]'}`}
              >
                {stats ? stats[item.key] : 0}
              </p>
            )}
          </Card>
        ))}
      </div>
    </section>
  )
}
