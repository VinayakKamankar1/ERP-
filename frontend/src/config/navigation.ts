import {
  Activity,
  Award,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  Layers,
  Package,
  Receipt,
  Settings,
  Shield,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react'
import type {
  BreadcrumbItem,
  NavCategory,
  NavigationMatch,
  SearchableNavEntry,
} from '@/types/navigation'

export const SUPER_ADMIN_NAVIGATION: NavCategory[] = [
  {
    key: 'administrator',
    label: 'Administrator',
    icon: Shield,
    items: [
      {
        id: 'admin-dashboard',
        label: 'Dashboard Overview',
        path: '/super-admin',
        description: 'Executive overview and system status.',
        icon: LayoutDashboard,
      },
      {
        id: 'admin-users',
        label: 'User Management',
        path: '/super-admin/administrator/users',
        description: 'Manage institutional user accounts, roles, and access status.',
        icon: UserCheck,
      },
      {
        id: 'admin-roles',
        label: 'Roles & Permissions',
        path: '/super-admin/administrator/roles',
        description: 'Configure database-backed roles and permissions.',
        icon: Shield,
      },
      {
        id: 'admin-departments',
        label: 'Departments',
        path: '/super-admin/administrator/departments',
        description: 'Manage academic and administrative departments.',
        icon: Building2,
      },
      {
        id: 'admin-admissions',
        label: 'Admissions',
        path: '/super-admin/administrator/admissions',
        description: 'Manage student admission cycles and applications.',
        icon: UserPlus,
      },
    ],
  },
  {
    key: 'academic',
    label: 'Academic',
    icon: GraduationCap,
    items: [
      {
        id: 'academic-students',
        label: 'Student Records',
        path: '/super-admin/academic/students',
        description: 'View and administer enrolled student profiles.',
        icon: GraduationCap,
      },
      {
        id: 'academic-curriculum',
        label: 'Courses & Subjects',
        icon: BookOpen,
        children: [
          {
            id: 'academic-courses',
            label: 'Courses & Programs',
            path: '/super-admin/academic/courses',
            description: 'Manage degree programs, batches, and semesters.',
            icon: Layers,
          },
          {
            id: 'academic-subjects',
            label: 'Subjects & Syllabus',
            path: '/super-admin/academic/subjects',
            description: 'Manage course subjects and credit structure.',
            icon: BookOpen,
          },
        ],
      },
      {
        id: 'academic-attendance',
        label: 'Attendance Tracking',
        path: '/super-admin/academic/attendance',
        description: 'Monitor student attendance sessions and records.',
        icon: CalendarCheck,
      },
      {
        id: 'academic-exams',
        label: 'Examinations & Results',
        icon: ClipboardList,
        children: [
          {
            id: 'academic-exam-schedules',
            label: 'Exam Schedules',
            path: '/super-admin/academic/exams',
            description: 'Configure examination schedules and subjects.',
            icon: FileText,
          },
          {
            id: 'academic-results',
            label: 'Marks & Results',
            path: '/super-admin/academic/results',
            description: 'Manage marks entry and published results.',
            icon: Award,
          },
        ],
      },
    ],
  },
  {
    key: 'finance',
    label: 'Finance',
    icon: CreditCard,
    items: [
      {
        id: 'finance-fees',
        label: 'Fee Management',
        icon: Receipt,
        children: [
          {
            id: 'finance-fee-structures',
            label: 'Fee Structures',
            path: '/super-admin/finance/fee-structures',
            description: 'Define fee categories, concessions, and structures.',
            icon: FileSpreadsheet,
          },
          {
            id: 'finance-invoices',
            label: 'Fee Invoices',
            path: '/super-admin/finance/invoices',
            description: 'Review student fee invoices and receipts.',
            icon: Receipt,
          },
        ],
      },
      {
        id: 'finance-payments',
        label: 'Payments & Receipts',
        path: '/super-admin/finance/payments',
        description: 'Track fee collections and payment transactions.',
        icon: Wallet,
      },
      {
        id: 'finance-accounting',
        label: 'Accounting & Ledger',
        icon: Landmark,
        children: [
          {
            id: 'finance-coa',
            label: 'Chart of Accounts',
            path: '/super-admin/finance/chart-of-accounts',
            description: 'Manage institutional accounts and ledgers.',
            icon: Landmark,
          },
          {
            id: 'finance-vouchers',
            label: 'Journal & Vouchers',
            path: '/super-admin/finance/vouchers',
            description: 'Manage journal entries, receipts, and payment vouchers.',
            icon: CreditCard,
          },
        ],
      },
    ],
  },
  {
    key: 'operations',
    label: 'Operations',
    icon: Briefcase,
    items: [
      {
        id: 'operations-faculty',
        label: 'Faculty & Staff',
        path: '/super-admin/operations/faculty',
        description: 'Manage teaching faculty and administrative staff.',
        icon: Users,
      },
      {
        id: 'operations-hr-payroll',
        label: 'HR & Payroll',
        icon: Briefcase,
        children: [
          {
            id: 'operations-employee-attendance',
            label: 'Staff Attendance',
            path: '/super-admin/operations/employee-attendance',
            description: 'Manage employee attendance and leave records.',
            icon: CalendarCheck,
          },
          {
            id: 'operations-payroll',
            label: 'Payroll Processing',
            path: '/super-admin/operations/payroll',
            description: 'Manage salary components and payroll cycles.',
            icon: Wallet,
          },
        ],
      },
      {
        id: 'operations-inventory',
        label: 'Inventory & Assets',
        path: '/super-admin/operations/inventory',
        description: 'Manage stock categories, items, and suppliers.',
        icon: Package,
      },
    ],
  },
  {
    key: 'system',
    label: 'System',
    icon: Settings,
    items: [
      {
        id: 'system-notifications',
        label: 'Notifications & Notices',
        path: '/super-admin/system/notifications',
        description: 'Manage institutional notices and system alerts.',
        icon: Bell,
      },
      {
        id: 'system-audit-logs',
        label: 'Audit Logs',
        path: '/super-admin/system/audit-logs',
        description: 'Review system activity and security audit trails.',
        icon: Activity,
      },
      {
        id: 'system-settings',
        label: 'System Settings',
        path: '/super-admin/system/settings',
        description: 'Configure global institutional ERP settings.',
        icon: Settings,
      },
    ],
  },
]

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1)
  }
  return pathname
}

