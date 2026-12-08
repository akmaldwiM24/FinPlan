import ScrollableTable from '../../../components/ui/ScrollableTable'
import { useTranslation } from 'react-i18next'

import { useState } from 'react'

import {
  ChartNoAxesCombined,
  Plus,
  Trash2,
  Trophy,
  AlertTriangle,
} from 'lucide-react'

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from 'motion/react'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

import AnimatedCard from '../../../components/ui/AnimatedCard'
import { formatCurrency } from '../../../utils/formatCurrency'

import {
  calculateProjection,
} from '../../../utils/projectionCalculator'

import type {
  ProjectionSettings,
} from '../../../utils/projectionCalculator'

interface Scenario {
  id: string
  name: string
  savingsPercentage: number
  color: string
}

interface ScenarioComparisonProps {
  settings: ProjectionSettings
}

const scenarioColors = [
  '#1786B4',
  '#4FB3DA',
  '#0F5E83',
  '#64748B',
]

const inputClass =
  'w-full rounded-xl border border-ice bg-background px-3 py-2.5 text-sm text-navy outline-none focus:border-accent'

export default function ScenarioComparison({
  settings,
}: ScenarioComparisonProps) {
  const { t } = useTranslation()

  const reduceMotion = useReducedMotion()

  const [scenarios, setScenarios] = useState<Scenario[]>([
    {
      id: 'balanced',
      name: t('Balanced'),
      savingsPercentage: 50,
      color: scenarioColors[0],
    },
    {
      id: 'aggressive',
      name: t('Aggressive'),
      savingsPercentage: 80,
      color: scenarioColors[1],
    },
  ])

  // Current simulation as baseline
  const baseline: Scenario = {
    id: 'baseline',
    name: t('Current Simulation'),
    savingsPercentage: settings.savingsPercentage,
    color: '#04202E',
  }

  // Combine baseline and custom scenarios
  const allScenarios = [
    baseline,
    ...scenarios,
  ]

  // Calculate each scenario independently
  const results = allScenarios.map((scenario) => ({
    ...scenario,
    result: calculateProjection({
      ...settings,
      savingsPercentage: scenario.savingsPercentage,
    }),
  }))

  const baselineBalance =
    results[0].result.finalBalance

  const highestBalance = Math.max(
    ...results.map((item) => item.result.finalBalance)
  )

  const highestScenarios = results.filter(
    (item) => item.result.finalBalance === highestBalance
  )

  // Combine projection data for Recharts
  const chartData = Array.from(
    { length: settings.months + 1 },
    (_, month) => {
      const point: Record<string, number> = {
        month,
      }

      results.forEach((scenario) => {
        point[scenario.id] =
          scenario.result.data[month].balance
      })

      return point
    }
  )

  // Create Scenario
  const addScenario = () => {
    if (scenarios.length >= 4) return

    const availableColor = scenarioColors.find(
      (color) =>
        !scenarios.some(
          (scenario) => scenario.color === color
        )
    )

    setScenarios((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        name: t('Scenario {{number}}', { number: previous.length + 1 }),
        savingsPercentage: 40,
        color: availableColor ?? '#64748B',
      },
    ])
  }

  // Update Scenario
  const updateScenario = (
    id: string,
    updates: Partial<
      Omit<Scenario, 'id' | 'color'>
    >
  ) => {
    setScenarios((previous) =>
      previous.map((scenario) =>
        scenario.id === id
          ? { ...scenario, ...updates }
          : scenario
      )
    )
  }

  // Delete Scenario
  const removeScenario = (id: string) => {
    setScenarios((previous) =>
      previous.filter(
        (scenario) => scenario.id !== id
      )
    )
  }

  return (
    <AnimatedCard hover={false}>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-ice p-3 text-secondary">
            <ChartNoAxesCombined size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-navy">
              {t("Scenario Comparison")}
            </h2>

            <p className="mt-1 text-xs text-muted">
              {t("Explore different savings strategies.")}
            </p>
          </div>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={addScenario}
          disabled={scenarios.length >= 4}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-secondary disabled:opacity-50"
        >
          <Plus size={17} />
          {t("Add Scenario")}
        </motion.button>

      </div>

      {/* Simulation Information */}
      <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl bg-background p-4 sm:grid-cols-3">

        <div>
          <p className="text-xs text-muted">
            {t("Monthly Income")}
          </p>

          <p className="mt-1 text-sm font-bold text-primary">
            {formatCurrency(settings.monthlyIncome)}
          </p>
        </div>

        <div>
          <p className="text-xs text-muted">
            {t("Monthly Expenses")}
          </p>

          <p className="mt-1 text-sm font-bold text-primary">
            {formatCurrency(settings.monthlyExpenses)}
          </p>
        </div>

        <div>
          <p className="text-xs text-muted">
            {t("Projection Period")}
          </p>

          <p className="mt-1 text-sm font-bold text-primary">
            {t("{{number}} months", { number: settings.months })}
          </p>
        </div>

      </div>

      {/* Scenario Editor */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

        <AnimatePresence initial={false}>

          {allScenarios.map((scenario) => {
            const isBaseline =
              scenario.id === 'baseline'

            const monthlyTarget = Math.round(
              settings.monthlyIncome *
                scenario.savingsPercentage / 100
            )

            const feasibleSavings = Math.min(
              monthlyTarget,
              Math.max(
                0,
                settings.monthlyIncome -
                  settings.monthlyExpenses
              )
            )

            const hasShortfall =
              feasibleSavings < monthlyTarget

            return (
              <motion.div
                layout
                key={scenario.id}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                className={`min-w-0 rounded-2xl border p-4 ${
                  isBaseline
                    ? 'border-light-blue bg-ice/40'
                    : 'border-ice bg-surface'
                }`}
              >

                {/* Scenario Name */}
                <div className="flex items-center gap-3">

                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{
                      backgroundColor: scenario.color,
                    }}
                  />

                  {isBaseline ? (
                    <p className="min-w-0 flex-1 [overflow-wrap:anywhere] text-sm font-bold text-navy">
                      {scenario.name}
                    </p>
                  ) : (
                    <input
                      type="text"
                      aria-label={t("Scenario name")}
                      maxLength={40}
                      value={scenario.name}
                      onChange={(e) =>
                        updateScenario(scenario.id, {
                          name: e.target.value,
                        })
                      }
                      className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-2 text-sm font-bold text-navy outline-none focus:border-accent"
                    />
                  )}

                  {!isBaseline && (
                    <button
                      type="button"
                      aria-label={t("Delete {{name}}", { name: scenario.name })}
                      onClick={() =>
                        removeScenario(scenario.id)
                      }
                      className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2 size={17} />
                    </button>
                  )}

                </div>

                {/* Savings Percentage */}
                <div className="mt-5 flex items-center justify-between gap-3">

                  <p className="text-xs text-muted">
                    {t("Savings Target")}
                  </p>

                  <p className="text-xl font-extrabold text-primary">
                    {Number(
                      scenario.savingsPercentage.toFixed(2)
                    )}%
                  </p>

                </div>

                {!isBaseline ? (
                  <>
                    <input
                      type="range"
                      aria-label={t("{{name}} savings percentage", { name: scenario.name })}
                      min={0}
                      max={100}
                      step={1}
                      value={scenario.savingsPercentage}
                      onChange={(e) =>
                        updateScenario(scenario.id, {
                          savingsPercentage: Number(
                            e.target.value
                          ),
                        })
                      }
                      className="mt-4 w-full accent-secondary"
                    />

                    <input
                      type="number"
                      aria-label={t("{{name}} custom percentage", { name: scenario.name })}
                      min={0}
                      max={100}
                      step="any"
                      value={scenario.savingsPercentage}
                      onChange={(e) =>
                        updateScenario(scenario.id, {
                          savingsPercentage: Math.min(
                            100,
                            Math.max(
                              0,
                              Number(e.target.value) || 0
                            )
                          ),
                        })
                      }
                      className={`${inputClass} mt-3`}
                    />
                  </>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-muted">
                    {t("This scenario follows your current simulation settings.")}
                  </p>
                )}

                {/* Monthly Savings */}
                <div className="mt-5 space-y-3 rounded-xl bg-background p-3">

                  <div>
                    <p className="text-xs text-muted">
                      {t("Target Monthly Savings")}
                    </p>

                    <p className="mt-1 text-sm font-bold text-navy">
                      {formatCurrency(monthlyTarget)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted">
                      {t("Feasible Monthly Savings")}
                    </p>

                    <p className="mt-1 text-sm font-bold text-primary">
                      {formatCurrency(feasibleSavings)}
                    </p>
                  </div>

                </div>

                {hasShortfall && (
                  <div className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-amber-700">

                    <AlertTriangle
                      size={16}
                      className="shrink-0"
                    />

                    <span>
                      {t("Target exceeds available savings capacity in the first month.")}
                    </span>

                  </div>
                )}

              </motion.div>
            )
          })}

        </AnimatePresence>

      </div>

      {/* Comparison Chart */}
      <div className="mt-8 border-t border-ice pt-6">

        <h3 className="font-bold text-navy">
          {t("Projected Savings Comparison")}
        </h3>

        <p className="mt-1 text-xs text-muted">
          {t("Compare projected balances over the selected period.")}
        </p>

        <div className="mt-6 h-64 min-w-0 sm:h-80">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <LineChart
              data={chartData}
              margin={{
                top: 10,
                right: 15,
                left: 0,
                bottom: 10,
              }}
            >

              <CartesianGrid
                vertical={false}
                stroke="#E1F2FA"
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                minTickGap={20}
                tick={{ fontSize: 11 }}
                tickFormatter={(value) => `M${value}`}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                width={70}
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

              <Legend
                wrapperStyle={{ fontSize: '12px' }}
              />

              {results.map((scenario) => (
                <Line
                  key={scenario.id}
                  type="linear"
                  dataKey={scenario.id}
                  name={
                    scenario.name.trim() ||
                    t("Unnamed Scenario")
                  }
                  stroke={scenario.color}
                  strokeWidth={
                    scenario.id === 'baseline' ? 3 : 2.5
                  }
                  dot={false}
                  activeDot={{ r: 5 }}
                  isAnimationActive={!reduceMotion}
                  animationDuration={600}
                />
              ))}

            </LineChart>

          </ResponsiveContainer>

        </div>

      </div>

      {/* Comparison Results */}
      <ScrollableTable label={t("Scenario Comparison")} className="mt-6" stickyFirst>

        <table className="w-full min-w-[750px] text-left text-sm">

          <thead>
            <tr className="bg-background text-xs text-muted">

              <th className="px-4 py-4 font-semibold">
                {t("Scenario")}
              </th>

              <th className="px-4 py-4 font-semibold">
                {t("Savings Target")}
              </th>

              <th className="px-4 py-4 text-right font-semibold">
                {t("Projected Balance")}
              </th>

              <th className="px-4 py-4 text-right font-semibold">
                {t("vs. Current")}
              </th>

              <th className="px-4 py-4 text-right font-semibold">
                {t("Savings Shortfall")}
              </th>

            </tr>
          </thead>

          <tbody>

            {results.map((scenario) => {
              const difference =
                scenario.result.finalBalance -
                baselineBalance

              return (
                <tr
                  key={scenario.id}
                  className="border-b border-ice hover:bg-background"
                >

                  <td className="px-4 py-4">

                    <div className="flex items-center gap-2">

                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{
                          backgroundColor: scenario.color,
                        }}
                      />

                      <span className="font-semibold text-navy">
                        {scenario.name.trim() ||
                          t("Unnamed Scenario")}
                      </span>

                    </div>

                  </td>

                  <td className="px-4 py-4 text-muted">
                    {Number(
                      scenario.savingsPercentage.toFixed(2)
                    )}%
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-right font-bold text-navy">
                    {formatCurrency(
                      scenario.result.finalBalance
                    )}
                  </td>

                  <td className={`whitespace-nowrap px-4 py-4 text-right font-semibold ${
                    difference > 0
                      ? 'text-success'
                      : difference < 0
                        ? 'text-danger'
                        : 'text-muted'
                  }`}>

                    {scenario.id === 'baseline'
                      ? t("Baseline")
                      : `${difference > 0 ? '+' : ''}${formatCurrency(difference)}`}

                  </td>

                  <td className={`whitespace-nowrap px-4 py-4 text-right ${
                    scenario.result.totalSavingsShortfall > 0
                      ? 'font-semibold text-amber-700'
                      : 'text-muted'
                  }`}>
                    {formatCurrency(
                      scenario.result.totalSavingsShortfall
                    )}
                  </td>

                </tr>
              )
            })}

          </tbody>

        </table>

      </ScrollableTable>

      {/* Highest Projected Balance */}
      <motion.div
        layout
        className="mt-6 rounded-2xl bg-navy p-6 text-white"
      >

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/10 p-3">
            <Trophy
              size={24}
              className="text-sky"
            />
          </div>

          <div>
            <p className="text-xs text-light-blue">
              {t("Highest Projected Balance")}
            </p>

            <p className="mt-1 font-bold">
              {highestScenarios.map(
                (scenario) =>
                  scenario.name.trim() ||
                  t("Unnamed Scenario")
              ).join(', ')}
            </p>
          </div>
        </div>

        <p className="mt-5 [overflow-wrap:anywhere] text-2xl font-extrabold tabular-nums sm:text-3xl">
          {formatCurrency(highestBalance)}
        </p>

        <p className="mt-2 text-xs leading-relaxed text-light-blue">
          {t("Projected balance after")}{' '} {settings.months}{' '}
          {t("months under the selected assumptions.")}
        </p>

      </motion.div>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        {t("All scenarios use the same income, expenses, initial balance, annual growth, and projection period. A higher projected balance does not necessarily mean a more suitable financial plan. Withdrawals from savings are not included.")}
      </p>

    </AnimatedCard>
  )
}
