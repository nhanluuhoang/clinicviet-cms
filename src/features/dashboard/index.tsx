import { StatisticsPage } from './components/statistics-page'

export function Dashboard() {
  return <StatisticsPage period='day' />
}

export function MonthlyDashboard({ initialMonth }: { initialMonth?: string }) {
  return <StatisticsPage period='month' initialPeriod={initialMonth} />
}
