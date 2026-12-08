import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ApiClientError } from '@/api/client'
import { Card } from '@/components/ui/Card'
import { ConfirmationDialog } from '@/components/users/ConfirmationDialog'
import { UserDetails } from '@/components/users/UserDetails'
import { useAuth } from '@/hooks/useAuth'
import { userManagementService } from '@/services/userManagementService'
import type { ManagedAccountStatus, ManagedUser } from '@/types/userManagement'

export function UserDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const { user: currentUser } = useAuth()

  const [targetUser, setTargetUser] = useState<ManagedUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  useEffect(() => {
    if (!id) return
    let active = true

    const fetchUser = async () => {
      setLoading(true)
      setError(null)
      try {
        const fetched = await userManagementService.getUser(id)
        if (active) setTargetUser(fetched)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Failed to load user details.',
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void fetchUser()
    return () => {
      active = false
    }
  }, [id])

  const handleConfirmStatusToggle = async () => {
    if (!targetUser) return
    const nextStatus: ManagedAccountStatus =
      targetUser.status === 'active' ? 'inactive' : 'active'

    setUpdatingStatus(true)
    setError(null)
    try {
      const updated = await userManagementService.updateUserStatus(
        targetUser.id,
        nextStatus,
      )
      setTargetUser(updated)
      setSuccessMessage(
        `${updated.name} has been ${
          nextStatus === 'active' ? 'activated' : 'deactivated'
        }.`,
      )
      setConfirmOpen(false)
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to update user status.',
      )
      setConfirmOpen(false)
    } finally {
      setUpdatingStatus(false)
    }
  }

  if (loading) {
    return (
      <Card title="User Details" accentLeft>
        <p className="text-sm font-normal text-[#5d6b7f]">
          Loading user details...
        </p>
      </Card>
    )
  }

  if (error && !targetUser) {
    return (
      <Card title="User Details" accentLeft>
        <div
          role="alert"
          className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-4 py-3 text-sm"
        >
          {error}
        </div>
      </Card>
    )
  }

  if (!targetUser) {
    return null
  }

  const isSelf = Boolean(currentUser && currentUser.id === targetUser.id)
  const actionWord = targetUser.status === 'active' ? 'Deactivate' : 'Activate'

  return (
    <div className="space-y-4">
      {successMessage && (
        <div
          role="status"
          className="rounded-none bg-[#dce7d8] text-[#3a5a40] border border-[#3a5a40]/30 px-4 py-3 text-sm"
        >
          {successMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-4 py-3 text-sm"
        >
          {error}
        </div>
      )}

      <UserDetails
        user={targetUser}
        isSelf={isSelf}
        onRequestStatusToggle={() => setConfirmOpen(true)}
      />

      <ConfirmationDialog
        open={confirmOpen}
        title={`${actionWord} User Account`}
        message={
          targetUser.status === 'active'
            ? `Are you sure you want to deactivate ${targetUser.name}? Inactive users cannot sign in.`
            : `Are you sure you want to activate ${targetUser.name}?`
        }
        confirmLabel={actionWord}
        confirmVariant={targetUser.status === 'active' ? 'danger' : 'primary'}
        loading={updatingStatus}
        onConfirm={() => void handleConfirmStatusToggle()}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
