import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { MonthlyDashboard } from '@/features/dashboard'

export const Route = createFileRoute('/_authenticated/monthly-statistics/')({
  validateSearch: z.object({
    month: z
      .string()
      .regex(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/)
      .optional()
      .catch(undefined),
  }),
  component: MonthlyStatisticsRoute,
})

function MonthlyStatisticsRoute() {
  const { month } = Route.useSearch()
  return <MonthlyDashboard key={month} initialMonth={month} />
}
