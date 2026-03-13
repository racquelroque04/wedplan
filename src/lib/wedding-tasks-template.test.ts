import { describe, it, expect } from 'vitest'
import { generateWeddingTasks } from './wedding-tasks-template'

describe('generateWeddingTasks', () => {
  const weddingDate = '2026-12-25'

  it('generates exactly 24 tasks', () => {
    const tasks = generateWeddingTasks(weddingDate)
    expect(tasks).toHaveLength(24)
  })

  it('all tasks have required fields', () => {
    const tasks = generateWeddingTasks(weddingDate)
    for (const task of tasks) {
      expect(task).toHaveProperty('title')
      expect(task).toHaveProperty('due_date')
      expect(task).toHaveProperty('status', 'todo')
      expect(task).toHaveProperty('is_auto_generated', true)
      expect(task.title.length).toBeGreaterThan(0)
    }
  })

  it('due dates are valid date strings (YYYY-MM-DD)', () => {
    const tasks = generateWeddingTasks(weddingDate)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/
    for (const task of tasks) {
      expect(task.due_date).toMatch(dateRegex)
      expect(new Date(task.due_date).toString()).not.toBe('Invalid Date')
    }
  })

  it('12-months-before tasks have earlier due dates than 1-month-before tasks', () => {
    const tasks = generateWeddingTasks(weddingDate)
    const budgetTask = tasks.find(t => t.title === 'Set your wedding budget')!
    const seatingTask = tasks.find(t => t.title === 'Finalize seating chart')!
    expect(new Date(budgetTask.due_date).getTime())
      .toBeLessThan(new Date(seatingTask.due_date).getTime())
  })

  it('wedding rehearsal due date equals wedding date for weeksBefore=0', () => {
    const tasks = generateWeddingTasks(weddingDate)
    const rehearsal = tasks.find(t => t.title === 'Wedding rehearsal')!
    expect(rehearsal.due_date).toBe(weddingDate)
  })

  it('all tasks are marked as auto-generated', () => {
    const tasks = generateWeddingTasks(weddingDate)
    expect(tasks.every(t => t.is_auto_generated)).toBe(true)
  })

  it('all tasks have status "todo"', () => {
    const tasks = generateWeddingTasks(weddingDate)
    expect(tasks.every(t => t.status === 'todo')).toBe(true)
  })

  it('works with different wedding dates', () => {
    const tasks2025 = generateWeddingTasks('2025-06-15')
    const tasks2027 = generateWeddingTasks('2027-03-01')
    expect(tasks2025).toHaveLength(24)
    expect(tasks2027).toHaveLength(24)
    expect(tasks2025[0].due_date).not.toBe(tasks2027[0].due_date)
  })
})
