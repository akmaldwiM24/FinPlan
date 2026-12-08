
export interface ProjectionSettings {
  initialBalance: number
  monthlyIncome: number
  monthlyExpenses: number
  monthlyBuffer?: number
  savingsPercentage: number
  annualSalaryGrowth: number
  annualExpenseGrowth: number
  months: number
}

export interface ProjectionPoint {
  month: number
  income: number
  expenses: number
  plannedSavings: number
  actualContribution: number
  availableBuffer?: number
  balance: number
  deficit: number
}

export function calculateProjection(
  settings: ProjectionSettings
) {
  const totalMonths = settings.months
  const buffer = Math.min(settings.monthlyExpenses, settings.monthlyBuffer ?? 0)

  let balance = settings.initialBalance
  let totalContribution = 0
  let totalDeficit = 0
  let totalSavingsShortfall = 0

  const data: ProjectionPoint[] = [
    {
      month: 0,
      income: 0,
      expenses: 0,
      plannedSavings: 0,
      actualContribution: 0,
      balance,
      deficit: 0,
    },
  ]

  for (
    let month = 1;
    month <= totalMonths;
    month++
  ) {
    const yearIndex = Math.floor((month - 1) / 12)

    // Adjust income annually
    const income = Math.round(
      settings.monthlyIncome *
        Math.pow(
          1 + settings.annualSalaryGrowth / 100,
          yearIndex
        )
    )

    // Adjust expenses annually
    const expenses = Math.round(
      (settings.monthlyExpenses - buffer) *
        Math.pow(1 + settings.annualExpenseGrowth / 100, yearIndex)
    ) + buffer

    // Monthly savings target
    const plannedSavings = Math.round(
      income * settings.savingsPercentage / 100
    )

    // Available saving capacity
    const availableSavings = Math.max(
      0,
      income - expenses
    )

    // Feasible savings contribution
    const actualContribution = Math.min(
      plannedSavings,
      availableSavings
    )

    const deficit = Math.max(
      0,
      expenses - income
    )

    balance += actualContribution

    totalContribution += actualContribution
    totalDeficit += deficit

    totalSavingsShortfall +=
      plannedSavings - actualContribution

    data.push({
      month,
      income,
      expenses,
      plannedSavings,
      actualContribution,
      availableBuffer: Math.min(buffer, Math.max(0, income - (expenses - buffer))),
      balance,
      deficit,
    })
  }

  return {
    data,
    finalBalance: balance,
    totalContribution,
    totalDeficit,
    totalSavingsShortfall,
    totalMonths,
  }
}

export function calculateMilestones(
  data: ProjectionPoint[]
) {
  const targets = [
    10000000,
    25000000,
    50000000,
    100000000,
    250000000,
    500000000,
  ]

  return targets.map((target) => {
    const reached = data.find(
      (point) => point.balance >= target
    )

    return {
      target,
      reached: reached !== undefined,
      month: reached?.month ?? null,
    }
  })
}
