import { useWedding } from '@/hooks/useWedding'
import CountdownCard from '@/components/dashboard/CountdownCard'
import RSVPSummaryCard from '@/components/dashboard/RSVPSummaryCard'
import BudgetOverviewCard from '@/components/dashboard/BudgetOverviewCard'
import SupplierStatusCard from '@/components/dashboard/SupplierStatusCard'
import UpcomingTasksCard from '@/components/dashboard/UpcomingTasksCard'

export default function Dashboard() {
  const { wedding, isLoading } = useWedding()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-warm-500">Loading your dashboard...</p>
      </div>
    )
  }

  if (!wedding) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-warm-500">No wedding found. Create one to get started.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-warm-900">
          {wedding.name}
        </h1>
        <p className="text-sm text-warm-500 mt-1">
          Your wedding at a glance
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <CountdownCard weddingDate={wedding.wedding_date} />
        <RSVPSummaryCard />
        <BudgetOverviewCard />
        <SupplierStatusCard />
        <UpcomingTasksCard />
      </div>
    </div>
  )
}
