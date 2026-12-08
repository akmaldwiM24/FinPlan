import i18n from '../i18n'

import type { Goal } from '../types/goal'

export function calculateGoal(goal: Goal) {
  const remainingAmount = Math.max(
    0,
    goal.targetAmount - goal.savedAmount
  )

  const progress =
    goal.targetAmount > 0
      ? Math.min(
          100,
          (goal.savedAmount / goal.targetAmount) * 100
        )
      : 0

  const isCompleted =
    goal.targetAmount > 0 && remainingAmount === 0

  const estimatedMonths = isCompleted
    ? 0
    : goal.monthlyAllocation > 0
      ? Math.ceil(
          remainingAmount / goal.monthlyAllocation
        )
      : null

  return {
    remainingAmount,
    progress,
    isCompleted,
    estimatedMonths,
  }
}

export function getEmergencyFund(goals: Goal[]) {
  return goals.find(goal => goal.category === 'Emergency Fund')
}

export function getGoalFunding(goal: Goal) {
  const buffer = goal.cashBufferAllocation ?? 0
  return { savings: goal.monthlyAllocation - buffer, buffer }
}

export function calculateGoalFundingTotals(goals: Goal[]) {
  return goals.reduce((total, goal) => {
    if (calculateGoal(goal).isCompleted) return total
    const { savings, buffer } = getGoalFunding(goal)
    return { savings: total.savings + savings, buffer: total.buffer + buffer }
  }, { savings: 0, buffer: 0 })
}

export function getEstimatedDate(months: number | null) {
  if (months === null) return i18n.t('Not estimated')
  if (months === 0) return i18n.t('Completed')

  const now = new Date()

  const date = new Date(
    now.getFullYear(),
    now.getMonth() + months,
    1
  )

  return date.toLocaleDateString(i18n.language === 'id' ? 'id-ID' : 'en-US', {
    month: 'long',
    year: 'numeric',
  })
}

export function getMonthsUntil(targetDate: string) {
  if (!targetDate) return null

  const [year, month] = targetDate
    .split('-')
    .map(Number)

  const now = new Date()

  return (
    (year - now.getFullYear()) * 12 +
    (month - 1 - now.getMonth())
  )
}

export function calculateRecommendedAllocation(
  targetAmount: number,
  savedAmount: number,
  targetDate: string
) {
  const months = getMonthsUntil(targetDate)

  if (months === null || months <= 0) return null

  const remaining = Math.max(
    0,
    targetAmount - savedAmount
  )

  return Math.ceil(remaining / months)
}


export function calculateSmartAllocation(
  targetAmount: number,
  savedAmount: number,
  availableSavings: number,
  targetDate: string,
  percentage = 50
) {
  if (
    !Number.isSafeInteger(targetAmount) ||
    targetAmount <= 0 ||
    !Number.isSafeInteger(savedAmount) ||
    savedAmount < 0 ||
    savedAmount > targetAmount
  ) {
    return null
  }

  const remainingAmount = Math.max(
    0,
    targetAmount - savedAmount
  )

  const available = Number.isFinite(availableSavings)
    ? Math.max(0, Math.floor(availableSavings))
    : 0

  const targetMonths = getMonthsUntil(targetDate)

  // Required allocation with a deadline
  const requiredAllocation =
    targetMonths !== null && targetMonths > 0
      ? Math.ceil(remainingAmount / targetMonths)
      : null

  // Allocation without a deadline
  const safePercentage = Math.min(
    100,
    Math.max(0, percentage)
  )

  const flexibleAllocation = Math.round(
    available * safePercentage / 100
  )

  // Keep recommendation within available savings
  const recommendedAllocation = Math.min(
    remainingAmount,
    available,
    requiredAllocation ?? flexibleAllocation
  )

  // Estimated completion
  const estimatedMonths =
    remainingAmount === 0
      ? 0
      : recommendedAllocation > 0
        ? Math.ceil(
            remainingAmount / recommendedAllocation
          )
        : null

  // Fastest possible completion
  const earliestMonths =
    remainingAmount === 0
      ? 0
      : available > 0
        ? Math.ceil(remainingAmount / available)
        : null

  const isDeadlineFeasible =
    requiredAllocation === null ||
    requiredAllocation <= available

  return {
    remainingAmount,
    available,
    targetMonths,
    requiredAllocation,
    recommendedAllocation,
    estimatedMonths,
    earliestMonths,
    isDeadlineFeasible,
  }
}
