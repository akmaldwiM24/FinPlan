
export type GoalPriority = 'high' | 'medium' | 'low'

export interface Goal {
  id: string
  name: string
  category: string
  targetAmount: number
  savedAmount: number
  monthlyAllocation: number
  priority: GoalPriority
  targetDate: string
}

export type GoalInput = Omit<Goal, 'id'>

export interface GoalState {
  goals: Goal[]

  addGoal: (goal: GoalInput) => string | null

  updateGoal: (
    id: string,
    goal: GoalInput
  ) => string | null

  removeGoal: (id: string) => void

  addSavings: (
    id: string,
    amount: number
  ) => string | null
}
