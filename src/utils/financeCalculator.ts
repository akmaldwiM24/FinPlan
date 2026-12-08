
import type { Expense, IncomeSource } from '../types/finance'

export function sumIncomeSources(sources: IncomeSource[]) {
  return sources.reduce((total, source) => total + source.amount, 0)
}

export function payPeriod(payday: number, today = new Date()) {
  const year = today.getFullYear()
  const month = today.getMonth()
  const boundary = (offset: number) => {
    const last = new Date(year, month + offset + 1, 0).getDate()
    return new Date(year, month + offset, Math.min(payday, last))
  }
  const offset = today < boundary(0) ? -1 : 0
  const start = boundary(offset)
  const next = boundary(offset + 1)
  const end = new Date(next)
  end.setDate(end.getDate() - 1)
  const counts = Array<number>(7).fill(0)
  for (const date = new Date(start); date < next; date.setDate(date.getDate() + 1)) {
    counts[date.getDay()]++
  }
  return { start, end, counts }
}

export function calculateExpense(
  expense: Expense,
  weeksPerMonth: number,
  period?: ReturnType<typeof payPeriod>
) {
  let weekly = 0
  let monthly = 0

  switch (expense.frequency) {
    case 'daily':
      weekly = expense.amount * expense.daysPerWeek
      monthly = expense.amount * expense.daysPerMonth
      break

    case 'weekly':
      weekly = expense.amount
      monthly = expense.amount * weeksPerMonth
      break

    case 'monthly':
      weekly = expense.amount / weeksPerMonth
      monthly = expense.amount
      break
    case 'yearly':
      monthly = expense.amount / 12
      weekly = monthly / weeksPerMonth
      break
  }

  if (period && (expense.frequency === 'daily' || expense.frequency === 'weekly') && expense.weekdays?.length) {
    const occurrences = expense.weekdays.reduce((sum, day) => sum + period.counts[day], 0)
    monthly = expense.amount * occurrences
    weekly = expense.amount * expense.weekdays.length
  }

  return {
    weekly: Math.round(weekly),
    monthly: Math.round(monthly),
  }
}

export function calculateFinance(
  monthlyIncome: number,
  savingsPercentage: number,
  expenses: Expense[],
  weeksPerMonth: number,
  period?: ReturnType<typeof payPeriod>,
  reserve = 0
) {
  const plannedSavings = Math.round(
    monthlyIncome * savingsPercentage / 100
  )

  const livingBudget =
    monthlyIncome - plannedSavings

  const totalExpenses = expenses.reduce(
    (total, expense) =>
      total + calculateExpense(
        expense,
        weeksPerMonth, period
      ).monthly,
    0
  )

  const remainingBudget =
    livingBudget - totalExpenses - reserve

  return {
    savingsCapacity: Math.max(0, monthlyIncome - totalExpenses - reserve),
    availableBuffer: Math.min(reserve, Math.max(0, monthlyIncome - totalExpenses)),
    plannedSavings,
    livingBudget,
    totalExpenses,
    remainingBudget,
  }
}

export function calendarDay(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
}

export function calculateSpendingLimit(
  balance: number,
  unpaidBills: number,
  reserve: number,
  daysLeft: number
) {
  const remaining = balance - unpaidBills - reserve
  const available = Math.max(0, remaining)

  return {
    available,
    daily: Math.floor(available / Math.max(1, daysLeft)),
    shortfall: Math.max(0, -remaining),
  }
}
