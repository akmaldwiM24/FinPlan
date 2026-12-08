import PageIntro from '../../components/ui/PageIntro'
import FeatureDetails from '../../components/ui/FeatureDetails'
import { payPeriod, sumIncomeSources } from '../../utils/financeCalculator'
import { CurrencyInput } from '../../components/ui/CurrencyInput'
import { useTranslation } from 'react-i18next'

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'

import {
  Wallet,
  Sparkles,
  Percent,
  Save,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react'

import AnimatedCard from '../../components/ui/AnimatedCard'
import { useFinanceStore } from '../../stores/useFinanceStore'
import { formatCurrency } from '../../utils/formatCurrency'
import { calculateExpense } from '../../utils/financeCalculator'

import type { IncomeSource, SavingsMode } from '../../types/finance'

const strategies = [
  {
    id: 'recommended',
    title: 'Recommended Plan',
    description: 'Choose a preset savings allocation.',
    icon: Sparkles,
  },
  {
    id: 'percentage',
    title: 'Custom Percentage',
    description: 'Set your own savings percentage.',
    icon: Percent,
  },
] as const

const recommendedPlans = [50, 55, 60]

const inputClass =
  'w-full rounded-xl border border-ice bg-background px-4 py-3 text-sm font-medium text-navy outline-none transition-colors focus:border-accent'

export default function SalaryPlannerPage() {
  const payday = useFinanceStore(state => state.payday)
  const period = payPeriod(payday)
  const reserve = useFinanceStore(state => state.reserve)
  const { t } = useTranslation()

  const navigate = useNavigate()

  const {
    monthlyIncome,
    incomeSources,
    savingsPercentage,
    savingsMode,
    expenses,
    weeksPerMonth,
    setSalaryPlan,
  } = useFinanceStore()

  // Local form state
  const [incomeInput, setIncomeInput] = useState(
    String(Math.max(0, monthlyIncome - sumIncomeSources(incomeSources)))
  )

  const [sources, setSources] = useState(incomeSources)

  const [mode, setMode] =
    useState<SavingsMode>(savingsMode)

  const [recommended, setRecommended] = useState(
    recommendedPlans.includes(savingsPercentage)
      ? savingsPercentage
      : 50
  )

  const [customPercentage, setCustomPercentage] =
    useState(String(savingsPercentage))

  const [customAmount, setCustomAmount] = useState(
    String(
      Math.round(monthlyIncome * savingsPercentage / 100)
    )
  )

  // Income validation
  const primaryIncome = Number(incomeInput)
  const income = primaryIncome + sumIncomeSources(sources)

  const validIncome =
    Number.isSafeInteger(primaryIncome) && primaryIncome >= 0 &&
    Number.isSafeInteger(income) &&
    income > 0

  const previewIncome = validIncome ? income : 0

  // Calculate savings
  const selectedPercentage =
    mode === 'recommended'
      ? recommended
      : Number(customPercentage)

  const validSavings =
    mode === 'amount'
      ? customAmount.trim() !== '' &&
        Number.isSafeInteger(Number(customAmount)) &&
        Number(customAmount) >= 0 &&
        Number(customAmount) <= previewIncome
      : Number.isFinite(selectedPercentage) &&
        selectedPercentage >= 0 &&
        selectedPercentage <= 100 &&
        (
          mode !== 'percentage' ||
          customPercentage.trim() !== ''
        )

  const plannedSavings = validSavings
    ? mode === 'amount'
      ? Number(customAmount)
      : Math.round(
          previewIncome * selectedPercentage / 100
        )
    : 0

  const percentage = previewIncome > 0
    ? mode === 'amount'
      ? plannedSavings / previewIncome * 100
      : validSavings
        ? selectedPercentage
        : 0
    : 0

  // Financial calculations
  const livingBudget =
    previewIncome - plannedSavings

  const totalExpenses = expenses.reduce(
    (total, expense) =>
      total +
      calculateExpense(expense, weeksPerMonth, period).monthly,
    0
  )

  const remainingBudget =
    livingBudget - totalExpenses - reserve

  const yearlySavings = plannedSavings * 12

  const afterExpenses = Math.max(0, previewIncome - totalExpenses - reserve)

  const hasDeficit = remainingBudget < 0

  const canSave = validIncome && validSavings

  // Find the highest preset that covers planned expenses
  const suggestedPlan = [...recommendedPlans]
    .reverse()
    .find(
      (plan) =>
        validIncome && totalExpenses > 0 &&
        previewIncome -
          Math.round(previewIncome * plan / 100) >=
          totalExpenses + reserve
    )

  const handleSave = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!canSave) return

    setSalaryPlan(
      previewIncome,
      percentage,
      mode,
      sources.map(source => ({ ...source, name: source.name.trim() }))
    )

    navigate(totalExpenses > 0 ? '/' : '/budget-planner')
  }

  function updateSource(id: string, updates: Partial<Pick<IncomeSource, 'name' | 'amount'>>) {
    setSources(previous => previous.map(source => source.id === id ? { ...source, ...updates } : source))
  }

  const summaryItems = [
    {
      label: t("Total income per month"),
      value: previewIncome,
    },
    {
      label: t("Planned Savings"),
      value: plannedSavings,
    },
    {
      label: t("Living Budget"),
      value: livingBudget,
    },
    {
      label: t("Estimated Expenses"),
      value: totalExpenses,
    },
  ]

  return (
    <div className="space-y-6">

      <PageIntro title={t("Income and Savings")}
        description={t("Enter your take-home income and decide how much to put aside each payday.")} />

      <form
        onSubmit={handleSave}
        className="grid grid-cols-1 items-start gap-6 xl:grid-cols-5"
      >

        {/* Form Section */}
        <div className="min-w-0 space-y-6 xl:col-span-3">

          {/* Monthly Income */}
          <AnimatedCard hover={false}>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-ice p-3 text-secondary">
                <Wallet size={23} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-navy">
                  {t("Monthly Income")}
                </h2>

                <p className="text-xs text-muted">
                  {t("Start with regular income. Add side income if you have it.")}
                </p>
              </div>
            </div>

            <label className="mt-6 block text-sm font-medium text-navy">
              {t("Main monthly income (Rp)")}

              <CurrencyInput
                min={0}
                value={incomeInput}
                onValueChange={(digits) =>
                  setIncomeInput(digits)
                }
                className={`${inputClass} mt-2`}
                placeholder="4500000"
              />
            </label>

            <div className="mt-4">
              <FeatureDetails title={t("Add other income sources")}>
                <p className="text-sm text-muted">{t("Use the monthly amount you expect to receive from each source.")}</p>
                {sources.map((source, index) => (
                  <div key={source.id} className="grid gap-2 rounded-xl bg-background p-3 sm:grid-cols-2">
                    <label className="text-sm">
                      {t("Income source {{number}}", { number: index + 1 })}
                      <input value={source.name} maxLength={60} className={`${inputClass} mt-1`}
                        onChange={event => updateSource(source.id, { name: event.target.value })} />
                    </label>
                    <label className="text-sm">
                      {t("Monthly amount (Rp)")}
                      <CurrencyInput value={source.amount || ''} placeholder="0" className={`${inputClass} mt-1`}
                        onValueChange={value => updateSource(source.id, { amount: Number(value) })} />
                    </label>
                    <button type="button" className="justify-self-start text-sm font-semibold text-danger hover:underline"
                      onClick={() => setSources(previous => previous.filter(item => item.id !== source.id))}>
                      {t("Remove income source {{number}}", { number: index + 1 })}
                    </button>
                  </div>
                ))}
                <motion.button type="button" whileTap={{ scale: 0.97 }} className="rounded-xl bg-ice px-4 py-2 text-sm font-semibold text-primary"
                  onClick={() => setSources(previous => [...previous, { id: crypto.randomUUID(), name: '', amount: 0 }])}>
                  {t("Add income source")}
                </motion.button>
              </FeatureDetails>
            </div>

            {!validIncome && (
              <p className="mt-2 text-xs text-danger">
                {t("Enter at least one income amount above zero.")}
              </p>
            )}
          </AnimatedCard>

          {/* Savings Strategy */}
          <AnimatedCard hover={false} delay={0.1}>

            <h2 className="text-lg font-bold text-navy">
              {t("Savings Strategy")}
            </h2>

            <p className="mt-1 text-xs text-muted">
              {t("This amount covers your purchase goals and savings for later.")}
            </p>

            <label className="mt-5 block text-sm font-medium text-navy">
              {t("Monthly Savings Amount (Rp)")}
              <CurrencyInput
                min={0}
                max={previewIncome}
                required
                value={mode === 'amount' ? customAmount : String(plannedSavings)}
                onValueChange={digits => {
                  setMode('amount')
                  setCustomAmount(digits)
                }}
                className={`${inputClass} mt-2`}
              />
            </label>

            {totalExpenses > 0 ? (
              <div className="mt-4 rounded-xl bg-ice p-4 text-sm">
                <p>{t("After expenses and your cash buffer, you can save up to {{amount}}.", { amount: formatCurrency(afterExpenses) })}</p>
                <motion.button
                  type="button"
                  disabled={!validIncome}
                  whileTap={{ scale: 0.97 }}
                  className="mt-2 font-semibold text-primary underline disabled:opacity-50"
                  onClick={() => {
                    setMode('amount')
                    setCustomAmount(String(afterExpenses))
                  }}
                >
                  {t("Use this amount")}
                </motion.button>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">{t("Save your income first. Add expenses to see how much you can save.")}</p>
            )}

            <div className="mt-5">
              <FeatureDetails title={t("Set savings by percentage")}>
                <div className="space-y-3">

                  {strategies.map((strategy) => {
                    const Icon = strategy.icon
                    const isActive = mode === strategy.id

                    return (
                      <motion.button
                        key={strategy.id}
                        type="button"
                        aria-pressed={isActive}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => {
                          if (strategy.id === 'percentage' && mode !== 'percentage') {
                            setCustomPercentage(String(Number(percentage.toFixed(2))))
                          }
                          setMode(strategy.id)
                        }}
                        className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors ${
                          isActive
                            ? 'border-accent bg-ice'
                            : 'border-ice hover:bg-background'
                        }`}
                      >
                        <div className="shrink-0 rounded-xl bg-surface p-3 text-secondary">
                          <Icon size={22} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold text-navy">
                            {t(strategy.title)}
                          </h3>

                          <p className="mt-1 text-xs text-muted">
                            {t(strategy.description)}
                          </p>
                        </div>

                        <div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          isActive
                            ? 'border-accent bg-accent text-white'
                            : 'border-muted/40'
                        }`}>
                          {isActive && <CheckCircle size={14} />}
                        </div>

                      </motion.button>
                    )
                  })}

                </div>

                {/* Recommended Mode */}
                {mode === 'recommended' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6"
                  >
                    <p className="mb-3 text-sm font-semibold text-navy">
                      {t("Choose your allocation")}
                    </p>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

                      {recommendedPlans.map((plan) => (
                        <motion.button
                          key={plan}
                          type="button"
                          aria-pressed={recommended === plan}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setRecommended(plan)}
                          className={`rounded-2xl border p-4 text-center transition-colors ${
                            recommended === plan
                              ? 'border-primary bg-primary text-white'
                              : 'border-ice bg-background text-navy'
                          }`}
                        >
                          <p className="text-2xl font-extrabold">
                            {plan}%
                          </p>

                          <p className="mt-2 text-xs font-semibold">
                            {formatCurrency(
                              previewIncome * plan / 100
                            )}
                          </p>

                          {suggestedPlan === plan && (
                            <p className="mt-2 text-xs font-medium">
                              {t("Suggested")}
                            </p>
                          )}
                        </motion.button>
                      ))}

                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-muted">
                      {totalExpenses === 0
                        ? t("Add expenses before choosing a percentage.")
                        : suggestedPlan !== undefined
                        ? t("The {{rate}}% preset covers your current planned expenses. Review any additional spending before choosing.", { rate: suggestedPlan })
                        : t("None of these presets covers your current planned expenses. Try a custom allocation.")}
                    </p>
                  </motion.div>
                )}

                {/* Custom Percentage Mode */}
                {mode === 'percentage' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6"
                  >
                    <label className="block text-sm font-medium text-navy">
                      {t("Savings Percentage (%)")}

                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="any"
                        required
                        value={customPercentage}
                        onChange={(e) =>
                          setCustomPercentage(e.target.value)
                        }
                        className={`${inputClass} mt-2`}
                      />
                    </label>

                    <input
                      type="range"
                      aria-label={t("Savings percentage")}
                      min={0}
                      max={100}
                      step={1}
                      value={Math.min(
                        100,
                        Math.max(0, Number(customPercentage) || 0)
                      )}
                      onChange={(e) =>
                        setCustomPercentage(e.target.value)
                      }
                      className="mt-5 w-full accent-secondary"
                    />

                    <div className="mt-2 flex justify-between text-xs text-muted">
                      <span>0%</span>
                      <span>50%</span>
                      <span>100%</span>
                    </div>
                  </motion.div>
                )}

              </FeatureDetails>
            </div>

            {!validSavings && (
              <p className="mt-3 text-xs text-danger">
                {t("Enter a valid savings allocation that does not exceed your monthly income.")}
              </p>
            )}

          </AnimatedCard>

        </div>

        {/* Plan Summary */}
        <div className="min-w-0 xl:col-span-2">

          <AnimatedCard hover={false} delay={0.2}>

            <h2 className="text-lg font-bold text-navy">
              {t("Your Plan Summary")}
            </h2>

            <p className="mt-1 text-xs text-muted">
              {t("Preview your monthly allocation in real time.")}
            </p>

            {/* Allocation Donut */}
            <div className="my-7 flex justify-center">

              <div
                className="flex h-48 w-48 items-center justify-center rounded-full"
                style={{
                  background: validIncome
                    ? `conic-gradient(
                        #0F5E83 0% ${percentage}%,
                        #98D5EE ${percentage}% 100%
                      )`
                    : '#E1F2FA',
                }}
              >
                <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full bg-white">

                  <p className="text-3xl font-extrabold text-navy">
                    {Number(percentage.toFixed(2))}%
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    {t("Savings Rate")}
                  </p>

                </div>
              </div>

            </div>

            {/* Allocation Legend */}
            <div className="flex flex-wrap justify-center gap-5 text-xs text-muted">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-secondary" />
                {t("Savings")}
              </div>

              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-light-blue" />
                {t("Living Budget")}
              </div>
            </div>

            {/* Summary Details */}
            <div className="mt-6 space-y-4 border-t border-ice pt-5">

              {summaryItems.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3"
                >
                  <p className="text-sm text-muted">
                    {item.label}
                  </p>

                  <p className="text-right text-sm font-bold text-navy">
                    {formatCurrency(item.value)}
                  </p>
                </div>
              ))}

            </div>

            {/* Remaining Budget */}
            <div className="mt-6 rounded-2xl bg-navy p-5 text-white">
              <p className="text-xs text-light-blue">
                {t("Remaining Budget")}
              </p>

              <p className={`mt-2 text-2xl font-extrabold tabular-nums ${
                hasDeficit ? 'text-red-300' : 'text-white'
              }`}>
                {formatCurrency(remainingBudget)}
              </p>
            </div>

            {/* Budget Validation */}
            {canSave && (
              <div
                role="status"
                className={`mt-4 flex items-start gap-2 rounded-xl p-3 text-xs leading-relaxed ${
                  hasDeficit
                    ? 'bg-danger/10 text-danger'
                    : 'bg-success/10 text-success'
                }`}
              >
                {hasDeficit ? (
                  <>
                    <AlertTriangle size={18} className="shrink-0" />

                    <span>
                      {t("Your savings plan is over budget by")}{' '}
                      {formatCurrency(Math.abs(remainingBudget))}{t(". Try a smaller savings amount.")}
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle size={18} className="shrink-0" />
                    <span>{t("Your planned expenses are covered.")}</span>
                  </>
                )}
              </div>
            )}

            <div className="mt-5">
              <FeatureDetails title={t("See 12-month estimate")}>
                <div className="rounded-xl bg-background p-4">
                  <p className="text-xs text-muted">
                    {t("Projected Savings in 12 Months")}
                  </p>

                  <p className="mt-2 text-xl font-extrabold text-secondary">
                    {formatCurrency(yearlySavings)}
                  </p>

                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {t("Assumes the same monthly savings contribution.")}
                  </p>
                </div>
              </FeatureDetails>
            </div>

            {/* Save Button */}
            <motion.button
              type="submit"
              disabled={!canSave}
              whileTap={canSave ? { scale: 0.98 } : undefined}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-secondary disabled:opacity-50"
            >
              <Save size={18} />
              {t("Save Plan")}
            </motion.button>

          </AnimatedCard>

        </div>

      </form>
    </div>
  )
}
