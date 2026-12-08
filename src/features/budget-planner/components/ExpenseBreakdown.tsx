import ScrollableTable from '../../../components/ui/ScrollableTable'
import { payPeriod } from '../../../utils/financeCalculator'
import { useTranslation } from 'react-i18next'

import { ListOrdered } from 'lucide-react'

import AnimatedCard from '../../../components/ui/AnimatedCard'
import { useFinanceStore } from '../../../stores/useFinanceStore'
import { calculateExpense } from '../../../utils/financeCalculator'
import { formatCurrency } from '../../../utils/formatCurrency'

export default function ExpenseBreakdown() {
  const payday = useFinanceStore(state => state.payday)
  const period = payPeriod(payday)
  const { t } = useTranslation()

  const expenses = useFinanceStore(
    (state) => state.expenses
  )

  const weeksPerMonth = useFinanceStore(
    (state) => state.weeksPerMonth
  )

  const expenseData = expenses.map((expense) => ({
    ...expense,
    ...calculateExpense(expense, weeksPerMonth, period),
  }))

  const totalWeekly = expenseData.reduce(
    (total, expense) => total + expense.weekly,
    0
  )

  const totalMonthly = expenseData.reduce(
    (total, expense) => total + expense.monthly,
    0
  )

  return (
    <AnimatedCard hover={false}>

      {/* Header */}
      <div className="flex items-center gap-3">

        <div className="rounded-xl bg-ice p-3 text-secondary">
          <ListOrdered size={23} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-navy">
            {t("Expense Breakdown")}
          </h2>

          <p className="text-xs text-muted">
            {t("Detailed weekly and monthly spending estimates.")}
          </p>
        </div>

      </div>

      {/* Table */}
      <ScrollableTable label={t("Detailed Expense Breakdown")} className="mt-6" stickyFirst>

        <table className="w-full min-w-[600px] text-left text-sm">

          <thead>
            <tr className="border-b border-ice bg-background text-xs text-muted">
              <th className="px-4 py-4 font-semibold">
                {t("Category")}
              </th>

              <th className="px-4 py-4 font-semibold">
                {t("Frequency")}
              </th>

              <th className="px-4 py-4 text-right font-semibold">
                {t("Amount")}
              </th>

              <th className="px-4 py-4 text-right font-semibold">
                {t("Weekly")}
              </th>

              <th className="px-4 py-4 text-right font-semibold">
                {t("Monthly")}
              </th>
            </tr>
          </thead>

          <tbody>
            {expenseData.map((expense) => (
              <tr
                key={expense.id}
                className="border-b border-ice transition-colors hover:bg-background"
              >
                <td className="px-4 py-4 font-semibold text-navy">
                  {expense.name.trim() || t("Unnamed Expense")}
                </td>

                <td className="px-4 py-4">
                  <span className="rounded-lg bg-ice px-2.5 py-1 text-xs font-medium capitalize text-secondary">
                    {t(expense.frequency)}
                  </span>
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-right text-muted">
                  {formatCurrency(expense.amount)}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-right text-primary">
                  {formatCurrency(expense.weekly)}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-right font-bold text-navy">
                  {formatCurrency(expense.monthly)}
                </td>
              </tr>
            ))}

            {expenseData.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-muted"
                >
                  {t("No expenses have been added.")}
                </td>
              </tr>
            )}
          </tbody>

          <tfoot>
            <tr className="bg-background font-bold text-primary">

              <td colSpan={3} className="px-4 py-4">
                {t("Total Expenses")}
              </td>

              <td className="whitespace-nowrap px-4 py-4 text-right">
                {formatCurrency(totalWeekly)}
              </td>

              <td className="whitespace-nowrap px-4 py-4 text-right">
                {formatCurrency(totalMonthly)}
              </td>

            </tr>
          </tfoot>

        </table>

      </ScrollableTable>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        {t("Weekly and monthly estimates are calculated using your selected expense frequency and custom duration settings.")}
      </p>

    </AnimatedCard>
  )
}
