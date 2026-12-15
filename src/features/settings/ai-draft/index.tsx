import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { axios } from '@/lib/axios'
import { Button } from '@/components/ui/button'
import { CreateQueueDialog } from '@/features/examination-queue/components/create-queue-dialog'
import { ReceiptMutateDrawer } from '@/features/inventory/components/receipt-mutate-drawer'
import { StockTakeMutateDrawer } from '@/features/inventory/components/stocktake-mutate-drawer'
import { PostsMutateDialog } from '@/features/posts/components/posts-mutate-dialog'
import { ContentSection } from '../components/content-section'

type Draft =
  | { kind: 'queue'; date: string; priority: number }
  | {
      kind: 'receipt'
      date: string
      supplierName: string
      lines: {
        medicineId: string
        medicineLabel: string
        batchNo: string
        expiryDate: string
        qty: number
        unitCost: number
      }[]
    }
  | {
      kind: 'stocktake'
      date: string
      medicine: { id: string; name: string; strength: string }
      counts: { batchId: string; countedQty: number }[]
    }
  | {
      kind: 'post'
      title: string
      category: string
      excerpt: string
      content: string
    }

export function AiDraftReview({ id }: { id?: string }) {
  const { t } = useTranslation()
  const query = useQuery({
    queryKey: ['ai-draft', id],
    queryFn: ({ signal }) =>
      axios.get<never, Draft>(`/ai-drafts/${id}`, { signal }),
    enabled: Boolean(id),
    retry: false,
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
  })

  return (
    <ContentSection
      title={t('aiConnector.draftTitle')}
      desc={t('aiConnector.draftDescription')}
    >
      {!id || query.isError ? (
        <p role='alert'>{t('aiConnector.draftUnavailable')}</p>
      ) : query.data ? (
        <DraftForm key={id} draft={query.data} />
      ) : (
        <p role='status'>{t('aiConnector.loading')}</p>
      )}
    </ContentSection>
  )
}

function DraftForm({ draft }: { draft: Draft }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(true)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  function openList() {
    switch (draft.kind) {
      case 'queue':
        void navigate({ to: '/', search: { queueDate: draft.date } })
        break
      case 'receipt':
      case 'stocktake':
        void navigate({
          to: '/inventory',
          search: { tab: draft.kind === 'receipt' ? 'receipts' : 'stocktakes' },
        })
        break
      case 'post':
        void navigate({ to: '/posts' })
    }
  }
  function onOpenChange(next: boolean) {
    setOpen(next)
    if (!next) openList()
  }

  return (
    <>
      <Button type='button' variant='outline' onClick={() => setOpen(true)}>
        {t('aiConnector.openDraft')}
      </Button>
      {draft.kind === 'queue' && (
        <CreateQueueDialog
          open={open}
          onOpenChange={onOpenChange}
          queueDate={draft.date}
          initialPriority={draft.priority}
          onCreated={() =>
            void queryClient.invalidateQueries({
              queryKey: ['examination-queue'],
            })
          }
        />
      )}
      {draft.kind === 'receipt' && (
        <ReceiptMutateDrawer
          open={open}
          onOpenChange={onOpenChange}
          draft={draft}
        />
      )}
      {draft.kind === 'stocktake' && (
        <StockTakeMutateDrawer
          open={open}
          onOpenChange={onOpenChange}
          draft={draft}
        />
      )}
      {draft.kind === 'post' && (
        <PostsMutateDialog
          open={open}
          onOpenChange={onOpenChange}
          draft={draft}
        />
      )}
    </>
  )
}
