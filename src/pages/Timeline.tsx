import { useState } from 'react'
import { Plus, CalendarCheck, CheckCircle2, Circle, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { useTasks } from '@/hooks/useTasks'
import TaskForm from '@/components/tasks/TaskForm'
import type { Task, TaskStatus } from '@/types'
import { format, isPast, isToday } from 'date-fns'
import { toast } from 'sonner'

const statusConfig: Record<TaskStatus, { label: string; icon: typeof Circle; className: string }> = {
  todo: { label: 'To Do', icon: Circle, className: 'text-warm-500' },
  in_progress: { label: 'In Progress', icon: Clock, className: 'text-gold-600' },
  done: { label: 'Done', icon: CheckCircle2, className: 'text-sage-600' },
}

export default function Timeline() {
  const { tasks, isLoading, addTask, updateTask, deleteTask } = useTasks()
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const handleSubmit = async (data: Omit<Task, 'id' | 'wedding_id' | 'created_at'>) => {
    try {
      if (editingTask) {
        await updateTask({ id: editingTask.id, ...data })
        toast.success('Task updated')
      } else {
        await addTask(data)
        toast.success('Task added')
      }
      setFormOpen(false)
      setEditingTask(null)
    } catch {
      toast.error('Something went wrong')
    }
  }

  const handleStatusToggle = async (task: Task) => {
    const next: TaskStatus = task.status === 'done' ? 'todo' : task.status === 'todo' ? 'in_progress' : 'done'
    await updateTask({ id: task.id, status: next })
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteTask(id)
      toast.success('Task deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  if (isLoading) {
    return <div className="flex items-center justify-center py-12 text-warm-500">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-warm-900">Timeline</h1>
          <p className="text-sm text-warm-500">
            {tasks.filter((t) => t.status === 'done').length} of {tasks.length} tasks completed
          </p>
        </div>
        <Button onClick={() => { setEditingTask(null); setFormOpen(true) }}>
          <Plus className="mr-2 h-4 w-4" />
          Add Task
        </Button>
      </div>

      <div className="space-y-3">
        {tasks.length === 0 ? (
          <Card className="rounded-xl shadow-sm">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <CalendarCheck className="mb-3 h-10 w-10 text-warm-300" />
              <p className="text-sm text-warm-500">No tasks yet. Add your first task to get started.</p>
            </CardContent>
          </Card>
        ) : (
          tasks.map((task) => {
            const config = statusConfig[task.status]
            const StatusIcon = config.icon
            const overdue = task.due_date && isPast(new Date(task.due_date)) && !isToday(new Date(task.due_date)) && task.status !== 'done'

            return (
              <Card key={task.id} className="rounded-xl shadow-sm">
                <CardContent className="flex items-center gap-4 py-3">
                  <button onClick={() => handleStatusToggle(task)} className="shrink-0">
                    <StatusIcon className={`h-5 w-5 ${config.className}`} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${task.status === 'done' ? 'line-through text-warm-500' : 'text-warm-900'}`}>
                      {task.title}
                    </p>
                    {task.due_date && (
                      <p className={`text-xs ${overdue ? 'text-destructive' : 'text-warm-500'}`}>
                        {format(new Date(task.due_date), 'MMM d, yyyy')}
                        {overdue && ' — overdue'}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {task.assigned_to && (
                      <Badge variant="secondary" className="text-xs">{task.assigned_to}</Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { setEditingTask(task); setFormOpen(true) }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(task.id)}
                      className="text-destructive"
                    >
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      <TaskForm
        open={formOpen}
        onOpenChange={(open) => { setFormOpen(open); if (!open) setEditingTask(null) }}
        task={editingTask}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
