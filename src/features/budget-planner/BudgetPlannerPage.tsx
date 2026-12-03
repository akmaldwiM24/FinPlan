import { useTranslation } from 'react-i18next'

import { motion } from 'motion/react'

import {
  ChartPie,
  Wallet,
  WalletCards,
  ReceiptText,
  Activity,
} from 'lucide-react'

import SummaryCard from '../overview/components/SummaryCard'
import ExpensePlanner from '../overview/components/ExpensePlanner'

import BudgetHealth from './components/BudgetHealth'
import ExpenseDistribution from './components/ExpenseDistribution'
import ExpenseBreakdown from './components/ExpenseBreakdown'

import ScrollReveal from '../../components/ui/ScrollReveal'

import { useFinanceStore } from '../../stores/useFinanceStore'
import { calculateFinance } from '../../utils/financeCalculator'

export default function BudgetPlannerPage() {
  const { t } = useTranslation()

  const {
    monthlyIncome,
    savingsPercentage,
    expenses,
    weeksPerMonth,
  } = useFinanceStore()

  const {
    livingBudget,
    totalExpenses,
    remainingBudget,
  } = calculateFinance(
    monthlyIncome,
    savingsPercentage,
    expenses,
    weeksPerMonth
  )

  const utilization =
    livingBudget > 0
      ? totalExpenses / livingBudget * 100
      : null

  const summaryItems = [
    {
      title: t("Living Budget"),
      amount: livingBudget,
      description: t("Available for monthly expenses"),
      icon: Wallet,
    },
    {
      title: t("Planned Expenses"),
      amount: totalExpenses,
      description: t("{{number}} expense categories", { number: expenses.length }),
      icon: ReceiptText,
    },
    {
      title: t("Remaining Budget"),
      amount: remainingBudget,
      description: t("Available after planned expenses"),
      icon: WalletCards,
    },
  ]

  return (
    <div className="space-y-8">

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-navy to-secondary p-7 text-white md:p-9"
      >

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-sky/20"
        />

        <ChartPie size={32} className="text-sky" />

        <h1 className="mt-4 text-3xl font-extrabold">
          {t("Budget Planner")}
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-light-blue">
          {t("Spend intentionally. Live comfortably. Understand where your money goes and stay within your monthly budget.")}
        </p>

      </motion.section>

      {/* Financial Summary */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {summaryItems.map((item, index) => (
          <SummaryCard
            key={item.title}
            title={item.title}
            amount={item.amount}
            description={item.description}
            icon={item.icon}
            delay={index * 0.1}
          />
        ))}

        {/* Budget Utilization Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.4,
            delay: 0.3,
          }}
          whileHover={{ y: -4 }}
          className="rounded-2xl border border-ice bg-surface p-6 shadow-sm"
        >

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ice text-secondary">
            <Activity size={24} strokeWidth={1.8} />
          </div>

          <p className="mt-5 text-sm font-medium text-muted">
            {t("Budget Utilization")}
          </p>

          <p className={`mt-2 text-xl font-extrabold tabular-nums xl:text-2xl ${
            remainingBudget < 0
              ? 'text-danger'
              : 'text-navy'
          }`}>
            {utilization !== null
              ? `${utilization.toFixed(1)}%`
              : t("N/A")}
          </p>

          <p className="mt-3 text-xs text-muted">
            {t("Percentage of living budget allocated")}
          </p>

        </motion.div>

      </section>

      {/* Budget Analytics */}
      <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">

        <BudgetHealth
          livingBudget={livingBudget}
          totalExpenses={totalExpenses}
        />

        <ExpenseDistribution />

      </section>

      {/* Expense Management */}
      <ScrollReveal>
        <ExpensePlanner />
      </ScrollReveal>

      {/* Detailed Breakdown */}
      <ScrollReveal>
        <ExpenseBreakdown />
      </ScrollReveal>

    </div>
  )
}
