import { useTranslation } from 'react-i18next'
import { formatBytes } from '@/lib/utils'
import type { TenantData } from './api'

export function StorageUsage({ tenant }: { tenant: TenantData }) {
  const { t } = useTranslation()

  const { storage } = tenant
  const usedBytes = storage.usedBytes
  const groups = [
    {
      label: t('messages.image'),
      bytes: storage.imagesBytes,
      color: 'bg-sky-500',
    },
    { label: 'PDF', bytes: storage.pdfsBytes, color: 'bg-amber-500' },
    { label: 'Video', bytes: storage.videosBytes, color: 'bg-violet-500' },
  ]

  return (
    <section className='space-y-3 border-t pt-6'>
      <h3 className='font-semibold'>{t('messages.storage')}</h3>
      <p className='text-sm'>
        {t('messages.used')} {formatBytes(usedBytes)}
      </p>
      <div className='flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground'>
        {groups.map((group) => (
          <span key={group.label} className='inline-flex items-center gap-1.5'>
            <span className={`size-2.5 rounded-sm ${group.color}`} />
            {group.label}: {formatBytes(group.bytes)}
          </span>
        ))}
      </div>
      {storage.unmeasuredFiles > 0 && (
        <p className='text-sm text-muted-foreground'>
          {storage.unmeasuredFiles}{' '}
          {t('messages.olderFilesHaveNoSizeInformationAndAreNotInclud')}
        </p>
      )}
    </section>
  )
}
