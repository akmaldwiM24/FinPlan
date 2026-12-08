import PageIntro from '../../components/ui/PageIntro'
import FeatureDetails from '../../components/ui/FeatureDetails'
import UnexpectedFund from './UnexpectedFund'
import GoalSimulator from '../overview/components/GoalSimulator'
import { payPeriod } from '../../utils/financeCalculator'
import { CurrencyInput } from '../../components/ui/CurrencyInput'
import { useTranslation } from 'react-i18next'

import { useState, useRef, useEffect } from 'react'
import type { FormEvent } from 'react'

import {
  Target,
  Plus,
  Pencil,
  Trash2,
  PiggyBank,
  Wallet,
  Trophy,
  Sparkles,
  AlertTriangle,
  X,
} from 'lucide-react'

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from 'motion/react'

import AnimatedCard from '../../components/ui/AnimatedCard'

import { useGoalStore } from '../../stores/useGoalStore'
import { useFinanceStore } from '../../stores/useFinanceStore'

import { formatCurrency } from '../../utils/formatCurrency'
import { calculateFinance } from '../../utils/financeCalculator'

import { scrollToElement } from '../../utils/scrollToElement'

import {
  calculateGoal,
  calculateGoalFundingTotals,
  getGoalFunding,
  getEmergencyFund,
  calculateSmartAllocation,
  getEstimatedDate,
} from '../../utils/goalCalculator'

import type {
  Goal,
  GoalPriority,
} from '../../types/goal'

const fundingSources = [
  { id: 'savings', label: 'Savings only' },
  { id: 'buffer', label: 'Cash buffer only' },
  { id: 'both', label: 'Both' },
] as const
type FundingSource = (typeof fundingSources)[number]['id']

const emptyForm = {
  name: '',
  category: 'Other',
  targetAmount: '',
  savedAmount: '0',
  monthlyAllocation: '0',
  cashBufferAllocation: '0',
  priority: 'medium' as GoalPriority,
  targetDate: '',
}

const categories = [
  'Electronics',
  'Vehicle',
  'Emergency Fund',
  'Travel',
  'Education',
  'Property',
  'Other',
]

const inputClass =
  'mt-2 w-full rounded-xl border border-ice bg-background px-4 py-3 text-sm text-navy outline-none focus:border-accent'