export function findNavigationMatch(pathname: string): NavigationMatch {
  const target = normalizePath(pathname)

  const adminCategory = SUPER_ADMIN_NAVIGATION[0]
  const userManagementItem = adminCategory.items[1]

  if (target === '/super-admin/administrator/users') {
    return {
      category: adminCategory,
      item: userManagementItem,
      pageTitle: 'User Management',
      pageDescription:
        userManagementItem.description ??
        'Manage institutional user accounts, roles, and access status.',
      breadcrumbs: [
        { label: 'Dashboard', path: '/super-admin' },
        { label: 'Administrator' },
        { label: 'User Management', path: '/super-admin/administrator/users' },
      ],
    }
  }

  if (target === '/super-admin/administrator/users/create') {
    return {
      category: adminCategory,
      item: userManagementItem,
      pageTitle: 'Add New User',
      pageDescription: 'Create a new user account and assign a system role.',
      breadcrumbs: [
        { label: 'Dashboard', path: '/super-admin' },
        { label: 'Administrator' },
        { label: 'User Management', path: '/super-admin/administrator/users' },
        { label: 'Add New User' },
      ],
    }
  }

  if (/^\/super-admin\/administrator\/users\/\d+\/edit$/.test(target)) {
    return {
      category: adminCategory,
      item: userManagementItem,
      pageTitle: 'Edit User',
      pageDescription: 'Update user profile details, role assignment, and status.',
      breadcrumbs: [
        { label: 'Dashboard', path: '/super-admin' },
        { label: 'Administrator' },
        { label: 'User Management', path: '/super-admin/administrator/users' },
        { label: 'Edit User' },
      ],
    }
  }

  if (/^\/super-admin\/administrator\/users\/\d+$/.test(target)) {
    return {
      category: adminCategory,
      item: userManagementItem,
      pageTitle: 'User Details',
      pageDescription: 'View user account profile, role, and activity timestamps.',
      breadcrumbs: [
        { label: 'Dashboard', path: '/super-admin' },
        { label: 'Administrator' },
        { label: 'User Management', path: '/super-admin/administrator/users' },
        { label: 'User Details' },
      ],
    }
  }

  const admissionsItem = adminCategory.items[4]

  if (target === '/super-admin/administrator/admissions') {
    return {
      category: adminCategory,
      item: admissionsItem,
      pageTitle: 'Admissions',
      pageDescription:
        admissionsItem.description ??
        'Manage student admission cycles and applications.',
      breadcrumbs: [
        { label: 'Dashboard', path: '/super-admin' },
        { label: 'Administrator' },
        { label: 'Admissions', path: '/super-admin/administrator/admissions' },
      ],
    }
  }

  if (target === '/super-admin/administrator/admissions/create') {
    return {
      category: adminCategory,
      item: admissionsItem,
      pageTitle: 'New Application',
      pageDescription: 'Create a new student admission application.',
      breadcrumbs: [
        { label: 'Dashboard', path: '/super-admin' },
        { label: 'Administrator' },
        { label: 'Admissions', path: '/super-admin/administrator/admissions' },
        { label: 'New Application' },
      ],
    }
  }

  if (/^\/super-admin\/administrator\/admissions\/\d+\/edit$/.test(target)) {
    return {
      category: adminCategory,
      item: admissionsItem,
      pageTitle: 'Edit Application',
      pageDescription: 'Update editable admission application details.',
      breadcrumbs: [
        { label: 'Dashboard', path: '/super-admin' },
        { label: 'Administrator' },
        { label: 'Admissions', path: '/super-admin/administrator/admissions' },
        { label: 'Edit Application' },
      ],
    }
  }

  if (/^\/super-admin\/administrator\/admissions\/\d+\/review$/.test(target)) {
    return {
      category: adminCategory,
      item: admissionsItem,
      pageTitle: 'Review Application',
      pageDescription: 'Verify documents and decide application status.',
      breadcrumbs: [
        { label: 'Dashboard', path: '/super-admin' },
        { label: 'Administrator' },
        { label: 'Admissions', path: '/super-admin/administrator/admissions' },
        { label: 'Review Application' },
      ],
    }
  }

  if (/^\/super-admin\/administrator\/admissions\/\d+$/.test(target)) {
    return {
      category: adminCategory,
      item: admissionsItem,
      pageTitle: 'Application Details',
      pageDescription:
        'View applicant profile, uploaded documents, and status history.',
      breadcrumbs: [
        { label: 'Dashboard', path: '/super-admin' },
        { label: 'Administrator' },
        { label: 'Admissions', path: '/super-admin/administrator/admissions' },
        { label: 'Application Details' },
      ],
    }
  }

  const operationsCategory = SUPER_ADMIN_NAVIGATION[3]
  const facultyItem = operationsCategory.items[0]

  if (target === '/super-admin/operations/faculty') {
    return {
      category: operationsCategory,
      item: facultyItem,
      pageTitle: 'Faculty & Staff',
      pageDescription:
        'Manage faculty profiles, department assignments, subject allocations, and attendance records.',
      breadcrumbs: [
        { label: 'Dashboard', path: '/super-admin' },
        { label: 'Operations' },
        { label: 'Faculty & Staff' },
      ],
    }
  }

  if (target === '/super-admin/operations/faculty/create') {
    return {
      category: operationsCategory,
      item: facultyItem,
      pageTitle: 'Add Faculty Profile',
      pageDescription:
        'Create a faculty profile linked to an existing Teacher / Faculty account.',
      breadcrumbs: [
        { label: 'Dashboard', path: '/super-admin' },
        { label: 'Operations' },
        { label: 'Faculty & Staff', path: '/super-admin/operations/faculty' },
        { label: 'Add Faculty Profile' },
      ],
    }
  }

  if (/^\/super-admin\/operations\/faculty\/\d+\/edit$/.test(target)) {
    return {
      category: operationsCategory,
      item: facultyItem,
      pageTitle: 'Edit Faculty Profile',
      pageDescription: 'Update faculty personal and professional details.',
      breadcrumbs: [
        { label: 'Dashboard', path: '/super-admin' },
        { label: 'Operations' },
        { label: 'Faculty & Staff', path: '/super-admin/operations/faculty' },
        { label: 'Edit Faculty Profile' },
      ],
    }
  }

  if (/^\/super-admin\/operations\/faculty\/\d+$/.test(target)) {
    return {
      category: operationsCategory,
      item: facultyItem,
      pageTitle: 'Faculty Profile Details',
      pageDescription:
        'View faculty personal details, department and subject assignments, and attendance records.',
      breadcrumbs: [
        { label: 'Dashboard', path: '/super-admin' },
        { label: 'Operations' },
        { label: 'Faculty & Staff', path: '/super-admin/operations/faculty' },
        { label: 'Faculty Profile Details' },
      ],
    }
  }

  for (const category of SUPER_ADMIN_NAVIGATION) {
    for (const item of category.items) {
      if (item.path && normalizePath(item.path) === target) {
        const breadcrumbs: BreadcrumbItem[] = [
          { label: 'Super Admin', path: '/super-admin' },
          { label: category.label },
          { label: item.label, path: item.path },
        ]
        return {
          category,
          item,
          pageTitle: item.label,
          pageDescription:
            item.description ?? `${category.label} module workspace.`,
          breadcrumbs,
        }
      }

      if (item.children) {
        for (const child of item.children) {
          if (normalizePath(child.path) === target) {
            const breadcrumbs: BreadcrumbItem[] = [
              { label: 'Super Admin', path: '/super-admin' },
              { label: category.label },
              { label: item.label },
              { label: child.label, path: child.path },
            ]
            return {
              category,
              item,
              child,
              pageTitle: child.label,
              pageDescription: child.description,
              breadcrumbs,
            }
          }
        }
      }
    }
  }

  const defaultCategory = SUPER_ADMIN_NAVIGATION[0]
  const defaultItem = defaultCategory.items[0]

  return {
    category: defaultCategory,
    item: defaultItem,
    pageTitle: defaultItem.label,
    pageDescription:
      defaultItem.description ?? 'Executive overview and system status.',
    breadcrumbs: [
      { label: 'Super Admin', path: '/super-admin' },
      { label: defaultCategory.label },
      { label: defaultItem.label, path: defaultItem.path },
    ],
  }
}

export function getSearchableNavigationEntries(): SearchableNavEntry[] {
  const entries: SearchableNavEntry[] = []

  for (const category of SUPER_ADMIN_NAVIGATION) {
    for (const item of category.items) {
      if (item.path) {
        entries.push({
          id: item.id,
          label: item.label,
          categoryLabel: category.label,
          path: item.path,
          icon: item.icon,
        })
      }

      if (item.children) {
        for (const child of item.children) {
          entries.push({
            id: child.id,
            label: child.label,
            categoryLabel: `${category.label} / ${item.label}`,
            path: child.path,
            icon: child.icon,
          })
        }
      }
    }
  }

  return entries
}
