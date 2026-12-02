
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

import { scrollToElement } from '../../hooks/useSmoothScroll'

import {
  calculateGoal,
  calculateTotalAllocation,
  calculateRecommendedAllocation,
  getEstimatedDate,
} from '../../utils/goalCalculator'

import type {
  Goal,
  GoalPriority,
} from '../../types/goal'

const emptyForm = {
  name: '',
  category: 'Other',
  targetAmount: '',
  savedAmount: '0',
  monthlyAllocation: '0',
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
        scrollToElement(formRef.current, -100)
        }
    })

    return () => cancelAnimationFrame(frame)
    }, [isFormOpen, scrollRequest])

  // Financial calculations
  const {
    plannedSavings,
    remainingBudget,
  } = calculateFinance(
    monthlyIncome,
    savingsPercentage,
    expenses,
    weeksPerMonth
  )

  const totalAllocation =
    calculateTotalAllocation(goals)

  const availableAllocation =
    plannedSavings - totalAllocation

  const totalSaved = goals.reduce(
    (total, goal) => total + goal.savedAmount,
    0
  )

  const completedGoals = goals.filter(
    (goal) => calculateGoal(goal).isCompleted
  ).length

  const allocationForOtherGoals =
    calculateTotalAllocation(
      goals.filter((goal) => goal.id !== editingId)
    )

  const availableForForm = Math.max(
    0,
    plannedSavings - allocationForOtherGoals
  )

  const recommendedAllocation =
    calculateRecommendedAllocation(
      Number(form.targetAmount),
      Number(form.savedAmount),
      form.targetDate
    )

  // Open Create Form
  const handleCreate = () => {
    setEditingId(null)
    setForm({ ...emptyForm })
    setError('')
    setIsFormOpen(true)
    setScrollRequest((prev) => prev + 1)
  }

  // Open Edit Form
  const handleEdit = (goal: Goal) => {
    setEditingId(goal.id)

    setForm({
      name: goal.name,
      category: goal.category,
      targetAmount: String(goal.targetAmount),
      savedAmount: String(goal.savedAmount),
      monthlyAllocation: String(
        goal.monthlyAllocation
      ),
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
      monthlyAllocation: Number(
        form.monthlyAllocation
      ),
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
      `Delete "${goal.name}"? Its saved progress will also be removed.`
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
      label: 'Total Goals',
      value: String(goals.length),
      icon: Target,
    },
    {
      label: 'Total Saved',
      value: formatCurrency(totalSaved),
      icon: PiggyBank,
    },
    {
      label: 'Monthly Allocation',
      value: formatCurrency(totalAllocation),
      icon: Wallet,
    },
    {
      label: 'Completed Goals',
      value: `${completedGoals} / ${goals.length}`,
      icon: Trophy,
    },
  ]

  return (
    <div className="space-y-8">

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-linear-to-br from-navy to-secondary p-7 text-white md:p-9"
      >
        <Target size={32} className="text-sky" />

        <h1 className="mt-4 text-3xl font-extrabold">
          Financial Goals
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-light-blue">
          Dream big. Plan smarter.
          Turn your financial ambitions into
          achievable milestones.
        </p>

        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleCreate}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-ice px-5 py-3 text-sm font-bold text-primary"
        >
          <Plus size={18} />
          Create Goal
        </motion.button>
      </motion.section>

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
          Savings Allocation
        </h2>

        <p className="mt-1 text-xs text-muted">
          Manage how your monthly savings are
          distributed across active goals.
        </p>

        <div className="mt-5 flex flex-wrap justify-between gap-2 text-sm">
          <span className="text-muted">
            Allocated to goals
          </span>

          <span className="font-bold text-primary">
            {formatCurrency(totalAllocation)}
            {' / '}
            {formatCurrency(plannedSavings)}
          </span>
        </div>

        <div className="mt-3 h-3 overflow-hidden rounded-full bg-ice">
          <motion.div
            initial={{ width: 0 }}
            animate={{
              width: `${
                plannedSavings > 0
                  ? Math.min(
                      100,
                      totalAllocation /
                        plannedSavings * 100
                    )
                  : totalAllocation > 0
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
            Unallocated Savings
          </p>

          <p className={`text-xl font-extrabold ${
            availableAllocation < 0
              ? 'text-danger'
              : 'text-primary'
          }`}>
            {formatCurrency(availableAllocation)}
          </p>
        </div>

        {availableAllocation < 0 && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-danger/10 p-3 text-xs text-danger">
            <AlertTriangle size={18} />
            Your goal allocations exceed your
            planned savings. Reduce your allocations.
          </div>
        )}

        {remainingBudget < 0 && (
          <p className="mt-3 text-xs text-danger">
            Your monthly financial plan has a
            budget deficit. Review your expenses
            before funding these goals.
          </p>
        )}
      </AnimatedCard>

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
                {editingId ? 'Edit Goal' : 'Create New Goal'}
              </h2>

              <button
                type="button"
                aria-label="Close goal form"
                onClick={() => setIsFormOpen(false)}
                className="rounded-lg p-2 text-muted hover:bg-ice"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">

                <label className="text-sm font-medium text-navy">
                  Goal Name

                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={form.name}
                    placeholder="e.g. Buy a new laptop"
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
                  Category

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
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-sm font-medium text-navy">
                  Target Amount (Rp)

                  <input
                    type="number"
                    required
                    min={1}
                    step={1}
                    value={form.targetAmount}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        targetAmount: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </label>

                <label className="text-sm font-medium text-navy">
                  Actual Savings (Rp)

                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    readOnly={!!editingId}
                    value={form.savedAmount}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        savedAmount: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </label>

                <label className="text-sm font-medium text-navy">
                  Monthly Allocation (Rp)

                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={form.monthlyAllocation}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        monthlyAllocation: e.target.value,
                      })
                    }
                    className={inputClass}
                  />

                  <span className="mt-2 block text-xs text-muted">
                    Available: {formatCurrency(
                      availableForForm
                    )}
                  </span>
                </label>

                <label className="text-sm font-medium text-navy">
                  Priority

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
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </label>

                <label className="text-sm font-medium text-navy">
                  Target Date (Optional)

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

              {/* Smart Recommendation */}
              {recommendedAllocation !== null &&
                Number(form.targetAmount) > 0 && (
                <div className="mt-6 rounded-2xl bg-ice p-5">

                  <div className="flex items-center gap-2 text-secondary">
                    <Sparkles size={20} />

                    <h3 className="text-sm font-bold">
                      Smart Recommendation
                    </h3>
                  </div>

                  <p className="mt-3 text-sm text-navy">
                    To reach your goal by the selected
                    date, allocate approximately:
                  </p>

                  <p className="mt-2 text-2xl font-extrabold text-primary">
                    {formatCurrency(
                      recommendedAllocation
                    )}
                    <span className="text-sm font-medium">
                      {' / month'}
                    </span>
                  </p>

                  {recommendedAllocation <=
                    availableForForm ? (
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          monthlyAllocation: String(
                            recommendedAllocation
                          ),
                        })
                      }
                      className="mt-4 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white"
                    >
                      Use Recommendation
                    </button>
                  ) : (
                    <p className="mt-3 text-xs text-danger">
                      This allocation exceeds your
                      available savings budget.
                      Consider extending the target date.
                    </p>
                  )}
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-danger/10 p-3 text-sm text-danger"
                >
                  {error}
                </p>
              )}

              <div className="mt-6 flex justify-end gap-3">

                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-xl border border-ice px-5 py-3 text-sm font-semibold text-muted"
                >
                  Cancel
                </button>

                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.97 }}
                  className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-secondary"
                >
                  Save Goal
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
              My Goals
            </h2>

            <p className="mt-1 text-xs text-muted">
              Track your financial milestones.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-bold text-white hover:bg-secondary"
          >
            <Plus size={17} />
            Add Goal
          </button>

        </div>

        {goals.length === 0 ? (
          <AnimatedCard hover={false}>
            <div className="py-12 text-center">
              <Target
                size={48}
                className="mx-auto text-accent"
              />

              <h3 className="mt-4 text-xl font-bold text-navy">
                Your future starts here
              </h3>

              <p className="mt-2 text-sm text-muted">
                Create your first financial goal.
              </p>

              <button
                type="button"
                onClick={handleCreate}
                className="mt-5 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white"
              >
                Create First Goal
              </button>
            </div>
          </AnimatedCard>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

            <AnimatePresence>
              {goals.map((goal) => {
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
                            {goal.category}
                          </p>

                          <p className="mt-1 text-xs font-medium capitalize text-secondary">
                            {goal.priority} priority
                          </p>
                        </div>

                        <button
                          type="button"
                          aria-label={`Edit ${goal.name}`}
                          onClick={() => handleEdit(goal)}
                          className="rounded-lg p-2 text-muted hover:bg-ice hover:text-primary"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          aria-label={`Delete ${goal.name}`}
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
                        Target: {formatCurrency(
                          goal.targetAmount
                        )}
                      </p>

                      {/* Goal Details */}
                      <div className="mt-5 grid grid-cols-2 gap-3">

                        {[
                          {
                            label: 'Remaining Amount',
                            value: formatCurrency(
                              remainingAmount
                            ),
                          },
                          {
                            label: 'Monthly Allocation',
                            value: formatCurrency(
                              isCompleted
                                ? 0
                                : goal.monthlyAllocation
                            ),
                          },
                          {
                            label: 'Estimated Duration',
                            value: isCompleted
                              ? 'Completed'
                              : estimatedMonths === null
                                ? 'Not estimated'
                                : `${estimatedMonths} months`,
                          },
                          {
                            label: 'Estimated Completion',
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

                      {goal.targetDate && (
                        <p className="mt-4 text-xs text-muted">
                          Target date: {goal.targetDate}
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
                          Goal Completed!
                        </motion.div>
                      ) : depositId === goal.id ? (
                        <form
                          onSubmit={(e) =>
                            handleDeposit(e, goal.id)
                          }
                          className="mt-5 rounded-xl bg-background p-4"
                        >
                          <label className="text-xs font-medium text-navy">
                            Actual Savings Deposit (Rp)

                            <input
                              type="number"
                              required
                              min={1}
                              step={1}
                              max={remainingAmount}
                              value={depositAmount}
                              onChange={(e) =>
                                setDepositAmount(
                                  e.target.value
                                )
                              }
                              className={inputClass}
                            />
                          </label>

                          {depositError && (
                            <p className="mt-2 text-xs text-danger">
                              {depositError}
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
                              Cancel
                            </button>

                            <button
                              type="submit"
                              className="flex-1 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white"
                            >
                              Confirm Savings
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
                          Add Savings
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
    </div>
  )
}
