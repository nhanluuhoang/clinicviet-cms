import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

const groups = {
  inventory: [
    'get_medicine_stock',
    'get_inventory_alerts',
    'list_inventory_documents',
    'list_stock_issues_example',
    'list_stocktakes_example',
  ],
  consumption: ['get_medicine_consumption'],
  dashboard: ['get_dashboard_summary', 'compare_dashboard_periods'],
} as const

export function QuestionExamples() {
  const { t } = useTranslation()
  const [copyStatus, setCopyStatus] = useState<'copied' | 'failed'>()

  async function copy(question: string) {
    try {
      await navigator.clipboard.writeText(question)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('failed')
    }
  }

  return (
    <section className='space-y-3 text-sm'>
      <h4 className='font-medium'>{t('aiConnector.examples')}</h4>
      <div className='divide-y rounded-lg border'>
        {Object.entries(groups).map(([group, tools]) => (
          <section key={group} className='space-y-2 p-3'>
            <h5 className='font-medium'>
              {t(`aiConnector.exampleGroups.${group}`)}
            </h5>
            <ul className='space-y-2'>
              {tools.map((tool) => {
                const question = t(`aiConnector.toolExamples.${tool}`)
                return (
                  <li
                    key={tool}
                    className='flex flex-wrap items-center justify-between gap-2'
                  >
                    <span className='min-w-0 flex-1'>{question}</span>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      onClick={() => void copy(question)}
                    >
                      {t('aiConnector.copy')}
                    </Button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
      {copyStatus && (
        <p role='status'>{t(`aiConnector.guide.${copyStatus}`)}</p>
      )}
    </section>
  )
}
