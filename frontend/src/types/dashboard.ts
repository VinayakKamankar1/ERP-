export interface DashboardSummary {
  total_users: number
  active_users: number
  inactive_users: number
}

export interface RoleDistributionItem {
  role: string
  count: number
}

export interface RecentUserItem {
  id: number
  name: string
  email: string
  role: string | null
  roles: string[]
  status: 'active' | 'inactive' | 'suspended'
  created_at: string | null
}

export interface DashboardOverviewData {
  summary: DashboardSummary
  role_distribution: RoleDistributionItem[]
  recent_users: RecentUserItem[]
  generated_at: string
}
