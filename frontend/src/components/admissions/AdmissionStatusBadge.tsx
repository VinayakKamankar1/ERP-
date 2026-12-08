import type {
  AdmissionStatus,
  DocumentVerificationStatus,
} from '@/types/admissions'

interface AdmissionStatusBadgeProps {
  status: AdmissionStatus | DocumentVerificationStatus | string
}

const STATUS_STYLES: Record<string, string> = {
  Approved: 'bg-[#dce7d8] text-[#3a5a40] border-[#3a5a40]/25',
  Enrolled: 'bg-[#3a5a40] text-[#ffffff] border-[#314d36]',
  Verified: 'bg-[#dce7d8] text-[#3a5a40] border-[#3a5a40]/25',
  Rejected: 'bg-[#f2e1de] text-[#8f5048] border-[#8f5048]/25',
  'Documents Pending': 'bg-[#f2e1de] text-[#8f5048] border-[#8f5048]/25',
  Submitted: 'bg-[#edf1ef] text-[#1b263b] border-[#d5dde0]',
  'Under Review': 'bg-[#dce7d8]/60 text-[#1b263b] border-[#3a5a40]/25',
  Draft: 'bg-[#f7f9f8] text-[#5d6b7f] border-[#d5dde0]',
  Pending: 'bg-[#f7f9f8] text-[#5d6b7f] border-[#d5dde0]',
}

export function AdmissionStatusBadge({ status }: AdmissionStatusBadgeProps) {
  const style =
    STATUS_STYLES[status] ?? 'bg-[#f7f9f8] text-[#1b263b] border-[#d5dde0]'

  return (
    <span
      className={`inline-flex items-center rounded-none px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider border whitespace-nowrap ${style}`}
    >
      {status}
    </span>
  )
}
