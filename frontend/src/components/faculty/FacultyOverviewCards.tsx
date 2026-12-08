import { Card } from '@/components/ui/Card'
import type { FacultyOverviewStats } from '@/types/faculty'

interface FacultyOverviewCardsProps {
  stats: FacultyOverviewStats | null
  loading: boolean
}

const SUMMARY_METRICS: Array<{
  key: Exclude<keyof FacultyOverviewStats, 'department_counts'>
  label: string
  valueClass: string
}> = [
  { key: 'total', label: 'Total Faculty', valueClass: 'text-[#1b263b]' },
  { key: 'active', label: 'Active Faculty', valueClass: 'text-[#3a5a40]' },
  { key: 'inactive', label: 'Inactive Faculty', valueClass: 'text-[#8f5048]' },
  { key: 'permanent', label: 'Permanent', valueClass: 'text-[#1b263b]' },
  { key: 'contract', label: 'Contract', valueClass: 'text-[#5d6b7f]' },
  { key: 'visiting', label: 'Visiting', valueClass: 'text-[#5d6b7f]' },
]

export function FacultyOverviewCards({
  stats,
  loading,
}: FacultyOverviewCardsProps) {
  const departmentCounts = stats?.department_counts ?? []

  return (
    <div className="space-y-4">
      <section aria-label="Faculty overview statistics">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {SUMMARY_METRICS.map((item) => (
            <Card key={item.key} accentLeft interactive>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f]">
                {item.label}
              </p>
              {loading && !stats ? (
                <div className="mt-2 h-7 w-10 bg-[#edf1ef]" />
              ) : (
                <p
                  data-testid={`fac-stat-${item.key}`}
                  className={`mt-2 text-2xl font-bold ${item.valueClass}`}
                >
                  {stats ? stats[item.key] : 0}
                </p>
              )}
            </Card>
          ))}
        </div>
      </section>

      <Card
        title="Department-wise Faculty Count"
        subtitle="Active faculty assignments grouped by department"
      >
        {departmentCounts.length === 0 ? (
          <p className="text-sm font-normal text-[#5d6b7f]">
            No departments configured yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {departmentCounts.map((dept) => (
              <div
                key={dept.department_id}
                className="rounded-none bg-[#f7f9f8] border border-[#e5e7eb] border-l-4 border-l-[#3a5a40] px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#3a5a40]">
                    {dept.department_code}
                  </p>
                  <p className="text-sm font-bold text-[#1b263b] truncate">
                    {dept.department_name}
                  </p>
                </div>
                <span className="text-xl font-bold text-[#1b263b]">
                  {dept.count}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
