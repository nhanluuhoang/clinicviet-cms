import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { AiSettings } from '@/features/settings/ai'

export const Route = createFileRoute('/_authenticated/settings/ai')({
  validateSearch: z.object({
    requestId: z
      .string()
      .regex(/^[A-Za-z0-9_-]{43}$/)
      .optional()
      .catch(undefined),
  }),
  component: AiSettingsRoute,
})

function AiSettingsRoute() {
  const { requestId } = Route.useSearch()
  return <AiSettings requestId={requestId} />
}
