import { CalendarCheck, Circle, CircleDot } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { useTasks } from '@/hooks/useTasks'
import type { Task } from '@/types'

function StatusIcon({ status }: { status: Task['status'] }) {
  if (status === 'in_progress') {
    return <CircleDot className="h-4 w-4 text-gold-500 shrink-0" />
  }
  return <Circle className="h-4 w-4 text-warm-200 shrink-0" />
}

function formatDueDate(dateStr: string | null): string {
  if (!dateStr) return 'No date'
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function UpcomingTasksCard() {
  const { tasks } = useTasks()

  const upcoming = (tasks ?? [])
    .filter((t) => t.status !== 'done')
    .sort((a, b) => {
      if (!a.due_date) return 1
      if (!b.due_date) return -1
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
    })
    .slice(0, 5)

  return (
    <Card className="rounded-xl shadow-sm bg-warm-50">
      <CardHeader>
        <CardTitle className="font-serif flex items-center gap-2 text-warm-900">
          <CalendarCheck className="h-5 w-5 text-primary-500" />
          Upcoming Tasks
        </CardTitle>
      </CardHeader>
      <CardContent>
        {upcoming.length === 0 ? (
          <p className="text-sm text-warm-500">No upcoming tasks</p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {upcoming.map((task) => (
              <li key={task.id} className="flex items-start gap-2.5">
                <div className="mt-0.5">
                  <StatusIcon status={task.status} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-medium text-warm-900 truncate">
                    {task.title}
                  </span>
                  <span className="text-xs text-warm-500">
                    {formatDueDate(task.due_date)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
