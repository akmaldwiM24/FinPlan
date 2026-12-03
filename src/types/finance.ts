
export type ExpenseFrequency =
  | 'daily'
  | 'weekly'
  | 'monthly'

export type SavingsMode =
  | 'recommended'
  | 'percentage'
  | 'amount'

export interface Expense {
  id: string
  name: string
  amount: number
  frequency: ExpenseFrequency
  daysPerWeek: number
  daysPerMonth: number
}

export type ExpenseTemplate = Pick<
  Expense,
  'name' | 'frequency' | 'daysPerWeek' | 'daysPerMonth'
>

export interface FinanceState {
  monthlyIncome: number
  savingsPercentage: number
  savingsMode: SavingsMode
  weeksPerMonth: number
  expenses: Expense[]



  setSalaryPlan: (
    income: number,
    percentage: number,
    mode: SavingsMode
  ) => void

  setMonthlyIncome: (income: number) => void

  setSavingsPercentage: (percentage: number) => void

  setWeeksPerMonth: (weeks: number) => void

  addExpense: () => void
  addExpenseTemplates: (
    templates: ExpenseTemplate[]
  ) => void

  removeExpense: (id: string) => void

  updateExpense: (
    id: string,
    updates: Partial<Omit<Expense, 'id'>>
  ) => void
}
