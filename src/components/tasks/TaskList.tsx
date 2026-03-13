import { CheckCircle2, Circle, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { Task, TaskStatus } from '@/types'
import { format } from 'date-fns'

const statusConfig: Record<TaskStatus, { icon: typeof Circle; className: string }> = {
  todo: { icon: Circle, className: 'text-warm-500' },
  in_progress: { icon: Clock, className: 'text-gold-600' },
  done: { icon: CheckCircle2, className: 'text-sage-600' },
}

interface TaskListProps {
  tasks: Task[]
  onToggle?: (task: Task) => void
}

export default function TaskList({ tasks, onToggle }: TaskListProps) {
  return (
    <div className="space-y-2">
      {tasks.map((task) => {
        const config = statusConfig[task.status]
        const StatusIcon = config.icon
        return (
          <div key={task.id} className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-warm-50">
            <button onClick={() => onToggle?.(task)} className="shrink-0">
              <StatusIcon className={`h-4 w-4 ${config.className}`} />
            </button>
            <div className="flex-1 min-w-0">
              <p className={`text-sm ${task.status === 'done' ? 'line-through text-warm-500' : 'text-warm-900'}`}>
                {task.title}
              </p>
            </div>
            {task.due_date && (
              <span className="text-xs text-warm-500">{format(new Date(task.due_date), 'MMM d')}</span>
            )}
            {task.assigned_to && (
              <Badge variant="secondary" className="text-xs">{task.assigned_to}</Badge>
            )}
          </div>
        )
      })}
    </div>
  )
}
