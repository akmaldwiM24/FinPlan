import { useTranslation } from 'react-i18next'

import { Link } from 'react-router-dom'
import {
  Target,
  ArrowRight,
  Plus,
  CheckCircle,
} from 'lucide-react'

import { motion, useReducedMotion } from 'motion/react'

import AnimatedCard from '../../../components/ui/AnimatedCard'
import { useGoalStore } from '../../../stores/useGoalStore'
import { formatCurrency } from '../../../utils/formatCurrency'

export default function GoalProgress() {
  const { t } = useTranslation()

  const goals = useGoalStore((state) => state.goals)
  const reduceMotion = useReducedMotion()

  const displayedGoals = goals.slice(0, 3)

  const completedGoals = goals.filter(
    (goal) =>
      goal.targetAmount > 0 &&
      goal.savedAmount >= goal.targetAmount
  ).length

  return (
    <AnimatedCard hover={false}>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ice text-secondary">
            <Target size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-navy">
              {t("Goal Progress")}
            </h2>

            <p className="text-xs text-muted">
              {t("Track your financial milestones.")}
            </p>
          </div>

        </div>

        <Link
          to="/goals"
          className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-accent"
        >
          {t("View All")}
          <ArrowRight size={15} />
        </Link>

      </div>

      {/* Empty State */}
      {goals.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-light-blue bg-background px-5 py-12 text-center">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ice text-accent">
            <Target size={32} strokeWidth={1.5} />
          </div>

          <h3 className="mt-5 font-bold text-navy">
            {t("Your future starts here")}
          </h3>

          <p className="mx-auto mt-2 max-w-60 text-xs leading-relaxed text-muted">
            {t("Create your first financial goal and start turning your plans into reality.")}
          </p>

          <Link
            to="/goals"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-secondary"
          >
            <Plus size={17} />
            {t("Create a Goal")}
          </Link>

        </div>
      ) : (
        <div className="mt-6 space-y-4">

          {/* Goal Summary */}
          <div className="rounded-xl bg-ice p-4">
            <p className="text-xs text-secondary">
              {t("Completed Goals")}
            </p>

            <p className="mt-1 text-2xl font-extrabold text-navy">
              {completedGoals} / {goals.length}
            </p>
          </div>

          {/* Goal List */}
          {displayedGoals.map((goal) => {
            const progress =
              goal.targetAmount > 0
                ? Math.min(
                    100,
                    Math.max(
                      0,
                      (goal.savedAmount /
                        goal.targetAmount) * 100
                    )
                  )
                : 0

            const remainingAmount = Math.max(
              0,
              goal.targetAmount - goal.savedAmount
            )

            return (
              <div
                key={goal.id}
                className="rounded-2xl border border-ice p-4"
              >

                <div className="flex items-center justify-between gap-3">

                  <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ice text-secondary">
                      {progress >= 100 ? (
                        <CheckCircle size={20} />
                      ) : (
                        <Target size={20} />
                      )}
                    </div>

                    <h3 className="truncate text-sm font-bold text-navy">
                      {goal.name}
                    </h3>

                  </div>

                  <span className="text-sm font-bold text-secondary">
                    {progress.toFixed(1)}%
                  </span>

                </div>

                {/* Animated Progress Bar */}
                <div
                  role="progressbar"
                  aria-label={goal.name}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                  className="mt-4 h-2.5 overflow-hidden rounded-full bg-ice"
                >
                  <motion.div
                    initial={{
                      width: reduceMotion
                        ? `${progress}%`
                        : 0,
                    }}
                    animate={{
                      width: `${progress}%`,
                    }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.8,
                      ease: 'easeOut',
                    }}
                    className="h-full rounded-full bg-accent"
                  />
                </div>

                {/* Goal Amount */}
                <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs">
                  <span className="font-semibold text-primary">
                    {formatCurrency(goal.savedAmount)}
                  </span>

                  <span className="text-muted">
                    {t("of")}{' '} {formatCurrency(goal.targetAmount)}
                  </span>
                </div>

                <p className="mt-3 text-xs text-muted">
                  {formatCurrency(remainingAmount)} {' '}{t("remaining")}
                </p>

              </div>
            )
          })}

        </div>
      )}

    </AnimatedCard>
  )
}
