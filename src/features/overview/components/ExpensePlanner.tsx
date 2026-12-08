import FeatureDetails from '../../../components/ui/FeatureDetails'
import { payPeriod } from '../../../utils/financeCalculator'
import { CurrencyInput } from '../../../components/ui/CurrencyInput'
import { useTranslation } from 'react-i18next'

import {
  Calculator,
  Utensils,
  Fuel,
  ShoppingBag,
  AlertTriangle,
  CheckCircle,
  Plus,
  Trash2,
  ReceiptText,
} from 'lucide-react'
import { useEffect, useRef } from 'react'
import { scrollToElement } from '../../../utils/scrollToElement'

import { motion, AnimatePresence } from 'motion/react'

import AnimatedCard from '../../../components/ui/AnimatedCard'
import { useFinanceStore } from '../../../stores/useFinanceStore'
import { formatCurrency } from '../../../utils/formatCurrency'
import QuickExpenseTemplates from './QuickExpenseTemplates'

import {
  calculateExpense,
  calculateFinance,
} from '../../../utils/financeCalculator'

import { expenseCategories } from '../../../types/finance'
import type { ExpenseCategory, ExpenseFrequency } from '../../../types/finance'

const expenseIcons = {
  food: Utensils,
  fuel: Fuel,
}

const inputClass =
  'w-full rounded-xl border border-ice bg-background px-3 py-2.5 text-sm text-navy outline-none transition-colors focus:border-accent'

