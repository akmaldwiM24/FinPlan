import { lazy, Suspense, useEffect, useState } from 'react'
import { calendarDay, payPeriod } from '../../utils/financeCalculator'
import { useTranslation } from 'react-i18next'

import { Link } from 'react-router-dom'
import FeatureDetails from '../../components/ui/FeatureDetails'
import { CurrencyInput } from '../../components/ui/CurrencyInput'
import { useGoalStore } from '../../stores/useGoalStore'
import { calculateGoalFundingTotals, getEmergencyFund } from '../../utils/goalCalculator'
import { formatCurrency } from '../../utils/formatCurrency'
import HeroSection from './components/HeroSection'
import AnimatedAmount from '../../components/ui/AnimatedAmount'

import { useFinanceStore } from '../../stores/useFinanceStore'
import { calculateFinance } from '../../utils/financeCalculator'

import SpendingLimit from './components/SpendingLimit'
import GoalProgress from './components/GoalProgress'
import ScrollReveal from '../../components/ui/ScrollReveal'

const IncomeAllocation = lazy(() => import('./components/IncomeAllocation'))
const SavingsProjection = lazy(() => import('./components/SavingsProjection'))

export default function OverviewPage() {
  const payday = useFinanceStore(state => state.payday)
  const [today, setToday] = useState(() => new Date())
  useEffect(() => {
    function checkDate() {
      const now = new Date()
      setToday(previous => calendarDay(previous) === calendarDay(now) ? previous : now)
    }
    const timer = window.setInterval(checkDate, 60_000)
    window.addEventListener('focus', checkDate)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', checkDate)
    }
  }, [])
  const period = payPeriod(payday, today)
  const cycleKey = calendarDay(period.start)
  const daysLeft = calendarDay(period.end) - calendarDay(today) + 1
  const reserve = useFinanceStore(state => state.reserve)
  const goals = useGoalStore(state => state.goals)
  const allocated = calculateGoalFundingTotals(goals)
  const emergencyFund = getEmergencyFund(goals)
  const purchaseGoals = goals.filter(goal => goal.id !== emergencyFund?.id)
  const { t, i18n } = useTranslation()

  const {
    monthlyIncome,
    savingsPercentage,
    expenses,
    setPayday, setReserve, setSalaryPlan,
    weeksPerMonth,
  } = useFinanceStore()

  const {
    plannedSavings, savingsCapacity, totalExpenses, remainingBudget, availableBuffer,
  } = calculateFinance(
    monthlyIncome,
    savingsPercentage,
    expenses,
    weeksPerMonth, period, reserve
  )

  const hasExpenses = totalExpenses > 0
  const bufferLeft = Math.max(0, availableBuffer - allocated.buffer)
  const usableSavings = Math.min(plannedSavings, savingsCapacity)
  const nextStep = monthlyIncome <= 0
    ? { path: '/salary-planner', label: 'Enter salary', hint: 'Start with the amount you actually receive each payday.' }
    : !hasExpenses
      ? { path: '/budget-planner', label: 'Add expenses', hint: 'Add food, transport, rent or bills so you can see what is left to save.' }
      : plannedSavings === 0
        ? { path: '/salary-planner', label: 'Choose how much to save', hint: 'Use your expenses to decide how much of each paycheck to set aside.' }
        : purchaseGoals.length === 0
          ? { path: '/goals', label: 'Create a savings goal', hint: 'Add something you want to buy to see how many paydays it will take.' }
          : { path: '/goals', label: 'See my savings goals', hint: 'Check your progress or try a different split for your next payday.' }

  const dateFormat = new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'short', year: 'numeric' })
  const periodLabel = dateFormat.formatRange(period.start, period.end)

  return (
    <div className="space-y-6 sm:space-y-8">
      <HeroSection actionLabel={t(nextStep.label)} actionPath={nextStep.path} hint={t(nextStep.hint)}
        periodLabel={periodLabel} income={monthlyIncome} expenses={totalExpenses} savings={plannedSavings}
        reserve={reserve} capacity={hasExpenses ? savingsCapacity : null} unassigned={Math.max(0, remainingBudget)} />

      {plannedSavings > savingsCapacity && <div className="rounded-xl bg-warning/10 px-4 py-3 text-sm text-navy">
        <p>{t("Your savings plan is {{amount}} higher than what is left after expenses and cash buffer.", { amount: formatCurrency(plannedSavings - savingsCapacity) })}</p>
        <Link className="mt-2 inline-block font-semibold text-primary underline" to="/salary-planner">{t("Adjust savings plan")}</Link>
      </div>}

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className="min-w-0 space-y-4 rounded-2xl border border-ice bg-surface p-5 sm:p-6">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-navy">{t("Plan details")}</h2>
            <p className="mt-2 text-sm font-medium text-navy">
              {monthlyIncome <= 0 ? t("Enter income to check your plan.")
                : !hasExpenses ? t("Add expenses to check whether your plan fits.")
                : totalExpenses + reserve > monthlyIncome ? t("Income falls short of your expenses and buffer.")
                : remainingBudget < 0 ? t("Expenses fit. Your savings plan needs adjusting.")
                : t("Expenses and savings fit within your income.")}
            </p>
          </div>
          <FeatureDetails title={t("Change payday or cash buffer")}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label>{t("Monthly payday")}
                <select className="block w-full rounded-xl border p-2" value={payday} onChange={e => setPayday(Number(e.target.value))}>
                  {Array.from({length: 31}, (_, i) => <option key={i + 1}>{i + 1}</option>)}
                </select>
              </label>
              <label>{t("Cash buffer (Rp)")}
                <CurrencyInput className="block w-full rounded-xl border p-2" value={reserve || ''} placeholder="0" onValueChange={v => setReserve(Number(v))} />
              </label>
            </div>
            <p className="text-sm text-muted">{t("Cash buffer is money you want to keep available for unexpected costs.")}</p>
          </FeatureDetails>
          {(plannedSavings > 0 || allocated.buffer > 0) && <dl className="grid grid-cols-2 gap-3 border-t border-ice pt-4">
            <div><dt className="text-sm text-muted">{t("Allocated to goals")}</dt><dd className="mt-1 font-bold tabular-nums"><AnimatedAmount amount={allocated.savings + allocated.buffer} /></dd></div>
            <div><dt className="text-sm text-muted">{t("General savings in plan")}</dt><dd className="mt-1 font-bold tabular-nums"><AnimatedAmount amount={Math.max(0, usableSavings - allocated.savings)} /></dd></div>
          </dl>}
          {allocated.buffer > 0 && <p className="text-sm text-muted">
            {t("Goals use {{used}} from the cash buffer. Cash buffer left: {{left}}.", {
              used: formatCurrency(allocated.buffer), left: formatCurrency(bufferLeft),
            })}
          </p>}
          {allocated.buffer > availableBuffer && <div className="text-sm text-danger">
            <p>{t("Goals exceed your available cash buffer by {{amount}}.", { amount: formatCurrency(allocated.buffer - availableBuffer) })}</p>
            <Link className="mt-2 inline-block font-semibold underline" to="/goals">{t("Adjust goal savings")}</Link>
          </div>}
          {allocated.savings > usableSavings && <div className="text-sm text-danger">
            <p>{t("Goals are assigned {{amount}} more than your available savings.", { amount: formatCurrency(allocated.savings - usableSavings) })}</p>
            <Link className="mt-2 inline-block font-semibold underline" to="/goals">{t("Adjust goal savings")}</Link>
          </div>}
          {hasExpenses && monthlyIncome > 0 && plannedSavings !== savingsCapacity &&
            <button className="rounded-xl bg-primary px-4 py-2 text-white" onClick={() => setSalaryPlan(monthlyIncome, savingsCapacity / monthlyIncome * 100, 'amount')}>
              {t("Set savings plan to {{amount}}", { amount: formatCurrency(savingsCapacity) })}
            </button>}
        </section>

        <div className="min-w-0 space-y-5">
          {purchaseGoals.length > 0 && <ScrollReveal><GoalProgress goals={purchaseGoals} /></ScrollReveal>}
          <FeatureDetails title={t("Check what you can spend per day")}>
            <SpendingLimit key={cycleKey} cycleKey={cycleKey} daysLeft={daysLeft} expenses={expenses} reserve={Math.max(0, reserve - allocated.buffer)} goalBuffer={allocated.buffer} />
          </FeatureDetails>
        </div>
      </div>

      <FeatureDetails title={t("See income and savings charts")}>
        <Suspense fallback={<p className="text-sm text-muted" role="status">{t("Loading charts")}</p>}>
          <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">
            <div className="min-w-0 xl:col-span-2"><IncomeAllocation /></div>
            <ScrollReveal className="min-w-0 xl:col-span-3"><SavingsProjection /></ScrollReveal>
          </section>
        </Suspense>
      </FeatureDetails>

      <Link to="/projection" className="inline-flex rounded-xl border border-ice bg-surface px-4 py-3 text-sm font-semibold text-primary hover:bg-ice">
        {t("See my savings over time")}
      </Link>
    </div>
  )
}
