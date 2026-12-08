import { RefreshCw } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useAuth } from '@/hooks/useAuth'
import { useDashboardOverview } from '@/hooks/useDashboardOverview'

function formatRegistrationDate(isoDate: string | null): string {
  if (!isoDate) return '—'
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed)
}

export function SuperAdminDashboardPage() {
  const { user } = useAuth()
  const { data, loading, refreshing, error, refresh } = useDashboardOverview()

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

  const totalUsers = data?.summary.total_users ?? 0
  const activeUsers = data?.summary.active_users ?? 0
  const inactiveUsers = data?.summary.inactive_users ?? 0
  const roleDistribution = data?.role_distribution ?? []
  const recentUsers = data?.recent_users ?? []

  return (
    <div className="space-y-6 erp-fade-up">
      {/* Welcome Banner */}
      <Card accentLeft>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1b263b]">
              Welcome, {user?.name ?? 'Super Admin'}
            </h2>
            <p className="mt-1 text-sm font-normal text-[#5d6b7f]">
              {formattedDate}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="success">{user?.roles[0] ?? 'Super Admin'}</Badge>
            <Button
              type="button"
              variant="secondary"
              disabled={loading || refreshing}
              onClick={() => void refresh()}
              className="inline-flex items-center gap-2"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
            </Button>
          </div>
        </div>
      </Card>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div>
            <p className="text-sm font-bold">
              Unable to load dashboard overview
            </p>
            <p className="text-xs font-normal mt-0.5">{error}</p>
          </div>
          <Button
            type="button"
            variant="danger"
            disabled={loading || refreshing}
            onClick={() => void refresh()}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Loading State */}
      {loading && !data ? (
        <div
          role="status"
          aria-live="polite"
          className="space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[0, 1, 2].map((index) => (
              <Card key={index} accentLeft>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5d6b7f]">
                  Loading metric...
                </p>
                <div className="mt-3 h-8 w-16 bg-[#edf1ef]" />
              </Card>
            ))}
          </div>
          <Card title="Dashboard Overview">
            <p className="text-sm font-normal text-[#5d6b7f]">
              Loading dashboard statistics...
            </p>
          </Card>
        </div>
      ) : (
        <>
          {/* Summary Metric Cards */}
          <section aria-label="User statistics summary">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card accentLeft interactive>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5d6b7f]">
                  Total Registered Users
                </p>
                <p
                  data-testid="metric-total-users"
                  className="mt-2 text-3xl font-bold text-[#1b263b]"
                >
                  {totalUsers}
                </p>
                <p className="mt-1 text-xs font-normal text-[#73808f]">
                  College accounts registered in database
                </p>
              </Card>

              <Card accentLeft interactive>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5d6b7f]">
                  Active Users
                </p>
                <p
                  data-testid="metric-active-users"
                  className="mt-2 text-3xl font-bold text-[#3a5a40]"
                >
                  {activeUsers}
                </p>
                <p className="mt-1 text-xs font-normal text-[#73808f]">
                  Accounts with active status
                </p>
              </Card>

              <Card accentLeft interactive>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5d6b7f]">
                  Inactive Users
                </p>
                <p
                  data-testid="metric-inactive-users"
                  className="mt-2 text-3xl font-bold text-[#8f5048]"
                >
                  {inactiveUsers}
                </p>
                <p className="mt-1 text-xs font-normal text-[#73808f]">
                  Accounts with inactive status
                </p>
              </Card>
            </div>
          </section>

          {/* Role Distribution & Recently Registered Users */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <Card
                title="Role Distribution"
                subtitle="User counts across the eight college roles"
              >
                {roleDistribution.length === 0 ? (
                  <div className="h-48 border border-dashed border-[#d5dde0] bg-[#f7f9f8] flex items-center justify-center">
                    <p className="text-sm font-normal text-[#5d6b7f]">
                      No data available
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {roleDistribution.map((item) => {
                      const ratio =
                        totalUsers > 0
                          ? Math.round((item.count / totalUsers) * 100)
                          : 0

                      return (
                        <div key={item.role} className="space-y-1">
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className="font-normal text-[#1b263b]">
                              {item.role}
                            </span>
                            <span className="font-bold text-[#1b263b]">
                              {item.count}
                            </span>
                          </div>
                          <div className="h-2 w-full bg-[#edf1ef] border border-[#e5e7eb] rounded-none overflow-hidden">
                            <div
                              className="h-full bg-[#3a5a40] transition-all duration-300"
                              style={{ width: `${ratio}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}

                    {totalUsers === 0 && (
                      <p className="pt-2 text-xs font-normal text-[#5d6b7f] border-t border-[#e5e7eb]">
                        No data available for role assignments yet.
                      </p>
                    )}
                  </div>
                )}
              </Card>
            </div>

            <div className="lg:col-span-7">
              <Card
                title="Recently Registered Users"
                subtitle="Latest five user accounts created in the system"
              >
                <div className="overflow-x-auto border border-[#e5e7eb]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#f7f9f8] border-b border-[#e5e7eb]">
                        <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                          Name
                        </th>
                        <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                          Email
                        </th>
                        <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                          Assigned Role
                        </th>
                        <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                          Registration Date
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e5e7eb]">
                      {recentUsers.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-4 py-10 text-center text-sm font-normal text-[#5d6b7f]"
                          >
                            No recently registered users
                          </td>
                        </tr>
                      ) : (
                        recentUsers.map((recentUser) => (
                          <tr
                            key={recentUser.id}
                            className="hover:bg-[#f7f9f8]"
                          >
                            <td className="px-4 py-3 text-sm font-bold text-[#1b263b]">
                              {recentUser.name}
                            </td>
                            <td className="px-4 py-3 text-sm font-normal text-[#5d6b7f]">
                              {recentUser.email}
                            </td>
                            <td className="px-4 py-3 text-xs font-normal">
                              <Badge variant="neutral">
                                {recentUser.role ?? 'Unassigned'}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-sm font-normal text-[#5d6b7f]">
                              {formatRegistrationDate(recentUser.created_at)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
