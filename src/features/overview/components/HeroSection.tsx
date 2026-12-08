import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, CalendarDays } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import AnimatedAmount from '../../../components/ui/AnimatedAmount'

interface Props {
  actionLabel: string
  actionPath: string
  hint: string
  periodLabel: string
  income: number
  expenses: number
  savings: number
  reserve: number
  capacity: number | null
  unassigned: number
}

export default function HeroSection({
  actionLabel, actionPath, hint, periodLabel, income, expenses, savings, reserve, capacity, unassigned,
}: Props) {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()
  const [active, setActive] = useState<string | null>(null)
  const entries = [
    { label: 'Planned Expenses', amount: expenses, color: '#53768a', help: 'Food, transport and bills you entered' },
    { label: 'Cash to keep aside', amount: reserve, color: '#b58751', help: 'Cash buffer is money you want to keep available for unexpected costs.' },
    { label: 'Planned Savings', amount: savings, color: '#147668', help: 'What you chose to save each payday' },
    { label: 'Pay left unassigned', amount: unassigned, color: '#b5c9c6', help: 'Money left after expenses, savings and cash buffer.' },
  ]
  const maxWidth = Math.max(1, income)
  let remaining = income
  const segments = entries.map(entry => {
    const visibleAmount = Math.min(entry.amount, remaining)
    remaining -= visibleAmount
    return { ...entry, share: visibleAmount / maxWidth * 100 }
  })
  const selected = entries.find(entry => entry.label === active)

  return (
    <section aria-label={t('Financial Overview')}
      className="grid min-w-0 gap-6 rounded-[1.75rem] border border-ice bg-surface p-5 sm:p-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10 lg:p-10">
      <div className="min-w-0 self-center">
        <p className="flex items-center gap-2 text-sm font-semibold text-secondary">
          <CalendarDays size={17} aria-hidden="true" /> {periodLabel}
        </p>
        <h1 className="mt-4 max-w-xl text-4xl leading-[1.09] font-extrabold tracking-[-0.045em] text-navy sm:text-5xl">
          {t('Your payday plan')}
        </h1>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted sm:text-base">{hint}</p>
        <motion.div whileTap={reduceMotion ? undefined : { scale: 0.98 }} className="mt-6 w-fit max-w-full">
          <Link to={actionPath}
            className="group inline-flex min-h-11 items-center gap-3 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-navy">
            {actionLabel}
            <ArrowUpRight size={18} aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none motion-reduce:transition-none" />
          </Link>
        </motion.div>
        {capacity !== null && <p className="mt-6 text-sm text-muted">
          {t('Savings capacity')}{' '}
          <span className="font-extrabold text-navy tabular-nums"><AnimatedAmount amount={capacity} /></span>
        </p>}
      </div>

      <div className="min-w-0 rounded-2xl border border-ice bg-background p-4 sm:p-6">
        <h2 className="text-sm font-semibold text-muted">{t('Total income per month')}</h2>
        <p className="mt-1 break-words text-3xl font-extrabold tracking-tight text-navy tabular-nums sm:text-4xl">
          <AnimatedAmount amount={income} />
        </p>
        <div aria-hidden="true" className="mt-5 flex h-3 overflow-hidden rounded-full bg-ice">
          {segments.map(({ label, color, share }) => (
            <motion.span key={label} initial={false} style={{ backgroundColor: color }}
              animate={{ width: `${share}%`, opacity: !active || active === label ? 1 : 0.28 }}
              transition={{ duration: reduceMotion ? 0 : 0.35, ease: 'easeOut' }} />
          ))}
        </div>
        <ul className="mt-3 space-y-0.5">
          {entries.map(({ label, amount, color }) => (
            <li key={label}>
              <button type="button" aria-pressed={active === label}
                onClick={() => setActive(previous => previous === label ? null : label)}
                className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-2 text-left text-xs transition-colors sm:text-sm ${
                  active === label ? 'bg-ice' : 'hover:bg-surface'
                }`}>
                <span className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                  {t(label)}
                </span>
                <span className="min-w-0 break-words text-right font-semibold tabular-nums"><AnimatedAmount amount={amount} /></span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-2 min-h-8 px-2 text-xs leading-relaxed text-muted" aria-live="polite">
          {selected ? t(selected.help) : t('Select a row to see what it covers.')}
        </p>
      </div>
    </section>
  )
}
