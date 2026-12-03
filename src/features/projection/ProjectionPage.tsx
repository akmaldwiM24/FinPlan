import { useTranslation } from 'react-i18next'

import { useState, useMemo, useId } from 'react'

import {
  TrendingUp,
  SlidersHorizontal,
  Wallet,
  PiggyBank,
  Flag,
  CheckCircle,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react'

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

import AnimatedCard from '../../components/ui/AnimatedCard'
import ScrollReveal from '../../components/ui/ScrollReveal'

import SummaryCard from '../overview/components/SummaryCard'

import { useFinanceStore } from '../../stores/useFinanceStore'
import { formatCurrency } from '../../utils/formatCurrency'
import { calculateFinance } from '../../utils/financeCalculator'

import ScenarioComparison from './components/ScenarioComparison'
import GoalTimeline from './components/GoalTimeline'

import {
  calculateProjection,
  calculateMilestones,
} from '../../utils/projectionCalculator'

import type {
  ProjectionSettings,
} from '../../utils/projectionCalculator'

const inputClass =
  'mt-2 w-full rounded-xl border border-ice bg-background px-4 py-3 text-sm font-medium text-navy outline-none transition-colors focus:border-accent'

export default function ProjectionPage() {
  const { t } = useTranslation()

  const {
    monthlyIncome,
    savingsPercentage,
    expenses,
    weeksPerMonth,
  } = useFinanceStore()

  const gradientId = useId()
  const reduceMotion = useReducedMotion()

  const { totalExpenses } = calculateFinance(
    monthlyIncome,
    savingsPercentage,
    expenses,
    weeksPerMonth
  )

  // Default simulation settings
  const getDefaultSettings = (): ProjectionSettings => ({
    initialBalance: 0,
    monthlyIncome,
    monthlyExpenses: totalExpenses,
    savingsPercentage,
    annualSalaryGrowth: 0,
    annualExpenseGrowth: 0,
    years: 3,
  })

  // Local simulation state
  const [settings, setSettings] =
    useState<ProjectionSettings>(getDefaultSettings)

  // Update simulation without modifying Zustand
  const updateSetting = (
    key: keyof ProjectionSettings,
    value: number
  ) => {
    if (!Number.isFinite(value)) return

    setSettings((previous) => ({
      ...previous,
      [key]: Math.max(0, value),
    }))
  }

  const handleReset = () => {
    setSettings(getDefaultSettings())
  }

  // Financial simulation
  const result = useMemo(
    () => calculateProjection(settings),
    [settings]
  )

  const milestones = useMemo(
    () => calculateMilestones(result.data),
    [result.data]
  )

  const currencyFields = [
    {
      key: 'initialBalance',
      label: t("Initial Balance (Rp)"),
    },
    {
      key: 'monthlyIncome',
      label: t("Monthly Income (Rp)"),
    },
    {
      key: 'monthlyExpenses',
      label: t("Monthly Expenses (Rp)"),
    },
  ] as const

  return (
    <div className="space-y-8">

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-navy to-secondary p-7 text-white md:p-9"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-sky/20"
        />

        <TrendingUp size={32} className="text-sky" />

        <h1 className="mt-4 text-3xl font-extrabold">
          {t("Financial Projection")}
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-light-blue">
          {t("See your future. Plan with confidence. Explore different financial possibilities without changing your current plan.")}
        </p>
      </motion.section>

      {/* Financial Summary */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

        <SummaryCard
          title={t("Initial Balance")}
          amount={settings.initialBalance}
          description={t("Your starting savings balance")}
          icon={Wallet}
        />

        <SummaryCard
          title={t("Total Contributions")}
          amount={result.totalContribution}
          description={t("Over {{number}} months", { number: result.totalMonths })}
          icon={PiggyBank}
          delay={0.1}
        />

        <SummaryCard
          title={t("Projected Balance")}
          amount={result.finalBalance}
          description={t("Estimated ending savings balance")}
          icon={TrendingUp}
          delay={0.2}
        />

      </section>

      {/* Main Simulation */}
      <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-5">

        {/* Simulation Settings */}
        <div className="min-w-0 xl:col-span-2">

          <AnimatedCard hover={false}>

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-ice p-3 text-secondary">
                  <SlidersHorizontal size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-navy">
                    {t("Simulation Settings")}
                  </h2>

                  <p className="text-xs text-muted">
                    {t("Customize your projection.")}
                  </p>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={handleReset}
                className="flex items-center gap-2 rounded-lg bg-ice px-3 py-2 text-xs font-semibold text-primary"
              >
                <RotateCcw size={15} />
                {t("Reset")}
              </motion.button>

            </div>

            {/* Currency Inputs */}
            <div className="mt-6 space-y-4">

              {currencyFields.map((field) => (
                <label
                  key={field.key}
                  className="block text-sm font-medium text-navy"
                >
                  {field.label}

                  <input
                    type="number"
                    min={0}
                    max={10000000000}
                    step={1}
                    value={settings[field.key]}
                    onChange={(e) =>
                      updateSetting(
                        field.key,
                        Math.min(
                          10000000000,
                          Math.floor(
                            Number(e.target.value) || 0
                          )
                        )
                      )
                    }
                    className={inputClass}
                  />
                </label>
              ))}

            </div>

            {/* Projection Period */}
            <label className="mt-5 block text-sm font-medium text-navy">
              {t("Projection Period")}

              <select
                value={settings.years}
                onChange={(e) =>
                  updateSetting(
                    'years',
                    Number(e.target.value)
                  )
                }
                className={inputClass}
              >
                {[1, 2, 3, 5, 10].map((year) => (
                  <option key={year} value={year}>
                    {year} {year === 1 ? t("year") : t("years")}
                  </option>
                ))}
              </select>
            </label>

            {/* Savings Target */}
            <div className="mt-6">

              <div className="flex items-center justify-between">
                <label
                  htmlFor="projection-savings"
                  className="text-sm font-medium text-navy"
                >
                  {t("Savings Target")}
                </label>

                <span className="text-xl font-extrabold text-primary">
                  {Number(
                    settings.savingsPercentage.toFixed(2)
                  )}%
                </span>
              </div>

              <input
                id="projection-savings"
                type="range"
                min={0}
                max={100}
                step={1}
                value={settings.savingsPercentage}
                onChange={(e) =>
                  updateSetting(
                    'savingsPercentage',
                    Number(e.target.value)
                  )
                }
                className="mt-4 w-full accent-secondary"
              />

              <div className="mt-2 flex justify-between text-xs text-muted">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>

            </div>

            {/* Annual Growth Settings */}
            <div className="mt-6 space-y-4 border-t border-ice pt-6">

              <h3 className="text-sm font-bold text-navy">
                {t("Annual Growth Assumptions")}
              </h3>

              <label className="block text-sm font-medium text-navy">
                {t("Salary Growth (%)")}

                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={settings.annualSalaryGrowth}
                  onChange={(e) =>
                    updateSetting(
                      'annualSalaryGrowth',
                      Math.min(100, Number(e.target.value))
                    )
                  }
                  className={inputClass}
                />
              </label>

              <label className="block text-sm font-medium text-navy">
                {t("Expense Growth (%)")}

                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={settings.annualExpenseGrowth}
                  onChange={(e) =>
                    updateSetting(
                      'annualExpenseGrowth',
                      Math.min(100, Number(e.target.value))
                    )
                  }
                  className={inputClass}
                />
              </label>

              <p className="text-xs leading-relaxed text-muted">
                {t("Income and expenses are adjusted every 12 months based on these assumptions.")}
              </p>

            </div>

          </AnimatedCard>

        </div>

        {/* Projection Result */}
        <div className="min-w-0 space-y-5 xl:col-span-3">

          <AnimatedCard hover={false} delay={0.1}>

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-ice p-3 text-secondary">
                <TrendingUp size={23} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-navy">
                  {t("Savings Growth")}
                </h2>

                <p className="text-xs text-muted">
                  {t("Projected savings accumulation.")}
                </p>
              </div>
            </div>

            {/* Total Amount */}
            <div className="mt-7 rounded-2xl bg-navy p-6 text-white">
              <p className="text-xs text-light-blue">
                {t("Projected Savings Balance")}
              </p>

              <motion.p
                key={result.finalBalance}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="mt-2 break-words text-3xl font-extrabold tabular-nums"
              >
                {formatCurrency(result.finalBalance)}
              </motion.p>

              <p className="mt-3 text-xs text-light-blue">
                {t("After")}{' '} {result.totalMonths} {' '}{t("months")}
              </p>
            </div>

            {/* Area Chart */}
            <div className="mt-6 h-80 min-w-0">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <AreaChart
                  data={result.data}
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
                    minTickGap={25}
                    tick={{ fontSize: 11 }}
                    tickFormatter={(value) => `M${value}`}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={65}
                    tick={{ fontSize: 11 }}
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
                      t("Month {{number}}", { number: label })
                    }
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E1F2FA',
                      fontSize: '12px',
                    }}
                  />

                  <Area
                    type="linear"
                    dataKey="balance"
                    name={t("Savings Balance")}
                    stroke="#1786B4"
                    strokeWidth={3}
                    fill={`url(#${gradientId})`}
                    isAnimationActive={!reduceMotion}
                    animationDuration={600}
                  />

                </AreaChart>
              </ResponsiveContainer>

            </div>

            {/* Warnings */}
            {result.totalSavingsShortfall > 0 && (
              <div className="mt-4 flex items-start gap-3 rounded-xl bg-warning/10 p-4 text-xs leading-relaxed text-amber-700">

                <AlertTriangle
                  size={20}
                  className="shrink-0"
                />

                <div>
                  <p className="font-bold">
                    {t("Savings Target Adjusted")}
                  </p>

                  <p className="mt-1">
                    {t("Your savings contributions have been limited by your available income after expenses.")}
                  </p>

                  <p className="mt-2 font-semibold">
                    {t("Total savings shortfall:")}{' '}
                    {formatCurrency(
                      result.totalSavingsShortfall
                    )}
                  </p>
                </div>

              </div>
            )}

            {result.totalDeficit > 0 && (
              <div className="mt-4 rounded-xl bg-danger/10 p-4 text-xs leading-relaxed text-danger">

                <p className="font-bold">
                  {t("Unfunded Expense Deficit")}
                </p>

                <p className="mt-2">
                  {formatCurrency(result.totalDeficit)}
                  {' '}{t("in expenses cannot be covered by projected income. Withdrawals from savings are not included in this simulation.")}
                </p>

              </div>
            )}

            <p className="mt-5 text-xs leading-relaxed text-muted">
              {t("This simulation does not include interest, investment returns, taxes, or unexpected expenses. Results are estimates, not guarantees.")}
            </p>

          </AnimatedCard>

        </div>

        

      </section>

        {/* Scenario Comparison */}
        <ScrollReveal>
        <ScenarioComparison settings={settings} />
        </ScrollReveal>

        {/* Goal Timeline */}
        <ScrollReveal>
        <GoalTimeline
            projectionData={result.data}
            totalMonths={result.totalMonths}
        />
        </ScrollReveal>

      {/* Financial Milestones */}
      <ScrollReveal>

        <AnimatedCard hover={false}>

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-ice p-3 text-secondary">
              <Flag size={23} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-navy">
                {t("Financial Milestones")}
              </h2>

              <p className="text-xs text-muted">
                {t("Discover when you could reach key savings milestones.")}
              </p>
            </div>

          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {milestones.map((milestone) => (
              <div
                key={milestone.target}
                className={`rounded-2xl border p-5 ${
                  milestone.reached
                    ? 'border-light-blue bg-ice/40'
                    : 'border-ice bg-background'
                }`}
              >

                <div className="flex items-center justify-between">

                  <div className="rounded-xl bg-ice p-3 text-secondary">
                    {milestone.reached ? (
                      <CheckCircle size={22} />
                    ) : (
                      <Flag size={22} />
                    )}
                  </div>

                  <span className="text-xs font-medium text-muted">
                    {milestone.month === 0
                      ? t("Already Reached")
                      : milestone.reached
                        ? t("Projected")
                        : t("Not Reached")}
                  </span>

                </div>

                <p className="mt-5 text-xl font-extrabold text-navy">
                  {formatCurrency(milestone.target)}
                </p>

                <p className="mt-2 text-sm font-medium text-secondary">
                  {milestone.month === 0
                    ? t("Initial balance")
                    : milestone.month !== null
                      ? t("Month {{number}}", { number: milestone.month })
                      : t("Outside projection period")}
                </p>

              </div>
            ))}

          </div>

        </AnimatedCard>

      </ScrollReveal>

    </div>
  )
}
