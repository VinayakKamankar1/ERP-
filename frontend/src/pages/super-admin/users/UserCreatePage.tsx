import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiClientError } from '@/api/client'
import { Card } from '@/components/ui/Card'
import { UserForm } from '@/components/users/UserForm'
import { userManagementService } from '@/services/userManagementService'
import type { CreateUserPayload } from '@/types/userManagement'

export function UserCreatePage() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [serverErrors, setServerErrors] = useState<Record<string, string[]>>()
  const [serverMessage, setServerMessage] = useState<string | null>(null)

  const handleCreate = async (payload: CreateUserPayload) => {
    setSubmitting(true)
    setServerErrors(undefined)
    setServerMessage(null)
    try {
      const created = await userManagementService.createUser(payload)
      navigate('/super-admin/administrator/users', {
        replace: true,
        state: {
          successMessage: `User "${created.name}" created successfully.`,
        },
      })
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerErrors(err.errors)
        setServerMessage(err.message)
      } else {
        setServerMessage('Unable to create user account.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 erp-fade-up">
      <Card
        title="Add New User"
        subtitle="Register a new college user and assign one of the eight college roles."
        accentLeft
      >
        <UserForm
          mode="create"
          submitting={submitting}
          serverErrors={serverErrors}
          serverMessage={serverMessage}
          onSubmit={handleCreate}
          onCancel={() => navigate('/super-admin/administrator/users')}
        />
      </Card>
    </div>
  )
}
