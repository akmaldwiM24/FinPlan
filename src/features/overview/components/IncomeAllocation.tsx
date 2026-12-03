import { useTranslation } from 'react-i18next'

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { ChartPie } from 'lucide-react'

import AnimatedCard from '../../../components/ui/AnimatedCard'
import { useFinanceStore } from '../../../stores/useFinanceStore'
import { formatCurrency } from '../../../utils/formatCurrency'

export default function IncomeAllocation() {
  const { t } = useTranslation()

  const { monthlyIncome, savingsPercentage } = useFinanceStore()

  const plannedSavings = Math.round(
    monthlyIncome * (savingsPercentage / 100)
  )

  const livingBudget = monthlyIncome - plannedSavings

  const data = [
    {
      name: t("Planned Savings"),
      value: plannedSavings,
      color: '#0F5E83',
      percentage: savingsPercentage,
    },
    {
      name: t("Living Budget"),
      value: livingBudget,
      color: '#98D5EE',
      percentage: 100 - savingsPercentage,
    },
  ]

  return (
    <AnimatedCard hover={false} delay={0.2}>

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ice text-secondary">
          <ChartPie size={23} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-navy">
            {t("Income Allocation")}
          </h2>

          <p className="text-xs text-muted">
            {t("How your monthly income is distributed.")}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="relative mt-5 h-64 min-w-0">
        {monthlyIncome > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius="65%"
                outerRadius="90%"
                paddingAngle={2}
                stroke="none"
                animationDuration={900}
              >
                {data.map((item) => (
                  <Cell
                    key={item.name}
                    fill={item.color}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value) =>
                  formatCurrency(Number(value ?? 0))
                }
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">
            {t("No income allocated yet.")}
          </div>
        )}

        {monthlyIncome > 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xs text-muted">
              {t("Total Income")}
            </span>

            <span className="mt-1 text-lg font-extrabold text-navy">
              {formatCurrency(monthlyIncome)}
            </span>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-4 space-y-4">
        {data.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />

              <div>
                <p className="text-sm font-medium text-navy">
                  {item.name}
                </p>

                <p className="text-xs text-muted">
                  {monthlyIncome > 0
                    ? Number(item.percentage.toFixed(2))
                    : 0}{t("% of income")}
                </p>
              </div>
            </div>

            <span className="text-sm font-bold text-primary">
              {formatCurrency(item.value)}
            </span>
          </div>
        ))}
      </div>

    </AnimatedCard>
  )
}