export default function GoalsPage() {
  const payday = useFinanceStore(state => state.payday)
  const period = payPeriod(payday)
  const reserve = useFinanceStore(state => state.reserve)
  const { t } = useTranslation()

  const {
    goals,
    addGoal,
    updateGoal,
    removeGoal,
    addSavings,
  } = useGoalStore()

  const {
    monthlyIncome,
    savingsPercentage,
    expenses,
    weeksPerMonth,
  } = useFinanceStore()

  const reduceMotion = useReducedMotion()

  const [isFormOpen, setIsFormOpen] = useState(false)

  const [editingId, setEditingId] =
    useState<string | null>(null)

  const [form, setForm] = useState(emptyForm)
  const [fundingSource, setFundingSource] = useState<FundingSource>('savings')

  const [allocationMode, setAllocationMode] =
  useState<'recommended' | 'custom'>('recommended')

  const [allocationPercentage, setAllocationPercentage] =
  useState(50)
  const [error, setError] = useState('')

  const formRef = useRef<HTMLElement>(null)

  const [scrollRequest, setScrollRequest] = useState(0)

  const [depositId, setDepositId] =
    useState<string | null>(null)

  const [depositAmount, setDepositAmount] =
        useState('')

    const [depositError, setDepositError] =
        useState('')

        useEffect(() => {
    if (!isFormOpen || !formRef.current) return

    const frame = requestAnimationFrame(() => {
        if (formRef.current) {
        formRef.current.querySelector<HTMLInputElement>('input[type="text"]')?.focus({ preventScroll: true })
        scrollToElement(formRef.current, -84)
        }
    })

    return () => cancelAnimationFrame(frame)
    }, [isFormOpen, scrollRequest])

  // Financial calculations
  const {
    plannedSavings,
    remainingBudget,
    savingsCapacity,
    availableBuffer,
  } = calculateFinance(
    monthlyIncome,
    savingsPercentage,
    expenses,
    weeksPerMonth, period, reserve
  )

  const emergencyFund = getEmergencyFund(goals)
  const purchaseGoals = goals.filter(goal => goal.id !== emergencyFund?.id)
  const totalFunding = calculateGoalFundingTotals(goals)
  const totalAllocation = totalFunding.savings + totalFunding.buffer
  const affordableSavings = Math.min(plannedSavings, savingsCapacity)
  const availableAllocation = affordableSavings - totalFunding.savings
  const bufferLeft = availableBuffer - totalFunding.buffer

  const totalSaved = purchaseGoals.reduce(
    (total, goal) => total + goal.savedAmount,
    0
  )

  const completedGoals = purchaseGoals.filter(
    (goal) => calculateGoal(goal).isCompleted
  ).length

  const otherFunding = calculateGoalFundingTotals(goals.filter(goal => goal.id !== editingId))
  const availableForForm = Math.max(0, affordableSavings - otherFunding.savings)
  const bufferForForm = Math.max(0, availableBuffer - otherFunding.buffer)

  const smartAllocation = calculateSmartAllocation(
    Number(form.targetAmount),
    Number(form.savedAmount),
    availableForForm,
    form.targetDate,
    allocationPercentage
  )

  const savingsContribution = fundingSource === 'buffer' ? 0
    : allocationMode === 'recommended' ? smartAllocation?.recommendedAllocation ?? 0
      : Number(form.monthlyAllocation)
  const bufferContribution = fundingSource === 'savings' ? 0 : Number(form.cashBufferAllocation)
  const selectedAllocation = savingsContribution + bufferContribution
  const fundingLimitError = savingsContribution > availableForForm
    ? 'Your goal contribution is higher than the available savings.'
    : bufferContribution > bufferForForm ? 'Your goal contribution is higher than the available cash buffer.' : null

  const remainingTarget =
    smartAllocation?.remainingAmount ?? 0

  const estimatedCompletion =
    !smartAllocation
      ? null
      : remainingTarget === 0
        ? 0
        : selectedAllocation > 0
          ? Math.ceil(
              remainingTarget / selectedAllocation
            )
          : null


  // Open Create Form
    const handleCreate = () => {
    setEditingId(null)
    setForm({ ...emptyForm })
    setFundingSource('savings')

    setAllocationMode('recommended')
    setAllocationPercentage(50)

    setError('')
    setIsFormOpen(true)
    setScrollRequest((prev) => prev + 1)
  }

  // Open Edit Form
  const handleEdit = (goal: Goal) => {
    const funding = getGoalFunding(goal)
    setFundingSource(funding.buffer === 0 ? 'savings' : funding.savings === 0 ? 'buffer' : 'both')
    setAllocationMode('custom')
    setAllocationPercentage(50)
    setEditingId(goal.id)

    setForm({
      name: goal.name,
      category: goal.category,
      targetAmount: String(goal.targetAmount),
      savedAmount: String(goal.savedAmount),
      monthlyAllocation: String(funding.savings),
      cashBufferAllocation: String(funding.buffer),
      priority: goal.priority,
      targetDate: goal.targetDate,
    })

    setError('')
    setIsFormOpen(true)
    setScrollRequest((prev) => prev + 1)
  }

  // Save Goal
  const handleSave = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    const payload = {
      name: form.name,
      category: form.category,
      targetAmount: Number(form.targetAmount),
      savedAmount: Number(form.savedAmount),
      monthlyAllocation: selectedAllocation,
      cashBufferAllocation: bufferContribution,
      priority: form.priority,
      targetDate: form.targetDate,
    }

    const result = editingId
      ? updateGoal(editingId, payload)
      : addGoal(payload)

    if (result) {
      setError(result)
      return
    }

    setError('')
    setIsFormOpen(false)
    setEditingId(null)
  }

  // Delete Goal
  const handleDelete = (goal: Goal) => {
    const confirmed = window.confirm(
      t("Delete \"{{name}}\"? Its saved progress will also be removed.", { name: goal.name })
    )

    if (!confirmed) return

    removeGoal(goal.id)

    if (editingId === goal.id) {
      setIsFormOpen(false)
      setEditingId(null)
    }
  }

  // Confirm Savings Deposit
  const handleDeposit = (
    event: FormEvent<HTMLFormElement>,
    id: string
  ) => {
    event.preventDefault()

    const result = addSavings(
      id,
      Number(depositAmount)
    )

    if (result) {
      setDepositError(result)
      return
    }

    setDepositId(null)
    setDepositAmount('')
    setDepositError('')
  }

  const summaryItems = [
    {
      label: t("Total Goals"),
      value: String(purchaseGoals.length),
      icon: Target,
    },
    {
      label: t("Total Saved"),
      value: formatCurrency(totalSaved),
      icon: PiggyBank,
    },
    {
      label: t("Monthly Allocation"),
      value: formatCurrency(totalAllocation),
      icon: Wallet,
    },
    {
      label: t("Completed Goals"),
      value: `${completedGoals} / ${purchaseGoals.length}`,
      icon: Trophy,
    },
  ]

  return (
    <div className="space-y-8">

      <PageIntro title={t("Financial Goals")}
        description={t("Give your goal a name and price. FinPlan shows how many paydays you need.")} action={
          <motion.button type="button" whileTap={{ scale: 0.98 }} onClick={handleCreate}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-navy">
            <Plus size={18} aria-hidden="true" /> {t("Create Goal")}
          </motion.button>
        } />

      {/* Create / Edit Form */}
      <AnimatePresence>
        {isFormOpen && (
          <motion.section
            ref={formRef}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border border-ice bg-surface p-6 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-navy">
                {editingId ? t("Edit Goal") : t("Create New Goal")}
              </h2>

              <button
                type="button"
                aria-label={t("Close goal form")}
                onClick={() => setIsFormOpen(false)}
                className="rounded-lg p-2 text-muted hover:bg-ice"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">

                <label className="text-sm font-medium text-navy">
                  {t("Goal Name")}

                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={form.name}
                    placeholder={t("e.g. Buy a new laptop")}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        name: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </label>

                <label className="text-sm font-medium text-navy">
                  {t("Target Amount (Rp)")}

                  <CurrencyInput
                    required
                    min={1}
                    value={form.targetAmount}
                    onValueChange={(digits) =>
                      setForm({
                        ...form,
                        targetAmount: digits,
                      })
                    }
                    className={inputClass}
                  />
                </label>

                <label className="text-sm font-medium text-navy">
                  {t("Actual Savings (Rp)")}

                  <CurrencyInput
                    min={0}
                    required
                    readOnly={!!editingId}
                    value={form.savedAmount}
                    onValueChange={(digits) =>
                      setForm({
                        ...form,
                        savedAmount: digits,
                      })
                    }
                    className={inputClass}
                  />
                </label>

              </div>

              <fieldset className="mt-5 space-y-3 rounded-2xl border border-ice p-4">
                <legend className="px-1 text-sm font-semibold text-navy">{t("Where will the money for this goal come from?")}</legend>
                <div className="grid gap-2 sm:grid-cols-3">
                  {fundingSources.map(source => (
                    <label key={source.id} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium ${
                      fundingSource === source.id ? 'border-accent bg-ice' : 'border-ice hover:bg-background'
                    }`}>
                      <input type="radio" name="goal-funding" value={source.id} className="accent-accent"
                        checked={fundingSource === source.id} onChange={() => {
                          setFundingSource(source.id)
                          if (source.id !== 'savings') setAllocationMode('custom')
                          setError('')
                        }} />
                      {t(source.label)}
                    </label>
                  ))}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {fundingSource !== 'buffer' && <label className="text-sm font-medium text-navy">
                    {t("From savings per payday (Rp)")}
                    <CurrencyInput min={0} required
                      value={allocationMode === 'custom' ? form.monthlyAllocation : String(savingsContribution)}
                      onValueChange={digits => {
                        setAllocationMode('custom')
                        setForm(previous => ({ ...previous, monthlyAllocation: digits }))
                        setError('')
                      }}
                      className={inputClass}
                    />
                    <span className="mt-2 block text-xs text-muted">
                      {t("Available: {{amount}}", { amount: formatCurrency(availableForForm) })}
                    </span>
                  </label>}
                  {fundingSource !== 'savings' && <label className="text-sm font-medium text-navy">
                    {t("From cash buffer per payday (Rp)")}
                    <CurrencyInput min={0} required value={form.cashBufferAllocation}
                      onValueChange={digits => {
                        setForm(previous => ({ ...previous, cashBufferAllocation: digits }))
                        setError('')
                      }}
                      className={inputClass}
                    />
                    <span className="mt-2 block text-xs text-muted">
                      {t("Available: {{amount}}", { amount: formatCurrency(bufferForForm) })}
                    </span>
                  </label>}
                </div>
                <p className="font-semibold text-primary">
                  {t("Total contribution per payday: {{amount}}", { amount: formatCurrency(selectedAllocation) })}
                </p>
                {fundingSource !== 'savings' && <p className="text-xs text-muted">
                  {t(reserve === 0
                    ? "Set a cash buffer under Overview before using this source."
                    : "Money assigned from the cash buffer reduces the buffer you can use for other needs.")}
                </p>}
              </fieldset>

              <div className="mt-5">
                <FeatureDetails title={t("More goal options")}>
                  <div className="grid gap-4 md:grid-cols-3">
                    <label className="text-sm font-medium text-navy">
                      {t("Category")}

                      <select
                        value={form.category}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            category: e.target.value,
                          })
                        }
                        className={inputClass}
                      >
                        {categories.map((category) => (
                          <option
                            key={category}
                            value={category}
                          >
                            {t(category)}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="text-sm font-medium text-navy">
                      {t("Priority")}

                      <select
                        value={form.priority}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            priority:
                              e.target.value as GoalPriority,
                          })
                        }
                        className={inputClass}
                      >
                        <option value="high">{t("High")}</option>
                        <option value="medium">{t("Medium")}</option>
                        <option value="low">{t("Low")}</option>
                      </select>
                    </label>

                    <label className="text-sm font-medium text-navy">
                      {t("Target Date (Optional)")}

                      <input
                        type="month"
                        value={form.targetDate}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            targetDate: e.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </label>

                  </div>
                </FeatureDetails>
              </div>

              {fundingSource === 'savings' && <div className="mt-3">
                <FeatureDetails title={t("See other ways to save for this goal")}>

                  <div className="mt-6 rounded-2xl border border-ice bg-background p-5">

                    <div className="flex items-center gap-2 text-secondary">
                      <Sparkles size={21} />

                      <h3 className="font-bold text-navy">
                        {t("Smart Goal Allocation")}
                      </h3>
                    </div>

                    <p className="mt-2 text-xs text-muted">
                      {t("Let FinPlan calculate how much you need to save each month.")}
                    </p>

                    {/* Allocation Mode */}
                    <div className="mt-5 grid grid-cols-2 gap-3 [overflow-wrap:anywhere]">
                      {(['recommended', 'custom'] as const).map(
                        (mode) => (
                          <button
                            key={mode}
                            type="button"
                            aria-pressed={allocationMode === mode}
                            onClick={() => {
                              if (
                                mode === 'custom' &&
                                allocationMode === 'recommended'
                              ) {
                                setForm({
                                  ...form,
                                  monthlyAllocation:
                                    String(savingsContribution),
                                })
                              }

                              setAllocationMode(mode)
                            }}
                            className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
                              allocationMode === mode
                                ? 'border-primary bg-primary text-white'
                                : 'border-ice bg-surface text-muted'
                            }`}
                          >
                            {mode === 'recommended'
                              ? t("Recommended")
                              : t("Custom")}
                          </button>
                        )
                      )}
                    </div>

                    {/* Available Savings */}
                    <div className="mt-4 rounded-xl bg-ice p-4">
                      <p className="text-xs text-secondary">
                        {t("Available after other goals")}
                      </p>

                      <p className="mt-1 text-xl font-extrabold text-primary">
                        {formatCurrency(availableForForm)}
                      </p>
                    </div>

                    {/* Recommended Mode */}
                    {allocationMode === 'recommended' && (
                      <div className="mt-5 space-y-4">

                        {!smartAllocation ? (
                          <p className="rounded-xl bg-surface p-4 text-sm text-muted">
                            {t("Enter a valid target amount and actual savings to get your recommendation.")}
                          </p>
                        ) : (
                          <>
                            {/* Flexible Saving Pace */}
                            {!form.targetDate && (
                              <>
                                <p className="text-sm font-semibold text-navy">
                                  {t("Choose your saving pace")}
                                </p>

                                <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                                  {[
                                    {
                                      name: 'Relaxed',
                                      percentage: 25,
                                    },
                                    {
                                      name: 'Balanced',
                                      percentage: 50,
                                    },
                                    {
                                      name: 'Accelerated',
                                      percentage: 75,
                                    },
                                  ].map((preset) => {
                                    const option =
                                      calculateSmartAllocation(
                                        Number(form.targetAmount),
                                        Number(form.savedAmount),
                                        availableForForm,
                                        '',
                                        preset.percentage
                                      )

                                    const isSelected =
                                      allocationPercentage ===
                                      preset.percentage

                                    return (
                                      <button
                                        key={preset.name}
                                        type="button"
                                        aria-pressed={isSelected}
                                        onClick={() =>
                                          setAllocationPercentage(
                                            preset.percentage
                                          )
                                        }
                                        className={`rounded-xl border p-4 text-left transition-colors ${
                                          isSelected
                                            ? 'border-accent bg-ice'
                                            : 'border-ice bg-surface hover:border-accent'
                                        }`}
                                      >
                                        <p className="text-sm font-bold text-navy">
                                          {t(preset.name)}
                                        </p>

                                        <p className="mt-1 text-xs text-muted">
                                          {preset.percentage}{t("% of available savings")}
                                        </p>

                                        <p className="mt-4 text-lg font-extrabold text-primary">
                                          {formatCurrency(
                                            option?.recommendedAllocation ?? 0
                                          )}
                                        </p>

                                        <p className="text-xs text-muted">
                                          {t("/ month")}
                                        </p>

                                        <p className="mt-3 text-xs font-medium text-secondary">
                                          {option?.estimatedMonths == null
                                            ? t("Not estimated")
                                            : option.estimatedMonths === 0
                                              ? t("Completed")
                                              : t("{{number}} months", { number: option.estimatedMonths })}
                                        </p>
                                      </button>
                                    )
                                  })}
                                </div>
                              </>
                            )}

                            {/* Target Date Recommendation */}
                            {form.targetDate && (
                              <div className="rounded-xl border border-ice bg-surface p-4">

                                {smartAllocation.targetMonths !== null &&
                                smartAllocation.targetMonths > 0 ? (
                                  <>
                                    <p className="text-xs text-muted">
                                      {t("Required Monthly Allocation")}
                                    </p>

                                    <p className="mt-2 text-2xl font-extrabold text-primary">
                                      {formatCurrency(
                                        smartAllocation.requiredAllocation ?? 0
                                      )}
                                    </p>

                                    <p className="mt-2 text-xs text-muted">
                                      {t("Target duration:")}
                                      {' '}
                                      {smartAllocation.targetMonths} {' '}{t("months")}
                                    </p>

                                    {!smartAllocation.isDeadlineFeasible && (
                                      <div className="mt-4 rounded-xl bg-warning/10 p-3">
                                        <p className="text-xs font-semibold text-warning">
                                          {t("Your target date is too ambitious.")}
                                        </p>

                                        <p className="mt-2 text-xs text-muted">
                                          {smartAllocation.earliestMonths === null
                                            ? t("No monthly savings available.")
                                            : t("Earliest completion: {{number}} months.", { number: smartAllocation.earliestMonths })}
                                        </p>
                                      </div>
                                    )}
                                  </>
                                ) : (
                                  <p className="text-xs text-warning">
                                    {t("Choose a future target month or remove the target date.")}
                                  </p>
                                )}

                              </div>
                            )}

                            {/* Final Recommendation */}
                            <div className="rounded-xl bg-primary p-5 text-white">
                              <p className="text-xs text-light-blue">
                                {t("Suggested Monthly Allocation")}
                              </p>

                              <p className="mt-2 text-2xl font-extrabold">
                                {formatCurrency(
                                  smartAllocation.recommendedAllocation
                                )}

                                <span className="text-sm font-medium">
                                  {t(" / month")}
                                </span>
                              </p>

                              <p className="mt-2 text-xs text-light-blue">
                                {t("Automatically calculated based on your available monthly savings.")}
                              </p>
                            </div>
                          </>
                        )}
                      </div>
                    )}

                  </div>
                </FeatureDetails>
              </div>}

              {/* Goal Preview */}
                {smartAllocation && (
                  <div className="mt-6 rounded-xl border border-ice bg-surface p-5">

                    <h4 className="text-sm font-bold text-navy">
                      {t("Goal Preview")}
                    </h4>

                    <div className="mt-4 grid grid-cols-1 gap-4 [overflow-wrap:anywhere] sm:grid-cols-2">

                      {[
                        {
                          label: t("Remaining Target"),
                          value: formatCurrency(remainingTarget),
                        },
                        {
                          label: t("Estimated Duration"),
                          value:
                            estimatedCompletion === null
                              ? t("Not estimated")
                              : estimatedCompletion === 0
                                ? t("Completed")
                                : t("{{number}} paydays", { number: estimatedCompletion }),
                        },
                        {
                          label: t("Estimated Completion"),
                          value: getEstimatedDate(
                            estimatedCompletion
                          ),
                        },
                        {
                          label: t("Unallocated Savings After Goal"),
                          value: formatCurrency(
                            availableForForm - savingsContribution
                          ),
                        },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-xl bg-background p-3"
                        >
                          <p className="text-xs text-muted">
                            {item.label}
                          </p>

                          <p className="mt-2 text-sm font-bold text-primary">
                            {item.value}
                          </p>
                        </div>
                      ))}

                    </div>

                    {fundingLimitError ? (
                      <p className="mt-4 rounded-xl bg-danger/10 p-3 text-xs text-danger">
                        {t(fundingLimitError)}
                      </p>
                    ) : remainingTarget > 0 &&
                      selectedAllocation <= 0 ? (
                      <p className="mt-4 rounded-xl bg-warning/10 p-3 text-xs text-warning">
                        {t("You can save this goal now and choose a savings amount later.")}
                      </p>
                    ) : (
                      <p className="mt-4 rounded-xl bg-success/10 p-3 text-xs text-success">
                        {t("This contribution fits the money available.")}
                      </p>
                    )}

                    {smartAllocation.targetMonths !== null &&
                      smartAllocation.targetMonths > 0 &&
                      remainingTarget > 0 &&
                      (
                        estimatedCompletion === null ||
                        estimatedCompletion >
                          smartAllocation.targetMonths
                      ) && (
                        <p className="mt-3 text-xs text-warning">
                          {t("Your current allocation may not meet your target date.")}
                        </p>
                      )}

                  </div>
                )}

              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-danger/10 p-3 text-sm text-danger"
                >
                  {t(error)}
                </p>
              )}

              <div className="mt-6 flex justify-end gap-3">

                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-xl border border-ice px-5 py-3 text-sm font-semibold text-muted"
                >
                  {t("Cancel")}
                </button>

                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.97 }}
                  className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-secondary"
                >
                  {t("Save Goal")}
                </motion.button>

              </div>

            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Goals List */}
      <section>

        <div className="mb-5 flex items-center justify-between gap-3">

          <div>
            <h2 className="text-xl font-bold text-navy">
              {t("My Goals")}
            </h2>

            <p className="mt-1 text-xs text-muted">
              {t("Tap Record savings when you put money toward a goal.")}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-bold text-white hover:bg-secondary"
          >
            <Plus size={17} />
            {t("Add Goal")}
          </button>

        </div>

        {purchaseGoals.length === 0 ? (
          <AnimatedCard hover={false}>
            <div className="py-12 text-center">
              <Target
                size={48}
                className="mx-auto text-accent"
              />

              <h3 className="mt-4 text-xl font-bold text-navy">
                {t("Your future starts here")}
              </h3>

              <p className="mt-2 text-sm text-muted">
                {t("Create your first financial goal.")}
              </p>

              <button
                type="button"
                onClick={handleCreate}
                className="mt-5 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white"
              >
                {t("Create First Goal")}
              </button>
            </div>
          </AnimatedCard>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

            <AnimatePresence>
              {purchaseGoals.map((goal) => {
                const {
                  remainingAmount,
                  progress,
                  isCompleted,
                  estimatedMonths,
                } = calculateGoal(goal)

                return (
                  <motion.div
                    layout
                    key={goal.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{
                      opacity: 0,
                      scale: 0.95,
                    }}
                    className="min-w-0"
                  >
                    <AnimatedCard hover={false}>

                      {/* Card Header */}
                      <div className="flex items-start gap-3">

                        <div className="rounded-xl bg-ice p-3 text-secondary">
                          {isCompleted
                            ? <Trophy size={24} />
                            : <Target size={24} />}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="wrap-break-word text-lg font-bold text-navy">
                            {goal.name}
                          </h3>

                          <p className="mt-1 text-xs text-muted">
                            {t(goal.category)}
                          </p>

                          <p className="mt-1 text-xs font-medium capitalize text-secondary">
                            {t(goal.priority)} {' '}{t("priority")}
                          </p>
                        </div>

                        <button
                          type="button"
                          aria-label={t("Edit {{name}}", { name: goal.name })}
                          onClick={() => handleEdit(goal)}
                          className="rounded-lg p-2 text-muted hover:bg-ice hover:text-primary"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          aria-label={t("Delete {{name}}", { name: goal.name })}
                          onClick={() => handleDelete(goal)}
                          className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>

                      {/* Progress */}
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-2xl font-extrabold text-navy">
                          {formatCurrency(
                            goal.savedAmount
                          )}
                        </p>

                        <p className="text-sm font-bold text-secondary">
                          {progress.toFixed(1)}%
                        </p>
                      </div>

                      <div
                        role="progressbar"
                        aria-label={goal.name}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={progress}
                        className="mt-3 h-3 overflow-hidden rounded-full bg-ice"
                      >
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${progress}%`,
                          }}
                          transition={{
                            duration:
                              reduceMotion ? 0 : 0.6,
                          }}
                          className={`h-full rounded-full ${
                            isCompleted
                              ? 'bg-success'
                              : 'bg-accent'
                          }`}
                        />
                      </div>

                      <p className="mt-3 text-xs text-muted">
                        {t("Target:")}{' '} {formatCurrency(
                          goal.targetAmount
                        )}
                      </p>

                      {/* Goal Details */}
                      <div className="mt-5 grid grid-cols-2 gap-3">

                        {[
                          {
                            label: t("Remaining Amount"),
                            value: formatCurrency(
                              remainingAmount
                            ),
                          },
                          {
                            label: t("Monthly Allocation"),
                            value: formatCurrency(
                              isCompleted
                                ? 0
                                : goal.monthlyAllocation
                            ),
                          },
                          {
                            label: t("Estimated Duration"),
                            value: isCompleted
                              ? t("Completed")
                              : estimatedMonths === null
                                ? t("Not estimated")
                                : t("{{number}} months", { number: estimatedMonths }),
                          },
                          {
                            label: t("Estimated Completion"),
                            value: getEstimatedDate(
                              estimatedMonths
                            ),
                          },
                        ].map((item) => (
                          <div
                            key={item.label}
                            className="rounded-xl bg-background p-3"
                          >
                            <p className="text-xs text-muted">
                              {item.label}
                            </p>

                            <p className="mt-2 text-sm font-bold text-primary">
                              {item.value}
                            </p>
                          </div>
                        ))}

                      </div>

                      {!isCompleted && (goal.cashBufferAllocation ?? 0) > 0 && <p className="mt-3 text-xs text-muted">
                        {t("{{savings}} from savings + {{buffer}} from cash buffer per payday.", {
                          savings: formatCurrency(getGoalFunding(goal).savings),
                          buffer: formatCurrency(getGoalFunding(goal).buffer),
                        })}
                      </p>}

                      {goal.targetDate && (
                        <p className="mt-4 text-xs text-muted">
                          {t("Target date:")}{' '} {goal.targetDate}
                        </p>
                      )}

                      {/* Completion State */}
                      {isCompleted ? (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-success/10 p-4 text-sm font-bold text-success"
                        >
                          <Trophy size={20} />
                          {t("Goal Completed!")}
                        </motion.div>
                      ) : depositId === goal.id ? (
                        <form
                          onSubmit={(e) =>
                            handleDeposit(e, goal.id)
                          }
                          className="mt-5 rounded-xl bg-background p-4"
                        >
                          <label className="text-xs font-medium text-navy">
                            {t("Actual Savings Deposit (Rp)")}

                            <CurrencyInput
                              required
                              min={1}
                              max={remainingAmount}
                              value={depositAmount}
                              onValueChange={(digits) =>
                                setDepositAmount(
                                  digits
                                )
                              }
                              className={inputClass}
                            />
                          </label>

                          {depositError && (
                            <p className="mt-2 text-xs text-danger">
                              {t(depositError)}
                            </p>
                          )}

                          <div className="mt-3 flex gap-2">

                            <button
                              type="button"
                              onClick={() =>
                                setDepositId(null)
                              }
                              className="rounded-lg border border-ice px-4 py-2 text-xs text-muted"
                            >
                              {t("Cancel")}
                            </button>

                            <button
                              type="submit"
                              className="flex-1 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white"
                            >
                              {t("Confirm Savings")}
                            </button>

                          </div>
                        </form>
                      ) : (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            setDepositId(goal.id)
                            setDepositAmount('')
                            setDepositError('')
                          }}
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white hover:bg-secondary"
                        >
                          <Plus size={18} />
                          {t("Add Savings")}
                        </motion.button>
                      )}

                    </AnimatedCard>
                  </motion.div>
                )
              })}
            </AnimatePresence>

          </div>
        )}

      </section>
      {purchaseGoals.some(goal => !calculateGoal(goal).isCompleted) &&
        <GoalSimulator savingsBudget={affordableSavings} onEdit={handleEdit} />}

      <UnexpectedFund />

      <FeatureDetails title={t("See totals for all goals")}>
        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {summaryItems.map((item, index) => {
            const Icon = item.icon

            return (
              <AnimatedCard
                key={item.label}
                delay={index * 0.1}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ice text-secondary">
                  <Icon size={23} />
                </div>

                <p className="mt-5 text-sm text-muted">
                  {item.label}
                </p>

                <p className="mt-2 text-xl font-extrabold text-navy xl:text-2xl">
                  {item.value}
                </p>
              </AnimatedCard>
            )
          })}
        </section>

        {/* Savings Allocation */}
        <AnimatedCard hover={false}>
          <h2 className="text-lg font-bold text-navy">
            {t("Savings Allocation")}
          </h2>

          <p className="mt-1 text-xs text-muted">
            {t("Manage how your monthly savings are distributed across active goals.")}
          </p>

          <div className="mt-5 flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-muted">
              {t("Allocated to goals from savings")}
            </span>

            <span className="font-bold text-primary">
              {formatCurrency(totalFunding.savings)}
              {' / '}
              {formatCurrency(affordableSavings)}
            </span>
          </div>

          <div className="mt-3 h-3 overflow-hidden rounded-full bg-ice">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${
                  affordableSavings > 0
                    ? Math.min(
                        100,
                        totalFunding.savings /
                          affordableSavings * 100
                      )
                    : totalFunding.savings > 0
                      ? 100
                      : 0
                }%`,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.5,
              }}
              className={`h-full rounded-full ${
                availableAllocation < 0
                  ? 'bg-danger'
                  : 'bg-accent'
              }`}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              {t("Unallocated Savings")}
            </p>

            <p className={`text-xl font-extrabold ${
              availableAllocation < 0
                ? 'text-danger'
                : 'text-primary'
            }`}>
              {formatCurrency(availableAllocation)}
            </p>
          </div>

          {totalFunding.buffer > 0 && <div className="mt-4 text-sm text-muted">
            {t("Goals use {{used}} from the cash buffer. Cash buffer left: {{left}}.", {
              used: formatCurrency(totalFunding.buffer), left: formatCurrency(Math.max(0, bufferLeft)),
            })}
          </div>}
          {bufferLeft < 0 && <p className="mt-2 text-sm text-danger">
            {t("Goals exceed your available cash buffer by {{amount}}.", { amount: formatCurrency(-bufferLeft) })}
          </p>}
          {availableAllocation < 0 && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-danger/10 p-3 text-xs text-danger">
              <AlertTriangle size={18} />
              {t("Your goal allocations exceed your planned savings. Reduce your allocations.")}
            </div>
          )}

          {remainingBudget < 0 && (
            <p className="mt-3 text-xs text-danger">
              {t("Your monthly financial plan has a budget deficit. Review your expenses before funding these goals.")}
            </p>
          )}
        </AnimatedCard>

      </FeatureDetails>
    </div>
  )
}
