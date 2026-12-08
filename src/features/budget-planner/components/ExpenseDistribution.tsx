import { payPeriod } from '../../../utils/financeCalculator'
import { useTranslation } from 'react-i18next'

import { ChartPie } from 'lucide-react'
import { useReducedMotion } from 'motion/react'

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

import AnimatedCard from '../../../components/ui/AnimatedCard'
import { useFinanceStore } from '../../../stores/useFinanceStore'
import { calculateExpense } from '../../../utils/financeCalculator'
import { expenseCategories } from '../../../types/finance'
import { formatCurrency } from '../../../utils/formatCurrency'

const chartColors = [
  '#0A3C55',
  '#1786B4',
  '#4FB3DA',
  '#98D5EE',
  '#0F5E83',
  '#64748B',
  '#04202E',
]

export default function ExpenseDistribution() {
  const payday = useFinanceStore(state => state.payday)
  const period = payPeriod(payday)
  const { t } = useTranslation()

  const expenses = useFinanceStore(
    (state) => state.expenses
  )

  const weeksPerMonth = useFinanceStore(
    (state) => state.weeksPerMonth
  )

  const reduceMotion = useReducedMotion()

  const categoryTotals = new Map<string, number>()
  for (const expense of expenses) {
    const category = expense.category ?? 'Other'
    const amount = calculateExpense(expense, weeksPerMonth, period).monthly
    categoryTotals.set(category, (categoryTotals.get(category) ?? 0) + amount)
  }
  const chartData = expenseCategories
    .map((category, index) => ({
      id: category,
      name: t(category),
      value: categoryTotals.get(category) ?? 0,
      color: chartColors[index],
    }))
    .filter((expense) => expense.value > 0)
    .sort((a, b) => b.value - a.value)

  const totalExpenses = chartData.reduce(
    (total, item) => total + item.value,
    0
  )

  const largestExpense = chartData[0]

  return (
    <AnimatedCard hover={false} delay={0.1}>

      {/* Header */}
      <div className="flex items-center gap-3">

        <div className="rounded-xl bg-ice p-3 text-secondary">
          <ChartPie size={23} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-navy">
            {t("Expense Distribution")}
          </h2>

          <p className="text-xs text-muted">
            {t("Breakdown of your monthly spending plan.")}
          </p>
        </div>

      </div>

      {totalExpenses > 0 ? (
        <>
          {/* Donut Chart */}
          <div className="relative mt-6 h-64 min-w-0">

            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="65%"
                  outerRadius="90%"
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={!reduceMotion}
                  animationDuration={800}
                >
                  {chartData.map((item) => (
                    <Cell
                      key={item.id}
                      fill={item.color}
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) =>
                    formatCurrency(Number(value ?? 0))
                  }
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E1F2FA',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Label */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-xs text-muted">
                {t("Total Expenses")}
              </p>

              <p className="mt-1 text-lg font-extrabold text-navy">
                {formatCurrency(totalExpenses)}
              </p>
            </div>

          </div>

          {/* Chart Legend */}
          <div className="mt-5 space-y-4">

            {chartData.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex min-w-0 items-center gap-3">

                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy">
                      {item.name}
                    </p>

                    <p className="text-xs text-muted">
                      {(
                        item.value / totalExpenses * 100
                      ).toFixed(1)}{t("% of expenses")}
                    </p>
                  </div>

                </div>

                <p className="shrink-0 text-sm font-bold text-primary">
                  {formatCurrency(item.value)}
                </p>
              </div>
            ))}

          </div>

          {/* Largest Expense Insight */}
          {largestExpense && (
            <div className="mt-6 rounded-xl bg-ice p-4">
              <p className="text-xs font-medium text-secondary">
                {t("Largest Expense Category")}
              </p>

              <p className="mt-2 font-bold text-navy">
                {largestExpense.name}
              </p>

              <p className="mt-1 text-xs text-muted">
                {t("Accounts for")}{' '}
                {(
                  largestExpense.value /
                  totalExpenses *
                  100
                ).toFixed(1)}{t("% of your planned expenses.")}
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-light-blue py-12 text-center">
          <ChartPie
            size={40}
            className="mx-auto text-accent"
          />

          <p className="mt-4 font-bold text-navy">
            {t("No expenses to display")}
          </p>

          <p className="mt-2 text-xs text-muted">
            {t("Add your expenses to see the distribution.")}
          </p>
        </div>
      )}

    </AnimatedCard>
  )
}
