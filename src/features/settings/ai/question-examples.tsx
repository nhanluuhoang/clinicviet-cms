import { ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'

const groups = {
  queueReminders: [
    'get_today_queue',
    'get_queue_summary',
    'list_queue_entries',
    'get_reminder_summary',
    'list_reminders',
    'prepare_reminder_message',
    'prepare_create_queue_entry',
    'create_queue_entry',
  ],
  patients: [
    'list_patients',
    'get_patient',
    'get_patient_history',
    'prepare_create_patient',
    'create_patient',
    'prepare_create_medical_history',
    'create_medical_history',
  ],
  billingReports: [
    'list_invoices',
    'get_invoice_summary',
    'get_monthly_statistics',
    'compare_monthly_statistics',
    'get_yearly_statistics',
  ],
  inventoryCatalogs: [
    'list_medicines',
    'get_medicine_stock',
    'list_stock_batches',
    'list_inventory_documents',
    'list_diagnoses',
    'list_medicine_instructions',
    'list_prescription_templates',
    'list_master_data',
    'prepare_create_medicine',
    'create_medicine',
    'prepare_create_goods_receipt',
    'create_goods_receipt',
    'prepare_create_goods_issue',
    'create_goods_issue',
    'prepare_create_stocktake',
    'create_stocktake',
    'prepare_create_diagnosis',
    'create_diagnosis',
    'prepare_create_medicine_instruction',
    'create_medicine_instruction',
    'prepare_create_prescription_template',
    'create_prescription_template',
    'prepare_create_master_data',
    'create_master_data',
  ],
  clinicWebsite: [
    'get_clinic_days_off',
    'get_clinic_profile',
    'list_clinic_staff',
    'get_website_config',
    'list_website_posts',
    'get_website_post',
    'prepare_create_staff',
    'create_staff',
    'prepare_create_referral',
    'create_referral',
    'prepare_create_website_post',
    'create_website_post',
  ],
  helpNavigation: [
    'get_cms_help',
    'open_cms_list',
    'list_support_requests',
    'prepare_create_support_request',
    'create_support_request',
  ],
} as const

type Tool = (typeof groups)[keyof typeof groups][number]
type Requirement =
  | 'clinicalConsent'
  | 'clinicalAdmin'
  | 'clinicalAdminPaid'
  | 'admin'
  | 'adminPaid'
  | 'adminPro'

const requirements: Partial<Record<Tool, Requirement>> = {
  list_patients: 'clinicalConsent',
  get_patient: 'clinicalConsent',
  get_patient_history: 'clinicalConsent',
  list_reminders: 'clinicalConsent',
  get_invoice_summary: 'clinicalAdmin',
  get_monthly_statistics: 'clinicalAdmin',
  compare_monthly_statistics: 'clinicalAdmin',
  get_yearly_statistics: 'clinicalAdmin',
  list_prescription_templates: 'clinicalAdmin',
  list_master_data: 'clinicalAdmin',
  get_clinic_days_off: 'clinicalAdminPaid',
  get_clinic_profile: 'admin',
  list_clinic_staff: 'adminPaid',
  get_website_config: 'adminPro',
  list_website_posts: 'adminPro',
  get_website_post: 'adminPro',
}

export function QuestionExamples() {
  const { t } = useTranslation()

  return (
    <section className='space-y-3 text-sm'>
      <h4 className='font-medium'>{t('aiConnector.examples')}</h4>
      <div className='divide-y rounded-lg border'>
        {Object.entries(groups).map(([group, tools], index) => (
          <details key={group} open={index === 0} className='group'>
            <summary className='flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-medium focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden'>
              {t(`aiConnector.exampleGroups.${group}`)}
              <ChevronDown
                aria-hidden='true'
                className='size-4 shrink-0 group-open:rotate-180'
              />
            </summary>
            <ul className='space-y-3 px-4 pb-4'>
              {tools.map((tool) => {
                const requirement =
                  tool.startsWith('prepare_create_') ||
                  tool.startsWith('create_')
                    ? 'writeConsent'
                    : requirements[tool]
                return (
                  <li
                    key={tool}
                    className='flex flex-wrap items-baseline gap-x-2 gap-y-1'
                  >
                    <span>{t(`aiConnector.toolExamples.${tool}`)}</span>
                    {requirement && (
                      <Badge
                        variant='outline'
                        className='h-auto whitespace-normal text-muted-foreground'
                      >
                        {t(`aiConnector.exampleRequirements.${requirement}`)}
                      </Badge>
                    )}
                  </li>
                )
              })}
            </ul>
          </details>
        ))}
      </div>
    </section>
  )
}
