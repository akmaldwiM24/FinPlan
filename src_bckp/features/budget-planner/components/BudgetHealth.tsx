
import { motion } from 'motion/react'
import {
  Activity,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react'

import AnimatedCard from '../../../components/ui/AnimatedCard'
import { formatCurrency } from '../../../utils/formatCurrency'

interface BudgetHealthProps {
  livingBudget: number
  totalExpenses: number
}

export default function BudgetHealth({
  livingBudget,
  totalExpenses,
}: BudgetHealthProps) {
  const remainingBudget = livingBudget - totalExpenses

  const utilization =
    livingBudget > 0
      ? (totalExpenses / livingBudget) * 100
      : 0

  const hasBudget = livingBudget > 0
  const isOverBudget = remainingBudget < 0
  const isNearLimit = hasBudget && utilization >= 85

  const status = isOverBudget
    ? 'Over Budget'
    : !hasBudget
      ? 'No Budget'
      : isNearLimit
        ? 'Near Limit'
        : 'Within Budget'

  const statusClass = isOverBudget
    ? 'bg-danger/10 text-danger'
    : !hasBudget
      ? 'bg-ice text-muted'
      : isNearLimit
        ? 'bg-warning/10 text-amber-700'
        : 'bg-success/10 text-success'

  const progressColor = isOverBudget
    ? 'bg-danger'
    : isNearLimit
      ? 'bg-warning'
      : 'bg-accent'

  const progress = hasBudget
    ? Math.min(100, utilization)
    : isOverBudget
      ? 100
      : 0

  return (
    <AnimatedCard hover={false}>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-ice p-3 text-secondary">
            <Activity size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-navy">
              Budget Health
            </h2>

            <p className="text-xs text-muted">
              Monitor your monthly budget utilization.
            </p>
          </div>
        </div>

        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusClass}`}>
          {status}
        </span>

      </div>

      {/* Utilization */}
      <div className="mt-6">
        <p className="text-sm text-muted">
          Budget Utilization
        </p>

        <p className="mt-2 text-4xl font-extrabold text-navy tabular-nums">
          {hasBudget
            ? `${utilization.toFixed(1)}%`
            : 'N/A'}
        </p>
      </div>

      {/* Progress Bar */}
      <div
        role="progressbar"
        aria-label="Budget utilization"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="mt-5 h-3 overflow-hidden rounded-full bg-ice"
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{
            duration: 0.5,
            ease: 'easeOut',
          }}
          className={`h-full rounded-full ${progressColor}`}
        />
      </div>

      <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-muted">
        <span>
          {formatCurrency(totalExpenses)} allocated
        </span>

        <span>
          {formatCurrency(livingBudget)} limit
        </span>
      </div>

      {/* Budget Information */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">

        <div className="rounded-xl bg-background p-4">
          <p className="text-xs text-muted">
            Planned Expenses
          </p>

          <p className="mt-2 text-lg font-bold text-navy">
            {formatCurrency(totalExpenses)}
          </p>
        </div>

        <div className="rounded-xl bg-background p-4">
          <p className="text-xs text-muted">
            Remaining Budget
          </p>

          <p className={`mt-2 text-lg font-bold ${
            isOverBudget ? 'text-danger' : 'text-primary'
          }`}>
            {formatCurrency(remainingBudget)}
          </p>
        </div>

      </div>

      {/* Status Message */}
      <div
        role="status"
        className={`mt-5 flex items-start gap-2 rounded-xl p-4 text-xs leading-relaxed ${statusClass}`}
      >
        {isOverBudget || isNearLimit || !hasBudget ? (
          <AlertTriangle size={18} className="shrink-0" />
        ) : (
          <CheckCircle size={18} className="shrink-0" />
        )}

        <span>
          {isOverBudget
            ? `Your planned expenses exceed your living budget by ${formatCurrency(Math.abs(remainingBudget))}.`
            : !hasBudget
              ? 'Set a living budget in Salary Planner to start monitoring your expenses.'
              : isNearLimit
                ? 'You are approaching your monthly budget limit. Review your remaining expenses.'
                : 'Your planned expenses are within your monthly living budget.'}
        </span>
      </div>

    </AnimatedCard>
  )
}
