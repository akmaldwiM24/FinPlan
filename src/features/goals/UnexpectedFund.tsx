import { useState } from 'react'
import type { FormEvent } from 'react'
import { ShieldCheck } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'

import AnimatedCard from '../../components/ui/AnimatedCard'
import AnimatedAmount from '../../components/ui/AnimatedAmount'
import { CurrencyInput } from '../../components/ui/CurrencyInput'
import FeatureDetails from '../../components/ui/FeatureDetails'
import { useGoalStore } from '../../stores/useGoalStore'
import { formatCurrency } from '../../utils/formatCurrency'
import { getEmergencyFund } from '../../utils/goalCalculator'

const inputClass = 'mt-2 block min-h-11 w-full rounded-xl border border-ice bg-background px-3 py-2 tabular-nums'

export default function UnexpectedFund() {
  const { t } = useTranslation()
  const goal = useGoalStore(state => getEmergencyFund(state.goals))
  const saveEmergencyFund = useGoalStore(state => state.saveEmergencyFund)
  const recordChange = useGoalStore(state => state.recordUnexpectedFundChange)
  const [action, setAction] = useState<'add' | 'use' | null>(null)
  const [amount, setAmount] = useState('')
  const [targetDraft, setTargetDraft] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  const balance = goal?.savedAmount ?? 0
  const target = goal?.targetAmount ?? 0

  function startChange(next: 'add' | 'use') {
    setAmount('')
    setMessage('')
    setAction(next)
  }

  function saveChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!action) return
    const error = recordChange(Number(amount) * (action === 'use' ? -1 : 1))
    if (!error) {
      setAction(null)
      setAmount('')
    }
    setMessage(error ?? (action === 'use' ? 'Money used from the fund.' : 'Money added to the fund.'))
  }

  function saveTarget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (targetDraft === null || targetDraft === '') return
    const error = saveEmergencyFund({ targetAmount: Number(targetDraft) })
    if (!error) setTargetDraft(null)
    setMessage(error ?? 'Emergency fund target saved.')
  }

  return (
    <AnimatedCard hover={false}>
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-ice p-3 text-secondary"><ShieldCheck size={23} aria-hidden="true" /></div>
        <div>
          <h2 className="text-lg font-bold text-navy">{t('Emergency Fund')}</h2>
          <p className="mt-1 text-sm text-muted">{t('Set aside money for sudden expenses such as a doctor visit, medicine or an urgent repair.')}</p>
        </div>
      </div>

      <div className="mt-5 rounded-xl bg-background p-4">
        <p className="text-sm text-muted">{t('Emergency fund balance')}</p>
        <p className="mt-1 break-words text-2xl font-extrabold text-navy tabular-nums"><AnimatedAmount amount={balance} /></p>
        {target > 0 && <p className="mt-2 text-sm font-semibold text-primary">
          {balance >= target
            ? t('Target of {{target}} reached.', { target: formatCurrency(target) })
            : t('Target {{target}} · {{amount}} left to save.', { target: formatCurrency(target), amount: formatCurrency(target - balance) })}
        </p>}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <motion.button type="button" whileTap={{ scale: 0.98 }} onClick={() => startChange('add')}
          aria-pressed={action === 'add'}
          className="min-h-11 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white">
          {t('Add to fund')}
        </motion.button>
        <motion.button type="button" whileTap={{ scale: 0.98 }} onClick={() => startChange('use')}
          aria-pressed={action === 'use'} disabled={balance === 0}
          className="min-h-11 rounded-xl border border-ice px-4 py-2.5 text-sm font-semibold text-primary hover:bg-ice disabled:opacity-50">
          {t('Use fund')}
        </motion.button>
      </div>

      {action && <form onSubmit={saveChange} className="mt-4 grid grid-cols-2 items-end gap-3 rounded-xl border border-ice p-3 sm:flex sm:flex-wrap sm:p-4">
        <label className="col-span-2 min-w-0 flex-1 text-sm font-semibold text-navy sm:min-w-36">
          {t(action === 'use' ? 'Amount used (Rp)' : 'Amount added (Rp)')}
          <CurrencyInput required min={1} max={action === 'use' ? balance : undefined} value={amount}
            onValueChange={value => { setAmount(value); setMessage('') }} className={inputClass} />
        </label>
        <button type="button" onClick={() => { setAction(null); setMessage('') }}
          className="min-h-11 rounded-xl border border-ice px-3 py-2 text-sm font-semibold text-primary">
          {t('Cancel')}
        </button>
        <button type="submit" disabled={!Number(amount) || (action === 'use' && Number(amount) > balance)}
          className="min-h-11 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {t(action === 'use' ? 'Record use' : 'Record addition')}
        </button>
      </form>}

      <div className="mt-4">
        <FeatureDetails title={t('Set an emergency fund target (optional)')}>
          <form onSubmit={saveTarget} className="grid items-end gap-3 sm:flex sm:flex-wrap">
            <label className="min-w-0 flex-1 text-sm font-semibold text-navy sm:min-w-40">
              {t('Emergency fund target (Rp)')}
              <CurrencyInput required value={targetDraft ?? String(target)} onValueChange={value => {
                setTargetDraft(value)
                setMessage('')
              }} className={inputClass} />
            </label>
            <button type="submit" disabled={targetDraft === null || targetDraft === '' || Number(targetDraft) === target}
              className="min-h-11 rounded-xl border border-ice px-4 py-2.5 text-sm font-semibold text-primary disabled:opacity-50">
              {t('Save Goal')}
            </button>
          </form>
        </FeatureDetails>
      </div>

      {goal && goal.monthlyAllocation > 0 && <div className="mt-4 rounded-xl bg-background p-3 text-sm">
        <p>{t('Saved recurring plan: {{amount}} per payday.', { amount: formatCurrency(goal.monthlyAllocation) })}</p>
        <button type="button" className="mt-2 min-h-11 rounded-lg font-semibold text-primary underline" onClick={() => {
          const error = saveEmergencyFund({ clearRecurring: true })
          setMessage(error ?? 'Recurring emergency contribution cleared.')
        }}>
          {t('Clear recurring plan')}
        </button>
      </div>}
      {message && <p role="status" className="mt-3 text-sm text-secondary">{t(message)}</p>}
    </AnimatedCard>
  )
}
