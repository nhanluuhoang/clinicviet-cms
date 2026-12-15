import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { ExaminationQueue } from '@/features/examination-queue'

export const Route = createFileRoute('/_authenticated/')({
  validateSearch: z.object({
    queueDate: z.iso.date().optional().catch(undefined),
  }),
  component: QueueRoute,
})

function QueueRoute() {
  const { queueDate } = Route.useSearch()
  return <ExaminationQueue key={queueDate} initialDate={queueDate} />
}
