import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import type { Task, TaskStatus } from '@/types'

const statuses: TaskStatus[] = ['todo', 'in_progress', 'done']

const statusLabels: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
}

interface FormValues {
  title: string
  due_date: string | null
  status: string
  assigned_to: string | null
  is_auto_generated: boolean
}

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  due_date: z.string().nullable().optional(),
  status: z.string().min(1),
  assigned_to: z.string().nullable().optional(),
  is_auto_generated: z.boolean(),
})

interface TaskFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task?: Task | null
  onSubmit: (data: Omit<Task, 'id' | 'wedding_id' | 'created_at'>) => void
}

export default function TaskForm({ open, onOpenChange, task, onSubmit }: TaskFormProps) {
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema) as never,
    defaultValues: { title: '', due_date: null, status: 'todo', assigned_to: null, is_auto_generated: false },
  })

  useEffect(() => {
    if (task) {
      reset({
        title: task.title,
        due_date: task.due_date,
        status: task.status,
        assigned_to: task.assigned_to,
        is_auto_generated: task.is_auto_generated,
      })
    } else {
      reset({ title: '', due_date: null, status: 'todo', assigned_to: null, is_auto_generated: false })
    }
  }, [task, reset])

  const onFormSubmit = (data: FormValues) => {
    onSubmit(data as Omit<Task, 'id' | 'wedding_id' | 'created_at'>)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{task ? 'Edit Task' : 'Add Task'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="title">Title *</Label>
            <Input id="title" {...register('title')} />
            {errors.title && <p className="mt-1 text-xs text-destructive">{errors.title.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="due_date">Due Date</Label>
              <Input id="due_date" type="date" {...register('due_date')} />
            </div>
            <div>
              <Label>Status</Label>
              <Select defaultValue={task?.status ?? 'todo'} onValueChange={(v) => v && setValue('status', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {statuses.map((s) => <SelectItem key={s} value={s}>{statusLabels[s]}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="assigned_to">Assigned To</Label>
            <Input id="assigned_to" placeholder="e.g. Sarah" {...register('assigned_to')} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{task ? 'Save' : 'Add Task'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
