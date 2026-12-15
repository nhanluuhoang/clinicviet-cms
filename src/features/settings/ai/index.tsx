import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { axios } from '@/lib/axios'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { ContentSection } from '../components/content-section'
import { QuestionExamples } from './question-examples'

type Provider = 'chatgpt' | 'claude'
type Connection = { provider: Provider; available: boolean; connected: boolean }
type Connections = { url: string | null; connections: Connection[] }
type Consent = {
  provider: Provider
  clinicName: string
  writeAllowed?: boolean
}

const providerNames = { chatgpt: 'ChatGPT', claude: 'Claude' }
const connectionsKey = ['ai-assistant', 'connections'] as const

export function AiSettings({ requestId }: { requestId?: string }) {
  const { t } = useTranslation()
  return (
    <ContentSection
      title={t('aiConnector.title')}
      desc={t(
        requestId ? 'aiConnector.consentDescription' : 'aiConnector.description'
      )}
    >
      {requestId ? (
        <ConsentPanel key={requestId} requestId={requestId} />
      ) : (
        <ConnectionsPanel />
      )}
    </ContentSection>
  )
}

function ConnectionsPanel() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [copyStatus, setCopyStatus] = useState<'copied' | 'failed'>()
  const connections = useQuery({
    queryKey: connectionsKey,
    queryFn: ({ signal }) =>
      axios.get<never, Connections>('/ai-assistant/connections', { signal }),
    retry: false,
  })
  const disconnect = useMutation({
    mutationFn: (provider: Provider) =>
      axios.post('/ai-assistant/disconnect', { provider }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: connectionsKey }),
  })

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('failed')
    }
  }

  if (connections.isPending)
    return <p role='status'>{t('aiConnector.loading')}</p>
  if (connections.isError) {
    return (
      <Button variant='outline' onClick={() => void connections.refetch()}>
        {t('aiConnector.retry')}
      </Button>
    )
  }

  const { url, connections: items } = connections.data
  if (!url) return <p>{t('aiConnector.disabled')}</p>

  return (
    <div className='space-y-5'>
      <div className='space-y-2'>
        <label htmlFor='mcp-url' className='text-sm font-medium'>
          {t('aiConnector.url')}
        </label>
        <div className='flex gap-2'>
          <Input
            id='mcp-url'
            value={url}
            readOnly
            onFocus={(event) => event.target.select()}
          />
          <Button
            type='button'
            variant='outline'
            onClick={() => void copy(url)}
          >
            {t('aiConnector.copy')}
          </Button>
        </div>
        {copyStatus && (
          <p role='status' className='text-sm'>
            {t(`aiConnector.${copyStatus}`)}
          </p>
        )}
      </div>
      {items.map(({ provider, connected, available }) => (
        <section key={provider} className='space-y-2 rounded-lg border p-4'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <h4 className='font-medium'>{providerNames[provider]}</h4>
            <span className='text-sm text-muted-foreground'>
              {t(
                connected ? 'aiConnector.connected' : 'aiConnector.disconnected'
              )}
            </span>
          </div>
          {available && (
            <p className='text-sm'>{t(`aiConnector.setup.${provider}`)}</p>
          )}
          {connected && (
            <Button
              variant='outline'
              size='sm'
              disabled={disconnect.isPending}
              onClick={() => disconnect.mutate(provider)}
            >
              {t('aiConnector.disconnect')}
            </Button>
          )}
        </section>
      ))}
      <QuestionExamples />
    </div>
  )
}

function ConsentPanel({ requestId }: { requestId: string }) {
  const { t } = useTranslation()
  const [clinicalData, setClinicalData] = useState(false)
  const [writeData, setWriteData] = useState(false)
  const details = useQuery({
    queryKey: ['ai-assistant', 'consent', requestId],
    queryFn: ({ signal }) =>
      axios.get<never, Consent>('/ai-assistant/consent', {
        params: { requestId },
        signal,
      }),
    retry: false,
  })
  const consent = useMutation({
    mutationFn: (approve: boolean) =>
      axios.post<never, { redirectUrl: string }>('/ai-assistant/consent', {
        requestId,
        approve,
        clinicalData: approve && clinicalData,
        writeData: approve && writeData,
      }),
    onSuccess: ({ redirectUrl }) => window.location.assign(redirectUrl),
  })

  if (details.isPending) return <p role='status'>{t('aiConnector.loading')}</p>
  if (details.isError) {
    return (
      <div className='space-y-3'>
        <p role='alert'>{t('aiConnector.consentError')}</p>
        <Button asChild variant='outline'>
          <Link to='/settings/ai'>{t('aiConnector.back')}</Link>
        </Button>
      </div>
    )
  }

  return (
    <section className='space-y-4 rounded-lg border p-4'>
      <h4 className='font-medium'>
        {t('aiConnector.authorizeFor', {
          provider: providerNames[details.data.provider],
          clinic: details.data.clinicName,
        })}
      </h4>
      <ul className='list-disc space-y-1 ps-5 text-sm'>
        <li>{t('aiConnector.queuePermission')}</li>
        <li>{t('aiConnector.helpPermission')}</li>
        <li>{t('aiConnector.reportingPermission')}</li>
      </ul>
      <label className='flex items-start gap-3 rounded-md border p-3 text-sm'>
        <Checkbox
          checked={clinicalData}
          onCheckedChange={(checked) => setClinicalData(checked === true)}
          disabled={consent.isPending || consent.isSuccess}
          className='mt-0.5'
        />
        <span>
          <span className='block font-medium'>
            {t('aiConnector.clinicalPermission')}
          </span>
          <span className='text-muted-foreground'>
            {t('aiConnector.clinicalPermissionDescription')}
          </span>
        </span>
      </label>
      {details.data.writeAllowed && (
        <label className='flex items-start gap-3 rounded-md border p-3 text-sm'>
          <Checkbox
            checked={writeData}
            onCheckedChange={(checked) => setWriteData(checked === true)}
            disabled={consent.isPending || consent.isSuccess}
            className='mt-0.5'
          />
          <span>
            <span className='block font-medium'>
              {t('aiConnector.writePermission')}
            </span>
            <span className='text-muted-foreground'>
              {t('aiConnector.writePermissionDescription')}
            </span>
          </span>
        </label>
      )}
      <div className='flex flex-wrap gap-2'>
        <Button
          onClick={() => consent.mutate(true)}
          disabled={consent.isPending || consent.isSuccess}
        >
          {t('aiConnector.approve')}
        </Button>
        <Button
          variant='outline'
          onClick={() => consent.mutate(false)}
          disabled={consent.isPending || consent.isSuccess}
        >
          {t('aiConnector.deny')}
        </Button>
      </div>
    </section>
  )
}
