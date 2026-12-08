import type { LucideIcon } from 'lucide-react'

export type NavCategoryKey =
  | 'administrator'
  | 'academic'
  | 'finance'
  | 'operations'
  | 'system'

export interface NavLeafItem {
  id: string
  label: string
  path: string
  description: string
  icon: LucideIcon
}

export interface NavSubItem {
  id: string
  label: string
  path?: string
  description?: string
  icon: LucideIcon
  children?: NavLeafItem[]
}

export interface NavCategory {
  key: NavCategoryKey
  label: string
  icon: LucideIcon
  items: NavSubItem[]
}

export interface BreadcrumbItem {
  label: string
  path?: string
}

export interface NavigationMatch {
  category: NavCategory
  item: NavSubItem
  child?: NavLeafItem
  pageTitle: string
  pageDescription: string
  breadcrumbs: BreadcrumbItem[]
}

export interface SearchableNavEntry {
  id: string
  label: string
  categoryLabel: string
  path: string
  icon: LucideIcon
}
