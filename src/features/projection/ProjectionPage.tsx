import PageIntro from '../../components/ui/PageIntro'
import FeatureDetails from '../../components/ui/FeatureDetails'
import { payPeriod } from '../../utils/financeCalculator'
import { CurrencyInput } from '../../components/ui/CurrencyInput'
import { useTranslation } from 'react-i18next'

import { useState, useMemo, useId } from 'react'

import {
  TrendingUp,
  SlidersHorizontal,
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
} from 'recharts'

import { ChartContainer, ChartTooltip, ChartTooltipContent } from '../../components/ui/chart'
import AnimatedCard from '../../components/ui/AnimatedCard'
import ScrollReveal from '../../components/ui/ScrollReveal'

import AnimatedAmount from '../../components/ui/AnimatedAmount'

import { useGoalStore } from '../../stores/useGoalStore'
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
  const payday = useFinanceStore(state => state.payday)
  const period = payPeriod(payday)
  const reserve = useFinanceStore(state => state.reserve)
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
    weeksPerMonth, period, reserve
  )

  const goals = useGoalStore(state => state.goals)
  const startingSavings = goals.reduce((sum, goal) => sum + goal.savedAmount, 0)
  const [overrides, setOverrides] = useState<Partial<ProjectionSettings>>({})
  const [horizon, setHorizon] = useState('12')
  const [customMonths, setCustomMonths] = useState('12')
  const chosenMonths = Number(customMonths)
  const validCustomMonths = Number.isInteger(chosenMonths) && chosenMonths >= 1 && chosenMonths <= 120
  const months = horizon === 'custom' ? (validCustomMonths ? chosenMonths : 12) : Number(horizon)

  const settings = useMemo<ProjectionSettings>(() => ({
    initialBalance: startingSavings,
    monthlyIncome,
    monthlyExpenses: totalExpenses + reserve,
    monthlyBuffer: reserve,
    savingsPercentage,
    annualSalaryGrowth: 0,
    annualExpenseGrowth: 0,
    ...overrides,
    months,
  }), [startingSavings, monthlyIncome, totalExpenses, reserve, savingsPercentage, overrides, months])

  // Update simulation without modifying Zustand
  const updateSetting = (
    key: keyof ProjectionSettings,
    value: number
  ) => {
    if (!Number.isFinite(value)) return

    setOverrides((previous) => ({
      ...previous,
      [key]: Math.max(0, value),
    }))
  }

  const handleReset = () => {
    setOverrides({})
    setHorizon('12')
    setCustomMonths('12')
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
      label: t("Expenses and cash buffer (Rp)"),
    },
  ] as const

  return (
    <div className="space-y-8">

      <PageIntro title={t("Financial Projection")}
        description={t("See how much you could save if you keep following your current plan.")} />

      {/* Main Simulation */}
      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5">

        {/* Simulation Settings */}
        <div className="min-w-0 lg:col-span-2">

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

            {/* Projection Period */}
            <label className="mt-5 block text-sm font-medium text-navy">
              {t("Projection Period")}

              <select value={horizon} onChange={event => setHorizon(event.target.value)} className={inputClass}>
                {[3, 6, 12].map(months => (
                  <option key={months} value={months}>{t("{{number}} months", { number: months })}</option>
                ))}
                <option value="custom">{t("Choose months")}</option>
              </select>
            </label>
            {horizon === 'custom' && (
              <label className="mt-4 block text-sm font-medium text-navy">
                {t("Number of months (1–120)")}
                <input type="number" min={1} max={120} step={1} className={inputClass} value={customMonths}
                  aria-invalid={!validCustomMonths}
                  onChange={event => setCustomMonths(event.target.value)} />
                {!validCustomMonths && <span className="mt-1 block text-xs text-danger">
                  {t("Enter 1 to 120 months. Showing 12 months for now.")}
                </span>}
              </label>
            )}
            <p className="mt-3 text-xs text-muted">{t("Uses your saved plans and money already saved toward goals. Any changes made here are for this estimate.")}</p>

            <div className="mt-5">
              <FeatureDetails title={t("Change the numbers in this estimate")}>
                {/* Currency Inputs */}
                <div className="mt-6 space-y-4">

                  {currencyFields.map((field) => (
                    <label
                      key={field.key}
                      className="block text-sm font-medium text-navy"
                    >
                      {field.label}

                      <CurrencyInput
                        min={0}
                        max={10000000000}
                        value={settings[field.key]}
                        onValueChange={(digits) =>
                          updateSetting(
                            field.key,
                            Math.min(
                              10000000000,
                              Math.floor(
                                Number(digits) || 0
                              )
                            )
                          )
                        }
                        className={inputClass}
                      />
                    </label>
                  ))}

                </div>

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

              </FeatureDetails>
            </div>
          </AnimatedCard>

        </div>

        {/* Projection Result */}
        <div className="min-w-0 space-y-5 lg:col-span-3">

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
                  {t(goals.some(goal => (goal.cashBufferAllocation ?? 0) > 0 && goal.savedAmount < goal.targetAmount)
                    ? "Cash buffer contributions are shown in the goal timeline."
                    : "Projected savings accumulation.")}
                </p>
              </div>
            </div>

            {/* Total Amount */}
            <div className="mt-7 rounded-2xl bg-navy p-6 text-white">
              <p className="text-xs text-light-blue">
                {t("Projected Savings Balance")}
              </p>

              <p className="mt-2 [overflow-wrap:anywhere] text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">
                <AnimatedAmount amount={result.finalBalance} />
              </p>

              <p className="mt-3 text-xs text-light-blue">
                {t("After")}{' '} {result.totalMonths} {' '}{t("months")}
              </p>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3 border-y border-ice py-4">
              <div><dt className="text-xs text-muted">{t("Initial Balance")}</dt><dd className="mt-1 break-words text-sm font-bold tabular-nums"><AnimatedAmount amount={settings.initialBalance} /></dd></div>
              <div><dt className="text-xs text-muted">{t("Total Contributions")}</dt><dd className="mt-1 break-words text-sm font-bold tabular-nums"><AnimatedAmount amount={result.totalContribution} /></dd></div>
            </dl>

            {/* Area Chart */}
            <div className="mt-6 h-64 min-w-0 sm:h-80">

              <ChartContainer config={{ balance: { label: t("Savings Balance"), color: 'var(--color-accent)' } }}>
                <AreaChart
                  accessibilityLayer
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
                        stopColor="var(--color-sky)"
                        stopOpacity={0.5}
                      />

                      <stop
                        offset="100%"
                        stopColor="var(--color-sky)"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    vertical={false}
                    stroke="var(--color-ice)"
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

                  <ChartTooltip content={<ChartTooltipContent
                    labelFormatter={label => t("Month {{number}}", { number: label })}
                  />} />

                  <Area
                    type="linear"
                    dataKey="balance"
                    name={t("Savings Balance")}
                    stroke="var(--color-balance)"
                    strokeWidth={3}
                    fill={`url(#${gradientId})`}
                    isAnimationActive={!reduceMotion}
                    animationDuration={600}
                  />

                </AreaChart>
              </ChartContainer>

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

      <FeatureDetails title={t("Compare plans and see milestones")}>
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

      </FeatureDetails>

    </div>
  )
}
