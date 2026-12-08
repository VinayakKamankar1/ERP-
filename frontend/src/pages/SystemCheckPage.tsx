import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useAppContext } from '@/context/AppContext'
import { useHealthCheck } from '@/hooks/useHealthCheck'
import { BaseLayout } from '@/layouts/BaseLayout'

export function SystemCheckPage() {
  const { appName, apiBaseUrl } = useAppContext()
  const { data, loading, error, refetch } = useHealthCheck()

  return (
    <BaseLayout
      title={appName}
      subtitle="Initial Project Framework & Connectivity Verification"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 erp-fade-up">
        <Card
          title="Backend & Database Connectivity"
          subtitle={`Endpoint: ${apiBaseUrl}/health`}
          accentLeft
          interactive
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e7eb] pb-3">
              <span className="text-sm font-normal text-[#5d6b7f]">
                API Status
              </span>
              {loading ? (
                <Badge variant="neutral">Checking...</Badge>
              ) : error ? (
                <Badge variant="danger">Disconnected</Badge>
              ) : (
                <Badge variant="success">
                  {data?.status === 'ok' ? 'Operational' : 'Degraded'}
                </Badge>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/20 px-3 py-2 text-sm font-normal"
              >
                {error}
              </div>
            )}

            {data && (
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-[#5d6b7f]">Application</dt>
                  <dd className="font-bold text-[#1b263b]">
                    {data.application}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5d6b7f]">Environment</dt>
                  <dd className="font-bold text-[#1b263b]">
                    {data.environment}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5d6b7f]">Laravel Version</dt>
                  <dd className="font-bold text-[#1b263b]">
                    {data.laravel_version}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5d6b7f]">PHP Version</dt>
                  <dd className="font-bold text-[#1b263b]">
                    {data.php_version}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5d6b7f]">Database Driver</dt>
                  <dd className="font-bold text-[#1b263b]">
                    {data.database.driver}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5d6b7f]">Database Name</dt>
                  <dd className="font-bold text-[#1b263b]">
                    {data.database.database ?? 'N/A'}
                  </dd>
                </div>
              </dl>
            )}

            <div className="pt-2">
              <Button
                type="button"
                onClick={() => void refetch()}
                disabled={loading}
              >
                {loading ? 'Checking...' : 'Re-check Connectivity'}
              </Button>
            </div>
          </div>
        </Card>

        <Card
          title="Frontend Framework Stack"
          subtitle="UI_Readme.md Design System Active"
          accentLeft
          interactive
        >
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-[#5d6b7f]">UI Library</dt>
              <dd className="font-bold text-[#1b263b]">React 19 + TypeScript</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">Build Tool</dt>
              <dd className="font-bold text-[#1b263b]">Vite</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">Styling</dt>
              <dd className="font-bold text-[#1b263b]">Tailwind CSS 4</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">Shape System</dt>
              <dd className="font-bold text-[#1b263b]">
                Sharp Rectangular (rounded-none)
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">Typography</dt>
              <dd className="font-bold text-[#1b263b]">Times New Roman</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">Authentication & RBAC</dt>
              <dd className="font-bold text-[#1b263b]">
                Sanctum + Spatie Permission
              </dd>
            </div>
          </dl>
        </Card>
      </div>
    </BaseLayout>
  )
}
