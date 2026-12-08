import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'

import AnimatedCard from '../../components/ui/AnimatedCard'
import { useFinanceStore } from '../../stores/useFinanceStore'
import { useGoalStore } from '../../stores/useGoalStore'
import { formatCurrency } from '../../utils/formatCurrency'
import { calculateTotalAllocation } from '../../utils/goalCalculator'
import type { GoalInput } from '../../types/goal'

interface Props {
  livingCosts: number
  savingsBudget: number
}

export default function EmergencyFund({ livingCosts, savingsBudget }: Props) {
  const { t, i18n } = useTranslation()
  const months = useFinanceStore(state => state.emergencyMonths)
  const setMonths = useFinanceStore(state => state.setEmergencyMonths)
  const { goals, addGoal, updateGoal } = useGoalStore()
  const [message, setMessage] = useState('')
  const goal = goals.find(item => item.category === 'Emergency Fund')
  const saved = goal?.savedAmount ?? 0
  const target = livingCosts * months
  const remaining = Math.max(0, target - saved)
  const available = Math.max(0, savingsBudget - calculateTotalAllocation(goals.filter(item => item.id !== goal?.id)))
  const suggested = Math.min(remaining, Math.floor(available / 2))
  const contribution = Math.min(available, goal?.monthlyAllocation ?? suggested)
  const duration = remaining === 0 ? 0 : contribution > 0 ? Math.ceil(remaining / contribution) : null
  const validTarget = target > 0 && Number.isSafeInteger(target)
  const savedTarget = Math.max(target, saved)

  function saveTarget() {
    if (!validTarget || goal?.targetAmount === savedTarget) return
    const input: GoalInput = goal
      ? { ...goal, targetAmount: savedTarget }
      : {
        name: t('Emergency Fund'),
        category: 'Emergency Fund',
        targetAmount: savedTarget,
        savedAmount: 0,
        monthlyAllocation: suggested,
        priority: 'high',
        targetDate: '',
      }
    const error = goal ? updateGoal(goal.id, input) : addGoal(input)
    setMessage(error ?? 'Emergency fund target saved.')
  }

  return (
    <AnimatedCard hover={false}>
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-ice p-3 text-secondary"><ShieldCheck size={23} aria-hidden="true" /></div>
        <div>
          <h2 className="text-lg font-bold text-navy">{t('Emergency Fund')}</h2>
          <p className="mt-1 text-sm text-muted">{t('See how long your savings could cover your expenses if your income stopped.')}</p>
        </div>
      </div>
      {livingCosts > 0 ? (
        <>
          <label className="mt-5 block text-sm font-medium text-navy">
            {t('Months of expenses to cover')}
            <select className="mt-2 block w-full rounded-xl border border-ice bg-background p-3 sm:max-w-64"
              value={months} onChange={event => { setMonths(Number(event.target.value)); setMessage('') }}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map(months => (
                <option key={months} value={months}>{t('{{number}} months', { number: months })}</option>
              ))}
            </select>
          </label>
          <p className="mt-2 text-xs text-muted">{t('Based on planned expenses of {{amount}} per pay cycle.', { amount: formatCurrency(livingCosts) })}</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div><dt className="text-sm text-muted">{t('Suggested emergency fund')}</dt><dd className="break-words font-bold">{formatCurrency(target)}</dd></div>
            <div><dt className="text-sm text-muted">{t('Total Saved')}</dt><dd className="break-words font-bold">{formatCurrency(saved)}</dd></div>
            <div><dt className="text-sm text-muted">{t('Months covered now')}</dt><dd className="font-bold">{new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 }).format(saved / livingCosts)}</dd></div>
            <div><dt className="text-sm text-muted">{t('Time to reach target')}</dt><dd className="font-bold">{duration === null
              ? t('Choose a savings amount')
              : duration === 0 ? t('Completed') : t('{{number}} paydays', { number: duration })}</dd></div>
          </dl>
          {duration !== null && duration > 0 &&
            <p className="mt-3 text-sm text-muted">{t('Estimate uses {{amount}} in savings per payday.', { amount: formatCurrency(contribution) })}</p>}
          <motion.button type="button" whileTap={{ scale: 0.97 }} disabled={!validTarget || goal?.targetAmount === savedTarget}
            onClick={saveTarget} className="mt-4 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
            {t(goal ? 'Update emergency fund target' : 'Add emergency fund to my goals')}
          </motion.button>
          <p role="status" className="mt-2 text-sm text-secondary">{message && t(message)}</p>
        </>
      ) : (
        <Link to="/budget-planner" className="mt-4 inline-block text-sm font-semibold text-primary underline">{t('Add expenses to estimate your emergency fund')}</Link>
      )}
    </AnimatedCard>
  )
}
