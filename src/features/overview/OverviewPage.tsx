import { useTranslation } from 'react-i18next'

import {
  Wallet,
  PiggyBank,
  ShoppingBag,
  WalletCards,
} from 'lucide-react'

import HeroSection from './components/HeroSection'
import SummaryCard from './components/SummaryCard'
import IncomeAllocation from './components/IncomeAllocation'
import ExpensePlanner from './components/ExpensePlanner'

import { useFinanceStore } from '../../stores/useFinanceStore'
import { calculateFinance } from '../../utils/financeCalculator'

import SavingsProjection from './components/SavingsProjection'
import GoalProgress from './components/GoalProgress'
import ScrollReveal from '../../components/ui/ScrollReveal'

export default function OverviewPage() {
  const { t } = useTranslation()

  const {
    monthlyIncome,
    savingsPercentage,
    expenses,
    weeksPerMonth,
  } = useFinanceStore()

  const {
    plannedSavings,
    livingBudget,
    remainingBudget,
  } = calculateFinance(
    monthlyIncome,
    savingsPercentage,
    expenses,
    weeksPerMonth
  )

  const summaryItems = [
    {
      title: t("Monthly Income"),
      amount: monthlyIncome,
      description: t("Total monthly income"),
      icon: Wallet,
    },
    {
      title: t("Planned Savings"),
      amount: plannedSavings,
      description: t("{{rate}}% of monthly income", { rate: Number(savingsPercentage.toFixed(2)) }),
      icon: PiggyBank,
    },
    {
      title: t("Living Budget"),
      amount: livingBudget,
      description: t("{{rate}}% of monthly income", { rate: Number((100 - savingsPercentage).toFixed(2)) }),
      icon: ShoppingBag,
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
      <HeroSection />

      {/* Financial Summary */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-navy">
            {t("Financial Overview")}
          </h2>

          <p className="mt-1 text-sm text-muted">
            {t("A summary of your monthly financial plan.")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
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
        </div>
      </section>

      {/* Financial Planning */}
      <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">

        <div className="min-w-0 xl:col-span-2">
          <IncomeAllocation />
        </div>

        <div className="min-w-0 xl:col-span-3">
          <ExpensePlanner />
        </div>

      </section>

        {/* Savings Projection & Goal Progress */}
        <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">

        <ScrollReveal className="min-w-0 xl:col-span-3">
            <SavingsProjection />
        </ScrollReveal>

        <ScrollReveal
            className="min-w-0 xl:col-span-2"
            delay={0.15}
        >
            <GoalProgress />
        </ScrollReveal>

        </section>

        </div>
  )
}
