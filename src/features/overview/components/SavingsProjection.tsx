import { useTranslation } from 'react-i18next'

import { useState, useId } from 'react'
import { TrendingUp } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import AnimatedCard from '../../../components/ui/AnimatedCard'
import { useFinanceStore } from '../../../stores/useFinanceStore'
import { payPeriod, calculateFinance } from '../../../utils/financeCalculator'
import { formatCurrency } from '../../../utils/formatCurrency'

const periods = [
  { label: '6M', value: 6 },
  { label: '1Y', value: 12 },
  { label: '2Y', value: 24 },
  { label: '3Y', value: 36 },
]

export default function SavingsProjection() {
  const { t } = useTranslation()

  const [selectedPeriod, setSelectedPeriod] = useState(12)

  const gradientId = useId()
  const reduceMotion = useReducedMotion()

  const { monthlyIncome, savingsPercentage, expenses, weeksPerMonth, payday, reserve } =
    useFinanceStore()

  const { savingsCapacity, plannedSavings } = calculateFinance(
    monthlyIncome, savingsPercentage, expenses, weeksPerMonth, payPeriod(payday), reserve
  )
  const monthlySavings = Math.min(plannedSavings, savingsCapacity)

  const projectedSavings =
    monthlySavings * selectedPeriod

  const chartData = Array.from(
    { length: selectedPeriod + 1 },
    (_, index) => ({
      month: `M${index}`,
      savings: monthlySavings * index,
    })
  )

  return (
    <AnimatedCard hover={false}>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ice text-secondary">
            <TrendingUp size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-navy">
              {t("Savings Projection")}
            </h2>

            <p className="text-xs text-muted">
              {t("See how your savings could grow.")}
            </p>
          </div>
        </div>

        {/* Period Selector */}
        <div className="flex gap-1 rounded-xl bg-background p-1">

          {periods.map((period) => (
            <motion.button
              key={period.value}
              type="button"
              whileTap={{ scale: 0.95 }}
              aria-pressed={
                selectedPeriod === period.value
              }
              onClick={() =>
                setSelectedPeriod(period.value)
              }
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                selectedPeriod === period.value
                  ? 'bg-primary text-white'
                  : 'text-muted hover:bg-ice'
              }`}
            >
              {t(period.label)}
            </motion.button>
          ))}

        </div>
      </div>

      {/* Projected Amount */}
      <div className="mt-7">
        <p className="text-sm text-muted">
          {t("Projected Total Savings")}
        </p>

        <motion.p
          key={projectedSavings}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-2 text-3xl font-extrabold tracking-tight text-navy tabular-nums"
        >
          {formatCurrency(projectedSavings)}
        </motion.p>

        <p className="mt-2 text-xs font-medium text-secondary">
          {formatCurrency(monthlySavings)} {' '}{t("per month")}
        </p>
      </div>

      {/* Savings Chart */}
      <div className="mt-6 h-60 min-w-0 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">

          <AreaChart
            data={chartData}
            margin={{
              top: 10,
              right: 10,
              left: 0,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient
                id={gradientId}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#4FB3DA"
                  stopOpacity={0.5}
                />

                <stop
                  offset="100%"
                  stopColor="#4FB3DA"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="#E1F2FA"
              strokeDasharray="4 4"
            />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              minTickGap={15}
              tick={{
                fontSize: 11,
                fill: '#64748B',
              }}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              width={65}
              tick={{
                fontSize: 11,
                fill: '#64748B',
              }}
              tickFormatter={(value) =>
                new Intl.NumberFormat('id-ID', {
                  notation: 'compact',
                  maximumFractionDigits: 1,
                }).format(value)
              }
            />

            <Tooltip
              formatter={(value) =>
                formatCurrency(Number(value ?? 0))
              }
              labelFormatter={(label) =>
                t("Month {{number}}", { number: String(label).replace('M', '') })
              }
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #E1F2FA',
                fontSize: '12px',
              }}
            />

            <Area
              type="linear"
              name={t("Projected Savings")}
              dataKey="savings"
              stroke="#1786B4"
              strokeWidth={3}
              fill={`url(#${gradientId})`}
              isAnimationActive={!reduceMotion}
              animationDuration={900}
            />

          </AreaChart>

        </ResponsiveContainer>
      </div>

      {/* Projection Information */}
      <div className="mt-5 grid grid-cols-2 gap-3 [overflow-wrap:anywhere]">

        <div className="rounded-xl bg-background p-4">
          <p className="text-xs text-muted">
            {t("Monthly Savings")}
          </p>

          <p className="mt-2 text-sm font-bold text-primary">
            {formatCurrency(monthlySavings)}
          </p>
        </div>

        <div className="rounded-xl bg-background p-4">
          <p className="text-xs text-muted">
            {t("Projection Period")}
          </p>

          <p className="mt-2 text-sm font-bold text-primary">
            {selectedPeriod} {' '}{t("months")}
          </p>
        </div>

      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        {t("This projection assumes a consistent monthly contribution, excluding interest and investment returns.")}
      </p>

    </AnimatedCard>
  )
}
