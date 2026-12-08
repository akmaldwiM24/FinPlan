
export type GoalPriority = 'high' | 'medium' | 'low'

export interface Goal {
  id: string
  name: string
  category: string
  targetAmount: number
  savedAmount: number
  monthlyAllocation: number
  cashBufferAllocation?: number
  priority: GoalPriority
  targetDate: string
}

export type GoalInput = Omit<Goal, 'id'>

type EmergencyFundUpdate = Partial<Pick<Goal, 'savedAmount' | 'targetAmount'>> & {
  clearRecurring?: boolean
}

export interface GoalState {
  goals: Goal[]

  addGoal: (goal: GoalInput) => string | null

  saveEmergencyFund: (updates: EmergencyFundUpdate) => string | null
  recordUnexpectedFundChange: (change: number) => string | null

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
