
export type ExpenseFrequency =
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'

export type SavingsMode =
  | 'recommended'
  | 'percentage'
  | 'amount'

export const expenseCategories = ['Food', 'Transport', 'Housing', 'Utilities', 'Health', 'Education', 'Other'] as const
export type ExpenseCategory = (typeof expenseCategories)[number]

export interface IncomeSource {
  id: string
  name: string
  amount: number
}

export interface Expense {
  id: string
  name: string
  amount: number
  frequency: ExpenseFrequency
  category?: ExpenseCategory
  weekdays?: number[]
  daysPerWeek: number
  daysPerMonth: number
}

export type ExpenseTemplate = Pick<
  Expense,
  'name' | 'frequency' | 'daysPerWeek' | 'daysPerMonth' | 'category'
>

export interface FinanceState {
  payday: number
  reserve: number
  setPayday: (day: number) => void
  setReserve: (amount: number) => void
  monthlyIncome: number
  incomeSources: IncomeSource[]
  emergencyMonths: number
  setEmergencyMonths: (months: number) => void
  savingsPercentage: number
  savingsMode: SavingsMode
  weeksPerMonth: number
  expenses: Expense[]



  setSalaryPlan: (
    income: number,
    percentage: number,
    mode: SavingsMode,
    incomeSources?: IncomeSource[]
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
