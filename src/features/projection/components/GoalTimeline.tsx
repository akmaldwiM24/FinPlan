import ScrollableTable from '../../../components/ui/ScrollableTable'
import { useTranslation } from 'react-i18next'

import { useMemo } from 'react'
import { Link } from 'react-router-dom'

import {
  CalendarRange,
  Target,
  Trophy,
  Clock,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react'

import {
  motion,
  useReducedMotion,
} from 'motion/react'

import AnimatedCard from '../../../components/ui/AnimatedCard'

import { useGoalStore } from '../../../stores/useGoalStore'
import { formatCurrency } from '../../../utils/formatCurrency'

import {
  getEstimatedDate,
} from '../../../utils/goalCalculator'

import {
  calculateGoalTimeline,
} from '../../../utils/goalTimelineCalculator'

import type {
  ProjectionPoint,
} from '../../../utils/projectionCalculator'

interface GoalTimelineProps {
  projectionData: ProjectionPoint[]
  totalMonths: number
}

const priorityStyles = {
  high: 'bg-danger/10 text-danger',
  medium: 'bg-warning/10 text-amber-700',
  low: 'bg-ice text-secondary',
}

export default function GoalTimeline({
  projectionData,
  totalMonths,
}: GoalTimelineProps) {
  const { t } = useTranslation()

  const goals = useGoalStore(
    (state) => state.goals
  )

  const reduceMotion = useReducedMotion()

  const {
    timeline,
    totalAllocated,
    totalUnallocated,
    totalAllocationShortfall,
  } = useMemo(
    () =>
      calculateGoalTimeline(
        goals,
        projectionData
      ),
    [goals, projectionData]
  )

  // Exclude goals that are already completed
  const activeGoals = timeline.filter(
    (item) => item.completionMonth !== 0
  )

  const projectedCompleted = activeGoals.filter(
    (item) => item.completionMonth !== null
  )

  const allGoalsReached =
    activeGoals.length > 0 &&
    projectedCompleted.length === activeGoals.length

  const finalCompletionMonth = allGoalsReached
    ? Math.max(
        ...projectedCompleted.map(
          (item) => item.completionMonth ?? 0
        )
      )
    : null

  const summaryItems = [
    {
      label: t("Active Goals"),
      value: String(activeGoals.length),
      icon: Target,
    },
    {
      label: t("Projected Completion"),
      value:
        `${projectedCompleted.length} / ${activeGoals.length}`,
      icon: Trophy,
    },
    {
      label: t("All Goals Reached"),
      value:
        activeGoals.length === 0
          ? t("No active goals")
          : finalCompletionMonth !== null
            ? t("{{number}} months", { number: finalCompletionMonth })
            : t("Outside period"),
      icon: Clock,
    },
  ]

  const timelineTicks = [
    0,
    0.25,
    0.5,
    0.75,
    1,
  ]

  return (
    <AnimatedCard hover={false}>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-ice p-3 text-secondary">
            <CalendarRange size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-navy">
              {t("Goal Timeline")}
            </h2>

            <p className="mt-1 text-xs text-muted">
              {t("See when your financial goals could be achieved.")}
            </p>
          </div>

        </div>

        <Link
          to="/goals"
          className="inline-flex items-center gap-2 text-xs font-semibold text-secondary hover:text-accent"
        >
          {t("Manage Goals")}
          <ArrowRight size={16} />
        </Link>

      </div>

      {/* Empty State */}
      {goals.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-light-blue bg-background px-5 py-12 text-center">

          <Target
            size={42}
            className="mx-auto text-accent"
          />

          <h3 className="mt-4 font-bold text-navy">
            {t("No financial goals yet")}
          </h3>

          <p className="mt-2 text-sm text-muted">
            {t("Create a goal to see its projected completion timeline.")}
          </p>

          <Link
            to="/goals"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs font-bold text-white"
          >
            {t("Create a Goal")}
            <ArrowRight size={16} />
          </Link>

        </div>
      ) : (
        <>

          {/* Summary */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">

            {summaryItems.map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.label}
                  className="rounded-xl bg-background p-4"
                >
                  <Icon
                    size={20}
                    className="text-secondary"
                  />

                  <p className="mt-3 text-xs text-muted">
                    {item.label}
                  </p>

                  <p className="mt-2 text-lg font-extrabold text-navy">
                    {item.value}
                  </p>
                </div>
              )
            })}

          </div>

          {/* Allocation Warning */}
          {totalAllocationShortfall > 0 && (
            <div
              role="status"
              className="mt-5 flex items-start gap-3 rounded-xl bg-warning/10 p-4 text-xs leading-relaxed text-amber-700"
            >
              <AlertTriangle
                size={20}
                className="shrink-0"
              />

              <div>
                <p className="font-bold">
                  {t("Goal Allocation Adjusted")}
                </p>

                <p className="mt-1">
                  {t("Some contributions exceed the available savings or cash buffer. Higher-priority goals are funded first.")}
                </p>

                <p className="mt-2 font-semibold">
                  {t("Total allocation shortfall:")}{' '}
                  {formatCurrency(
                    totalAllocationShortfall
                  )}
                </p>
              </div>

            </div>
          )}

          {/* Visual Timeline */}
          <div className="mt-8">

            <h3 className="text-sm font-bold text-navy">
              {t("Projected Completion Timeline")}
            </h3>

            <p className="mt-1 text-xs text-muted">
              {t("Based on your current simulation over")}{' '} {totalMonths} {' '}{t("months.")}
            </p>

            <div className="mt-5 space-y-5">

              {timeline.map((item) => {
                const {
                  goal,
                  completionMonth,
                } = item

                const alreadyCompleted =
                  completionMonth === 0

                const isProjected =
                  completionMonth !== null

                const width = totalMonths > 0
                  ? Math.min(
                      100,
                      (
                        (completionMonth ?? totalMonths) /
                        totalMonths
                      ) * 100
                    )
                  : 0

                return (
                  <div key={goal.id}>

                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">

                      <div className="flex min-w-0 flex-wrap items-center gap-2">

                        <p className="min-w-0 [overflow-wrap:anywhere] text-sm font-semibold text-navy">
                          {t(goal.name)}
                        </p>

                        <span className={`rounded-md px-2 py-1 text-[10px] font-semibold capitalize ${priorityStyles[goal.priority]}`}>
                          {t(goal.priority)}
                        </span>

                      </div>

                      <span className="text-xs font-semibold text-secondary">
                        {alreadyCompleted
                          ? t("Completed")
                          : isProjected
                            ? t("Month {{number}}", { number: completionMonth })
                            : t("Outside period")}
                      </span>

                    </div>

                    <div className="relative h-6 overflow-hidden rounded-lg bg-ice">

                      {/* Timeline Grid */}
                      {timelineTicks.map((tick) => (
                        <div
                          key={tick}
                          className="absolute inset-y-0 z-10 border-l border-white/70"
                          style={{
                            left: `${tick * 100}%`,
                          }}
                        />
                      ))}

                      {alreadyCompleted ? (
                        <div className="absolute inset-y-0 left-0 flex items-center px-2 text-success">
                          <Trophy size={18} />
                        </div>
                      ) : (
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${width}%`,
                          }}
                          transition={{
                            duration:
                              reduceMotion ? 0 : 0.8,
                            ease: 'easeOut',
                          }}
                          className={`h-full rounded-lg ${
                            isProjected
                              ? 'bg-accent'
                              : 'bg-muted/30'
                          }`}
                        />
                      )}

                    </div>

                  </div>
                )
              })}

              {/* Timeline Axis */}
              <div className="flex justify-between text-[10px] font-medium text-muted sm:text-xs">

                {timelineTicks.map((tick) => (
                  <span key={tick}>
                    M{Math.round(totalMonths * tick)}
                  </span>
                ))}

              </div>

            </div>

          </div>

          {/* Detailed Goal Results */}
          <div className="mt-8 border-t border-ice pt-6">

            <h3 className="text-sm font-bold text-navy">
              {t("Goal Projection Details")}
            </h3>

            <ScrollableTable label={t("Goal Projection Details")} className="mt-4" stickyFirst>

              <table className="w-full min-w-[850px] text-left text-sm">

                <thead>
                  <tr className="bg-background text-xs text-muted">

                    {[
                      t("Goal"),
                      t("Target"),
                      t("Actual Savings"),
                      t("Projected Savings"),
                      t("Monthly Allocation"),
                      t("Est. Completion"),
                    ].map((heading, index) => (
                      <th
                        key={heading}
                        className={`px-4 py-4 font-semibold ${
                          index >= 1 && index <= 4
                            ? 'text-right'
                            : ''
                        }`}
                      >
                        {heading}
                      </th>
                    ))}

                  </tr>
                </thead>

                <tbody>

                  {timeline.map((item) => (
                    <tr
                      key={item.goal.id}
                      className="border-b border-ice hover:bg-background"
                    >

                      <td className="px-4 py-4 font-semibold text-navy">
                        {t(item.goal.name)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-right text-muted">
                        {formatCurrency(
                          item.goal.targetAmount
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-right text-primary">
                        {formatCurrency(
                          item.goal.savedAmount
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-right font-bold text-navy">
                        {formatCurrency(
                          item.projectedSaved
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-right text-muted">
                        {formatCurrency(
                          item.completionMonth === 0
                            ? 0
                            : item.goal.monthlyAllocation
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 font-medium text-secondary">
                        {item.completionMonth === null
                          ? t("Outside period")
                          : getEstimatedDate(
                              item.completionMonth
                            )}
                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </ScrollableTable>

          </div>

          {/* Allocation Summary */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">

            <div className="rounded-2xl bg-navy p-5 text-white">

              <p className="text-xs text-light-blue">
                {t("Projected Goal Contributions")}
              </p>

              <p className="mt-2 text-2xl font-extrabold">
                {formatCurrency(totalAllocated)}
              </p>

              <p className="mt-2 text-xs text-light-blue">
                {t("New savings allocated to your goals")}
              </p>

            </div>

            <div className="rounded-2xl border border-ice bg-background p-5">

              <p className="text-xs text-muted">
                {t("Projected Unallocated Savings")}
              </p>

              <p className="mt-2 text-2xl font-extrabold text-primary">
                {formatCurrency(totalUnallocated)}
              </p>

              <p className="mt-2 text-xs text-muted">
                {t("New savings not assigned to any goal")}
              </p>

            </div>

          </div>

          <p className="mt-5 text-xs leading-relaxed text-muted">
            {t("This timeline is a simulation based on your actual goal balances, monthly allocations, priorities, and projected savings capacity. It does not modify your actual savings or include purchases and withdrawals.")}
          </p>

        </>
      )}

    </AnimatedCard>
  )
}
