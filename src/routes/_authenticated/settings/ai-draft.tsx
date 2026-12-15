import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { AiDraftReview } from '@/features/settings/ai-draft'

export const Route = createFileRoute('/_authenticated/settings/ai-draft')({
  validateSearch: z.object({
    id: z
      .string()
      .regex(/^[A-Za-z0-9_-]{43}$/)
      .optional()
      .catch(undefined),
  }),
  component: AiDraftRoute,
})

function AiDraftRoute() {
  const { id } = Route.useSearch()
  return <AiDraftReview id={id} />
}
