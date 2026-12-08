import PageIntro from '../../components/ui/PageIntro'
import FeatureDetails from '../../components/ui/FeatureDetails'
import { payPeriod } from '../../utils/financeCalculator'
import { useTranslation } from 'react-i18next'

import { Link } from 'react-router-dom'
import { motion } from 'motion/react'

import {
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
  const payday = useFinanceStore(state => state.payday)
  const period = payPeriod(payday)
  const reserve = useFinanceStore(state => state.reserve)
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
    savingsCapacity,
  } = calculateFinance(
    monthlyIncome,
    savingsPercentage,
    expenses,
    weeksPerMonth, period, reserve
  )

  const utilization =
    livingBudget > 0
      ? totalExpenses / livingBudget * 100
      : null

  const summaryItems = [
    {
      title: t("Monthly Income"),
      amount: monthlyIncome,
      description: t("What you receive each payday"),
      icon: Wallet,
    },
    {
      title: t("Planned Expenses"),
      amount: totalExpenses,
      description: t("Food, transport and bills you entered"),
      icon: ReceiptText,
    },
    {
      title: t("Savings capacity"),
      amount: savingsCapacity,
      description: t("Salary left after expenses and cash buffer"),
      icon: WalletCards,
    },
  ]

  return (
    <div className="space-y-8">

      <PageIntro title={t("Budget Planner")}
        description={t("Add what you spend on things like food, transport and bills. FinPlan adds it up until your next payday.")} />

      <ScrollReveal>
        <ExpensePlanner />
      </ScrollReveal>
      <Link to="/salary-planner" className="inline-flex rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-secondary">
        {t("Choose how much to save")}
      </Link>

      {/* Financial Summary */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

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

      </section>

      <FeatureDetails title={t("See expense breakdown and charts")}>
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

        <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
          <BudgetHealth livingBudget={livingBudget} totalExpenses={totalExpenses} />
          <ExpenseDistribution />
        </section>
        <ScrollReveal>
          <ExpenseBreakdown />
        </ScrollReveal>
      </FeatureDetails>

    </div>
  )
}
