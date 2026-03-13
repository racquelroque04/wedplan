import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { CalendarIcon, Heart } from 'lucide-react'
import { toast } from 'sonner'

import { cn } from '@/lib/utils'
import { useWedding } from '@/hooks/useWedding'
import { generateWeddingTasks } from '@/lib/wedding-tasks-template'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

const createWeddingSchema = z.object({
  name: z.string().min(2, 'Wedding name must be at least 2 characters'),
  weddingDate: z.date({ error: 'Please select a wedding date' }),
  location: z.string().optional(),
})

type CreateWeddingFormValues = z.infer<typeof createWeddingSchema>

export default function CreateWedding() {
  const navigate = useNavigate()
  const { createWedding, isCreating } = useWedding()
  const [isDateOpen, setIsDateOpen] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateWeddingFormValues>({
    resolver: zodResolver(createWeddingSchema),
    defaultValues: {
      name: '',
      location: '',
    },
  })

  async function onSubmit(values: CreateWeddingFormValues) {
    try {
      const dateString = format(values.weddingDate, 'yyyy-MM-dd')

      const wedding = await createWedding({
        name: values.name,
        wedding_date: dateString,
        location: values.location || undefined,
      })

      const tasks = generateWeddingTasks(dateString)
      const tasksWithWeddingId = tasks.map((task) => ({
        ...task,
        wedding_id: wedding.id,
      }))

      const { error: tasksError } = await supabase
        .from('tasks')
        .insert(tasksWithWeddingId)

      if (tasksError) {
        console.error('Failed to insert tasks:', tasksError)
        toast.error('Wedding created but some tasks could not be generated')
      } else {
        toast.success('Wedding created with your planning checklist!')
      }

      navigate('/dashboard')
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to create wedding'
      )
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-warm-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10">
            <Heart className="size-6 text-primary" />
          </div>
          <CardTitle className="font-serif text-2xl">
            Plan your wedding
          </CardTitle>
          <CardDescription>
            Tell us about your big day to get started
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Wedding name</Label>
              <Input
                id="name"
                type="text"
                placeholder="e.g. Sarah & James's Wedding"
                {...register('name')}
              />
              {errors.name && (
                <p className="text-sm text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label>Wedding date</Label>
              <Controller
                name="weddingDate"
                control={control}
                render={({ field }) => (
                  <Popover open={isDateOpen} onOpenChange={setIsDateOpen}>
                    <PopoverTrigger
                      className={cn(
                        'flex h-9 w-full items-center justify-between rounded-lg border border-input bg-background px-3 text-sm ring-offset-background',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      {field.value
                        ? format(field.value, 'PPP')
                        : 'Pick a date'}
                      <CalendarIcon className="size-4 text-muted-foreground" />
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        defaultMonth={field.value || new Date()}
                        onSelect={(date) => {
                          field.onChange(date)
                          setIsDateOpen(false)
                        }}
                        disabled={(date) => date < new Date()}
                        captionLayout="dropdown"
                        startMonth={new Date()}
                        endMonth={new Date(new Date().getFullYear() + 5, 11)}
                      />
                    </PopoverContent>
                  </Popover>
                )}
              />
              {errors.weddingDate && (
                <p className="text-sm text-destructive">
                  {errors.weddingDate.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="location">
                Location{' '}
                <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="location"
                type="text"
                placeholder="e.g. The Grand Ballroom, New York"
                {...register('location')}
              />
            </div>

            <Button type="submit" className="w-full" disabled={isCreating}>
              {isCreating ? 'Creating your wedding...' : 'Get started'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
