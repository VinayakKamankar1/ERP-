import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { ApiClientError } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { UserForm } from '@/components/users/UserForm'
import { useAuth } from '@/hooks/useAuth'
import { userManagementService } from '@/services/userManagementService'
import type { ManagedUser, UpdateUserPayload } from '@/types/userManagement'

const STRONG_PASSWORD_PATTERN =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

export function UserEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user: currentUser, refreshUser } = useAuth()

  const [targetUser, setTargetUser] = useState<ManagedUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [serverErrors, setServerErrors] = useState<Record<string, string[]>>()
  const [serverMessage, setServerMessage] = useState<string | null>(null)

  // Separate secure password reset state
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [resettingPassword, setResettingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let active = true

    const loadUser = async () => {
      setLoading(true)
      setLoadError(null)
      try {
        const fetched = await userManagementService.getUser(id)
        if (active) setTargetUser(fetched)
      } catch (err) {
        if (!active) return
        setLoadError(
          err instanceof ApiClientError
            ? err.message
            : 'Unable to load user record.',
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadUser()
    return () => {
      active = false
    }
  }, [id])

  const handleUpdate = async (payload: UpdateUserPayload) => {
    if (!id) return
    setSubmitting(true)
    setServerErrors(undefined)
    setServerMessage(null)

    try {
      const updated = await userManagementService.updateUser(id, payload)
      if (currentUser && updated.id === currentUser.id) {
        await refreshUser()
      }
      navigate('/super-admin/administrator/users', {
        replace: true,
        state: {
          successMessage: `User "${updated.name}" updated successfully.`,
        },
      })
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerErrors(err.errors)
        setServerMessage(err.message)
      } else {
        setServerMessage('Unable to update user account.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handlePasswordReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!id) return

    setPasswordError(null)
    setPasswordSuccess(null)

    if (!STRONG_PASSWORD_PATTERN.test(newPassword)) {
      setPasswordError(
        'Password must be at least 8 characters and include uppercase, lowercase, number, and symbol.',
      )
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Password confirmation does not match.')
      return
    }

    setResettingPassword(true)
    try {
      await userManagementService.resetUserPassword(id, {
        password: newPassword,
        password_confirmation: confirmPassword,
      })
      setNewPassword('')
      setConfirmPassword('')
      setPasswordSuccess('User password reset successfully.')
    } catch (err) {
      if (err instanceof ApiClientError) {
        setPasswordError(err.errors?.password?.[0] ?? err.message)
      } else {
        setPasswordError('Unable to reset user password.')
      }
    } finally {
      setResettingPassword(false)
    }
  }

  if (loading) {
    return (
      <Card title="Edit User" accentLeft>
        <p className="text-sm font-normal text-[#5d6b7f]">
          Loading user record...
        </p>
      </Card>
    )
  }

  if (loadError || !targetUser) {
    return (
      <Card title="Edit User" accentLeft>
        <div
          role="alert"
          className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-4 py-3 text-sm"
        >
          {loadError ?? 'User record not found.'}
        </div>
      </Card>
    )
  }

  const isSelf = Boolean(currentUser && currentUser.id === targetUser.id)

  return (
    <div className="space-y-6 erp-fade-up">
      <Card
        title={`Edit User: ${targetUser.name}`}
        subtitle="Update user profile fields, assigned role, and account status."
        accentLeft
      >
        <UserForm
          mode="edit"
          initialUser={targetUser}
          isSelf={isSelf}
          submitting={submitting}
          serverErrors={serverErrors}
          serverMessage={serverMessage}
          onSubmit={handleUpdate}
          onCancel={() => navigate('/super-admin/administrator/users')}
        />
      </Card>

      <Card
        title="Reset User Password"
        subtitle="Set a new password separately. Existing passwords are never displayed."
        accentLeft
      >
        <form
          onSubmit={(e) => void handlePasswordReset(e)}
          noValidate
          className="space-y-4"
        >
          {passwordSuccess && (
            <div
              role="status"
              className="rounded-none bg-[#dce7d8] text-[#3a5a40] border border-[#3a5a40]/30 px-4 py-3 text-sm"
            >
              {passwordSuccess}
            </div>
          )}

          {passwordError && (
            <div
              role="alert"
              className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-4 py-3 text-sm"
            >
              {passwordError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reset-password"
                className="text-sm font-normal text-[#1b263b]"
              >
                New Password <span className="text-[#8f5048]">*</span>
              </label>
              <div className="relative flex items-stretch">
                <input
                  id="reset-password"
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 chars, mixed case, number & symbol"
                  className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] px-3.5 py-2.5 text-sm text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={
                    showNewPassword ? 'Hide new password' : 'Show new password'
                  }
                  className="rounded-none bg-[#f7f9f8] border border-l-0 border-[#d5dde0] px-3 text-[#5d6b7f] hover:bg-[#edf1ef]"
                >
                  {showNewPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reset-password-confirm"
                className="text-sm font-normal text-[#1b263b]"
              >
                Confirm New Password <span className="text-[#8f5048]">*</span>
              </label>
              <input
                id="reset-password-confirm"
                type={showNewPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3.5 py-2.5 text-sm text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="secondary"
              disabled={resettingPassword}
            >
              {resettingPassword ? 'Resetting Password...' : 'Reset Password'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
