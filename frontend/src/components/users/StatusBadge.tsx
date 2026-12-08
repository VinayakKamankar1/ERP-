import type { ManagedAccountStatus } from '@/types/userManagement'

interface StatusBadgeProps {
  status: ManagedAccountStatus | string
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const isActive = status === 'active'

  return (
    <span
      className={`inline-flex items-center rounded-none px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider border ${
        isActive
          ? 'bg-[#dce7d8] text-[#3a5a40] border-[#3a5a40]/25'
          : 'bg-[#f2e1de] text-[#8f5048] border-[#8f5048]/25'
      }`}
    >
      {isActive ? 'Active' : 'Inactive'}
    </span>
  )
}
