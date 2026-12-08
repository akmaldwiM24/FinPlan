
import { getGoalFunding } from './goalCalculator'

import type {
  Goal,
  GoalPriority,
} from '../types/goal'

import type {
  ProjectionPoint,
} from './projectionCalculator'

export interface GoalTimelineItem {
  goal: Goal
  projectedSaved: number
  completionMonth: number | null
}

const priorityOrder: Record<GoalPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
}

export function calculateGoalTimeline(
  goals: Goal[],
  projectionData: ProjectionPoint[]
) {
  // Sort goals by priority
  const timeline: GoalTimelineItem[] = goals.filter(goal => goal.targetAmount > 0)
    .sort(
      (a, b) =>
        priorityOrder[a.priority] -
        priorityOrder[b.priority]
    )
    .map((goal) => ({
      goal,
      projectedSaved: goal.savedAmount,
      completionMonth:
        goal.savedAmount >= goal.targetAmount
          ? 0
          : null,
    }))

  let totalAllocated = 0
  let totalUnallocated = 0
  let totalAllocationShortfall = 0

  // Simulate each month
  for (const point of projectionData) {
    if (point.month === 0) continue

    let availableSavings = point.actualContribution
    let availableBuffer = point.availableBuffer ?? 0

    for (const item of timeline) {
      // Skip completed goals
      if (item.completionMonth !== null) continue

      const remainingAmount = Math.max(
        0,
        item.goal.targetAmount -
          item.projectedSaved
      )

      const requestedAllocation = Math.min(
        item.goal.monthlyAllocation,
        remainingAmount
      )

      const funding = getGoalFunding(item.goal)
      const fromSavings = Math.min(funding.savings, remainingAmount, availableSavings)
      const fromBuffer = Math.min(funding.buffer, remainingAmount - fromSavings, availableBuffer)
      const contribution = fromSavings + fromBuffer

      item.projectedSaved += contribution
      availableSavings -= fromSavings
      availableBuffer -= fromBuffer

      totalAllocated += contribution

      totalAllocationShortfall +=
        requestedAllocation - contribution

      // Record completion month
      if (
        item.projectedSaved >=
        item.goal.targetAmount
      ) {
        item.completionMonth = point.month
      }
    }

    totalUnallocated += availableSavings
  }

  // Sort completed projections by completion month
  const sortedTimeline = [...timeline].sort(
    (a, b) =>
      (a.completionMonth ?? Infinity) -
      (b.completionMonth ?? Infinity)
  )

  return {
    timeline: sortedTimeline,
    totalAllocated,
    totalUnallocated,
    totalAllocationShortfall,
  }
}
