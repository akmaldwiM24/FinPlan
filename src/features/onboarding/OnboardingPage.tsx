import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, ShieldCheck, Wallet } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'

import Brand from '../../components/common/Brand'
import { CurrencyInput } from '../../components/ui/CurrencyInput'
import FeatureDetails from '../../components/ui/FeatureDetails'
import { useFinanceStore } from '../../stores/useFinanceStore'
import { useSettingsStore } from '../../stores/useSettingsStore'
import { sumIncomeSources } from '../../utils/financeCalculator'

export default function OnboardingPage() {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()
  const { monthlyIncome, incomeSources, savingsPercentage, savingsMode, setSalaryPlan } = useFinanceStore()
  const { profile, updateProfile, completeOnboarding } = useSettingsStore()
  const extraIncome = sumIncomeSources(incomeSources)
  const hasExistingPlan = monthlyIncome > 0
  const [name, setName] = useState(profile.displayName)
  const [incomeInput, setIncomeInput] = useState(hasExistingPlan ? String(monthlyIncome - extraIncome) : '')
  const totalIncome = Number(incomeInput) + extraIncome
  const validIncome = incomeInput !== '' && Number.isSafeInteger(totalIncome) && totalIncome > 0

  function finish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!validIncome) return
    updateProfile({ ...profile, displayName: name })
    setSalaryPlan(totalIncome, hasExistingPlan ? savingsPercentage : 0, hasExistingPlan ? savingsMode : 'amount')
    completeOnboarding()
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-center gap-6 px-4 py-9 sm:px-8">
      <div><Brand /></div>
      <motion.section initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: 'easeOut' }}
        className="rounded-[1.75rem] border border-ice bg-surface p-6 sm:p-10">
        <div className="grid size-10 place-items-center rounded-xl bg-ice text-secondary">
          <Wallet size={21} aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight text-navy sm:text-4xl">{t('Set your income')}</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{t('Start with your salary, then add what you spend before choosing what to save.')}</p>

        <form className="mt-6 space-y-4" onSubmit={finish}>
          <label className="block text-sm font-semibold text-navy">
            {t('Net Monthly Income (Rp)')}
            <CurrencyInput required min={extraIncome > 0 ? 0 : 1} value={incomeInput} onValueChange={setIncomeInput}
              placeholder={t('e.g. 4500000')}
              className="mt-2 block min-h-14 w-full rounded-xl border border-ice bg-background px-4 text-lg font-semibold tabular-nums" />
          </label>
          <p className="text-xs leading-relaxed text-muted">{t('Enter your monthly take-home income after deductions.')}</p>
          <FeatureDetails title={t('Use a name (optional)')}>
            <label className="block text-sm font-medium text-navy">
              {t('What should we call you?')}
              <input type="text" autoComplete="given-name" maxLength={50} value={name} onChange={event => setName(event.target.value)}
                className="mt-2 block min-h-11 w-full rounded-xl border border-ice bg-background px-4" />
            </label>
          </FeatureDetails>
          <motion.button type="submit" disabled={!validIncome} whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-navy disabled:opacity-50">
            {t('Get Started')} <ArrowRight size={18} aria-hidden="true" />
          </motion.button>
          {incomeInput && !validIncome && <p className="text-sm text-danger">{t('Enter at least one income amount above zero.')}</p>}
        </form>

        {hasExistingPlan && <button type="button" onClick={completeOnboarding}
          className="mt-4 min-h-11 rounded-lg text-sm font-semibold text-primary underline">
          {t('Continue with existing plan')}
        </button>}
      </motion.section>
      <p className="flex items-center gap-2 text-xs leading-relaxed text-muted">
        <ShieldCheck size={17} aria-hidden="true" /> {t('Your data is stored locally in your browser.')}
      </p>
    </main>
  )
}
