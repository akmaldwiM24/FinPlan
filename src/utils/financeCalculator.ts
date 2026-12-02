
import type { Expense } from '../types/finance'

export function calculateExpense(
  expense: Expense,
  weeksPerMonth: number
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
  weeksPerMonth: number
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
        weeksPerMonth
      ).monthly,
    0
  )

  const remainingBudget =
    livingBudget - totalExpenses

  return {
    plannedSavings,
    livingBudget,
    totalExpenses,
    remainingBudget,
  }
}