export default function ExpensePlanner() {
  const payday = useFinanceStore(state => state.payday)
  const period = payPeriod(payday)
  const reserve = useFinanceStore(state => state.reserve)
  const { t, i18n } = useTranslation()

  const {
    monthlyIncome,
    savingsPercentage,
    expenses,
    weeksPerMonth,
    updateExpense,
    setWeeksPerMonth,
    addExpense,
    removeExpense,
  } = useFinanceStore()

  const { totalExpenses, remainingBudget, savingsCapacity } =
    calculateFinance(
      monthlyIncome,
      savingsPercentage,
      expenses,
      weeksPerMonth, period, reserve
    )

  const needsGap = Math.max(0, totalExpenses + reserve - monthlyIncome)
  const hasManualWeeklyExpenses = expenses.some(expense => expense.frequency === 'weekly' && !expense.weekdays?.length)

  const previousExpenseIds = useRef(
    expenses.map((expense) => expense.id)
  )

  useEffect(() => {
    const newExpenses = expenses.filter(
      (expense) =>
        !previousExpenseIds.current.includes(expense.id)
    )

    previousExpenseIds.current = expenses.map(
      (expense) => expense.id
    )

    if (newExpenses.length === 0) return

    const timer = window.setTimeout(() => {
      const element = document.getElementById(
        `expense-${newExpenses[0].id}`
      )

      if (element) {
        element.querySelector<HTMLInputElement>('input[type="text"]')?.focus({ preventScroll: true })
        scrollToElement(element, -84)
      }
    }, 300)

    return () => window.clearTimeout(timer)
  }, [expenses])


  return (
    <AnimatedCard hover={false} delay={0.3}>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ice text-secondary">
            <Calculator size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-navy">
              {t("Expense Planner")}
            </h2>

            <p className="text-xs text-muted">
              {t("Enter an amount and how often you pay it. Changes are saved automatically.")}
            </p>
          </div>
        </div>

        {/* Add Expense Button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={addExpense}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-secondary"
        >
          <Plus size={17} />
          {t("Add Expense")}
        </motion.button>

      </div>

      <QuickExpenseTemplates />

      {hasManualWeeklyExpenses && <div className="mt-6">
        <FeatureDetails title={t("Settings for weekly estimates")}>
        <label className="text-xs font-medium text-muted">
          {t("Weeks for manual estimates")}

          <select
            value={weeksPerMonth}
            onChange={(e) =>
              setWeeksPerMonth(Number(e.target.value))
            }
            className={`${inputClass} mt-2`}
          >
            <option value={4}>{t("4 weeks")}</option>
            <option value={4.33}>
              {t("4.33 weeks (average)")}
            </option>
            <option value={5}>{t("5 weeks")}</option>
          </select>
        </label>
        </FeatureDetails>
      </div>}

      {/* Expense List */}
      <div className="mt-6 space-y-4">

        <AnimatePresence initial={false}>
          {expenses.map((expense) => {
            const Icon =
              expenseIcons[
              expense.id as keyof typeof expenseIcons
              ] ?? ShoppingBag

            const totals = calculateExpense(
              expense,
              weeksPerMonth, period
            )

            return (
              <motion.div
                layout
                key={expense.id}
                id={`expense-${expense.id}`}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl border border-ice p-4"
              >

                {/* Editable Expense Name */}
                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ice text-secondary">
                    <Icon size={20} />
                  </div>

                  <input
                    type="text"
                    aria-label={t("Expense name")}
                    maxLength={50}
                    value={expense.name}
                    placeholder={t("Expense name")}
                    onChange={(e) =>
                      updateExpense(expense.id, {
                        name: e.target.value,
                      })
                    }
                    className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-2 text-sm font-bold text-navy outline-none transition-colors hover:border-ice focus:border-accent"
                  />

                  {/* Delete Button */}
                  <motion.button
                    type="button"
                    aria-label={t("Delete {{name}}", { name: expense.name || t('expense') })}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => removeExpense(expense.id)}
                    className="shrink-0 rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger"
                  >
                    <Trash2 size={18} />
                  </motion.button>

                </div>

                {/* Amount & Frequency */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <label className="text-xs font-medium text-muted">
                    {t("Cost each time (Rp)")}

                    <CurrencyInput
                      min={0}
                      value={expense.amount === 0 ? '' : expense.amount}
                      placeholder="0"
                      onValueChange={(digits) =>
                        updateExpense(expense.id, {
                          amount: Math.max(
                            0,
                            Number(digits) || 0
                          ),
                        })
                      }
                      className={`${inputClass} mt-2`}
                    />
                  </label>

                  <label className="text-xs font-medium text-muted">
                    {t("How often?")}

                    <select
                      value={expense.frequency}
                      onChange={(e) =>
                        updateExpense(expense.id, {
                          frequency:
                            e.target.value as ExpenseFrequency,
                          weekdays: e.target.value === "weekly" ? [period.start.getDay()] : e.target.value === "daily" ? [0,1,2,3,4,5,6] : undefined,
                        })
                      }
                      className={`${inputClass} mt-2`}
                    >
                      <option value="daily">{t("Daily")}</option>
                      <option value="weekly">{t("Weekly")}</option>
                      <option value="monthly">{t("Monthly")}</option>
                      <option value="yearly">{t("Yearly")}</option>
                    </select>
                  </label>

                </div>

                <label className="mt-3 block text-sm">
                  {t("Category")}
                  <select className={`${inputClass} mt-2`} value={expense.category ?? 'Other'}
                    onChange={event => updateExpense(expense.id, { category: event.target.value as ExpenseCategory })}>
                    {expenseCategories.map(category => <option key={category} value={category}>{t(category)}</option>)}
                  </select>
                </label>
                {expense.frequency === 'yearly' && <p className="mt-2 text-xs text-muted">
                  {t("FinPlan sets aside one twelfth of this cost each month.")}
                </p>}

                {(expense.frequency === 'weekly' || expense.frequency === 'daily') && (
                  <label className="mt-3 block text-sm">
                    {t("On which days?")}
                    <select className={inputClass} value={expense.weekdays?.join(',') ?? ''}
                      onChange={e => updateExpense(expense.id, {
                        weekdays: e.target.value ? e.target.value.split(',').map(Number) : undefined,
                      })}>
                      <option value="">{t("Manual estimate")}</option>
                      {expense.frequency === 'daily' && <>
                        <option value="0,1,2,3,4,5,6">{t("Every day")}</option>
                        <option value="1,2,3,4,5">{t("Monday to Friday")}</option>
                        <option value="0,6">{t("Saturday and Sunday")}</option>
                      </>}
                      {Array.from({ length: 7 }, (_, day) => <option key={day} value={day}>
                        {new Date(2024, 0, 7 + day).toLocaleDateString(i18n.language, { weekday: 'long' })}
                      </option>)}
                    </select>
                  </label>
                )}

                {/* Daily Settings */}
                {expense.frequency === 'daily' && !expense.weekdays?.length && (
                  <div className="mt-3 grid grid-cols-2 gap-3">

                    <label className="text-xs font-medium text-muted">
                      {t("Days per week")}

                      <input
                        type="number"
                        min={0}
                        max={7}
                        value={expense.daysPerWeek}
                        onChange={(e) =>
                          updateExpense(expense.id, {
                            daysPerWeek: Math.min(
                              7,
                              Math.max(
                                0,
                                Math.floor(
                                  Number(e.target.value) || 0
                                )
                              )
                            ),
                          })
                        }
                        className={`${inputClass} mt-2`}
                      />
                    </label>

                    <label className="text-xs font-medium text-muted">
                      {t("Days per month")}

                      <input
                        type="number"
                        min={0}
                        max={31}
                        value={expense.daysPerMonth}
                        onChange={(e) =>
                          updateExpense(expense.id, {
                            daysPerMonth: Math.min(
                              31,
                              Math.max(
                                0,
                                Math.floor(
                                  Number(e.target.value) || 0
                                )
                              )
                            ),
                          })
                        }
                        className={`${inputClass} mt-2`}
                      />
                    </label>

                  </div>
                )}

                {/* Calculation Result */}
                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-background p-2.5 [overflow-wrap:anywhere] sm:p-3">

                  <div>
                    <p className="text-xs text-muted">
                      {t("Weekly")}
                    </p>

                    <p className="mt-1 text-sm font-bold text-primary">
                      {formatCurrency(totals.weekly)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted">
                      {t("Monthly")}
                    </p>

                    <p className="mt-1 text-sm font-bold text-primary">
                      {formatCurrency(totals.monthly)}
                    </p>
                  </div>

                </div>

              </motion.div>
            )
          })}
        </AnimatePresence>

        {/* Empty State */}
        {expenses.length === 0 && (
          <div className="rounded-2xl border border-dashed border-light-blue px-5 py-10 text-center">

            <ReceiptText
              size={36}
              className="mx-auto text-accent"
            />

            <h3 className="mt-3 text-sm font-bold text-navy">
              {t("No expenses yet")}
            </h3>

            <p className="mt-1 text-xs text-muted">
              {t("Add an expense to start planning your budget.")}
            </p>

            <button
              type="button"
              onClick={addExpense}
              className="mt-4 rounded-xl bg-ice px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-light-blue"
            >
              {t("Add your first expense")}
            </button>

          </div>
        )}

      </div>

      {/* Total Expenses */}
      <motion.div
        layout
        className="mt-6 rounded-2xl bg-navy p-5 text-white"
      >
        <p className="text-xs font-medium text-light-blue">
          {t("Total expenses this pay cycle")}
        </p>

        <p className="mt-2 [overflow-wrap:anywhere] text-2xl font-extrabold tabular-nums">
          {formatCurrency(totalExpenses)}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/15 pt-4">
          <p className="text-xs text-light-blue">
            {t("You can still save up to")}
          </p>

          <p className="text-sm font-bold">
            {formatCurrency(savingsCapacity)}
          </p>
        </div>
      </motion.div>

      {/* Budget Status */}
      {totalExpenses > 0 && <div role="status"
        className={`mt-4 flex items-center gap-2 rounded-xl p-3 text-xs font-medium ${
          needsGap > 0 ? 'bg-danger/10 text-danger'
            : remainingBudget < 0 ? 'bg-warning/10 text-navy' : 'bg-success/10 text-success'
        }`}
      >
        {remainingBudget < 0 ? <AlertTriangle size={18} className="shrink-0" /> : <CheckCircle size={18} className="shrink-0" />}
        {needsGap > 0
          ? t("Salary is {{amount}} short of covering expenses and cash buffer.", { amount: formatCurrency(needsGap) })
          : remainingBudget < 0
            ? t("You can cover your expenses. Lower your planned savings by {{amount}} to make the whole plan fit.", { amount: formatCurrency(-remainingBudget) })
            : t("Your expenses and planned savings fit within your salary.")}
      </div>}

    </AnimatedCard>
  )
}
