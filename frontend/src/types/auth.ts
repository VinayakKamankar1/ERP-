export interface AuthUser {
  id: number
  reference_code: string | null
  name: string
  email: string
  mobile_number: string | null
  status: 'active' | 'inactive' | 'suspended'
  email_verified_at: string | null
  last_login_at: string | null
  roles: string[]
  permissions: string[]
}

export interface LoginPayload {
  email: string
  password: string
  remember?: boolean
}

export interface AuthUserResponseData {
  user: AuthUser
}
