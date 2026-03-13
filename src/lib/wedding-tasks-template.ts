import { subMonths, subWeeks } from 'date-fns'

interface TaskTemplate {
  title: string
  monthsBefore: number
  weeksBefore?: number
}

const TASK_TEMPLATES: TaskTemplate[] = [
  { title: 'Set your wedding budget', monthsBefore: 12 },
  { title: 'Create your guest list draft', monthsBefore: 12 },
  { title: 'Book your venue', monthsBefore: 12 },
  { title: 'Book your photographer', monthsBefore: 9 },
  { title: 'Book your caterer', monthsBefore: 9 },
  { title: 'Choose your wedding party', monthsBefore: 9 },
  { title: 'Book your music/DJ', monthsBefore: 8 },
  { title: 'Shop for wedding attire', monthsBefore: 8 },
  { title: 'Book your florist', monthsBefore: 7 },
  { title: 'Book hair and makeup artist', monthsBefore: 6 },
  { title: 'Order wedding invitations', monthsBefore: 6 },
  { title: 'Plan honeymoon', monthsBefore: 6 },
  { title: 'Book transportation', monthsBefore: 5 },
  { title: 'Schedule dress fitting', monthsBefore: 4 },
  { title: 'Send wedding invitations', monthsBefore: 3 },
  { title: 'Order wedding cake', monthsBefore: 3 },
  { title: 'Plan rehearsal dinner', monthsBefore: 2 },
  { title: 'Finalize seating chart', monthsBefore: 1 },
  { title: 'Confirm all vendor details', monthsBefore: 1 },
  { title: 'Final dress fitting', monthsBefore: 1 },
  { title: 'Get marriage license', monthsBefore: 1 },
  { title: 'Final vendor confirmations', monthsBefore: 0, weeksBefore: 1 },
  { title: 'Prepare day-of emergency kit', monthsBefore: 0, weeksBefore: 1 },
  { title: 'Wedding rehearsal', monthsBefore: 0, weeksBefore: 0 },
]

export function generateWeddingTasks(weddingDate: string) {
  const date = new Date(weddingDate)

  return TASK_TEMPLATES.map((template) => {
    let dueDate: Date

    if (template.weeksBefore !== undefined && template.monthsBefore === 0) {
      dueDate = subWeeks(date, template.weeksBefore)
    } else {
      dueDate = subMonths(date, template.monthsBefore)
    }

    return {
      title: template.title,
      due_date: dueDate.toISOString().split('T')[0],
      status: 'todo' as const,
      is_auto_generated: true,
    }
  })
}
