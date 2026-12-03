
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
      title: 'Monthly Income',
      amount: monthlyIncome,
      description: 'Total monthly income',
      icon: Wallet,
    },
    {
      title: 'Planned Savings',
      amount: plannedSavings,
      description: `${Number(savingsPercentage.toFixed(2))}% of monthly income`,
      icon: PiggyBank,
    },
    {
      title: 'Living Budget',
      amount: livingBudget,
      description: `${Number((100 - savingsPercentage).toFixed(2))}% of monthly income`,
      icon: ShoppingBag,
    },
    {
      title: 'Remaining Budget',
      amount: remainingBudget,
      description: 'Available after planned expenses',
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
            Financial Overview
          </h2>

          <p className="mt-1 text-sm text-muted">
            A summary of your monthly financial plan.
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
