import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { CurrencyInput } from '../../../components/ui/CurrencyInput'
import { useSpendingStore } from '../../../stores/useSpendingStore'
import type { Expense } from '../../../types/finance'
import { calculateSpendingLimit } from '../../../utils/financeCalculator'
import { formatCurrency } from '../../../utils/formatCurrency'

interface Props {
  cycleKey: number
  daysLeft: number
  expenses: Expense[]
  reserve: number
  goalBuffer: number
}

export default function SpendingLimit({ cycleKey, daysLeft, expenses, reserve, goalBuffer }: Props) {
  const { t } = useTranslation()
  const cycle = useSpendingStore(state => state.cycle?.key === cycleKey ? state.cycle : null)
  const saveBalance = useSpendingStore(state => state.saveBalance)
  const updateBill = useSpendingStore(state => state.updateBill)
  const [draft, setDraft] = useState<string | null>(null)
  const [balanceSaved, setBalanceSaved] = useState(false)

  const balance = cycle?.balance ?? null
  const inputValue = draft ?? (balance === null ? '' : String(balance))
  const hasBalanceEdit = draft !== null && draft !== String(balance)
  const bills = expenses
    .filter(expense => expense.frequency === 'monthly' && expense.amount > 0)
    .map(expense => ({
      ...expense,
      amount: Math.round(expense.amount),
      paid: Object.hasOwn(cycle?.paidBills ?? {}, expense.id),
    }))
  const unpaid = bills.reduce((total, bill) => total + (bill.paid ? 0 : bill.amount), 0)
  const limit = balance === null ? null : calculateSpendingLimit(balance, unpaid, reserve, daysLeft)

  function handleBalanceSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inputValue === '' || !hasBalanceEdit) return
    saveBalance(cycleKey, Number(inputValue))
    setDraft(null)
    setBalanceSaved(true)
  }

  return (
    <section className="space-y-5 rounded-3xl bg-white p-6 text-navy shadow-sm">
      <div>
        <h2 className="text-xl font-bold">{t('Daily spending limit')}</h2>
        <p className="mt-1 text-sm text-muted">{t('{{count}} spending days until payday, including today.', { count: daysLeft })}</p>
      </div>

      <form onSubmit={handleBalanceSubmit} className="grid items-end gap-3 sm:flex sm:flex-wrap">
        <label className="min-w-0 flex-1 text-sm font-medium sm:min-w-48">
          {t('Current spending balance (Rp)')}
          <CurrencyInput required value={inputValue} onValueChange={value => {
            setDraft(value)
            setBalanceSaved(false)
          }} className="mt-1 block w-full rounded-xl border border-ice bg-background px-3 py-2" />
        </label>
        <button type="submit" disabled={inputValue === '' || !hasBalanceEdit}
          className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {t('Save balance')}
        </button>
      </form>
      <p className="text-sm text-muted">{t('Enter your balance after setting aside savings. Include cash to keep aside and money for unpaid bills.')}</p>
      {goalBuffer > 0 && <p className="text-sm text-muted">
        {t('Set aside {{amount}} for goals from your cash buffer before entering the spending balance.', { amount: formatCurrency(goalBuffer) })}
      </p>}
      {balanceSaved && <p role="status" className="text-sm text-secondary">{t('Spending balance saved.')}</p>}

      {limit && (
        <div aria-live="polite" className="space-y-3 rounded-2xl bg-background p-4">
          <dl className="grid grid-cols-2 gap-3 [overflow-wrap:anywhere] xl:grid-cols-4">
            <div><dt className="text-sm text-muted">{t('Unpaid monthly bills')}</dt><dd className="font-bold">{formatCurrency(unpaid)}</dd></div>
            <div><dt className="text-sm text-muted">{t('Cash to keep aside')}</dt><dd className="font-bold">{formatCurrency(reserve)}</dd></div>
            <div><dt className="text-sm text-muted">{t('Left for spending')}</dt><dd className="font-bold">{formatCurrency(limit.available)}</dd></div>
            <div><dt className="text-sm text-muted">{t('You can spend about this much per day')}</dt><dd className="font-bold">{formatCurrency(limit.daily)}</dd></div>
          </dl>
          {limit.shortfall > 0 && <p className="text-sm text-danger">
            {t('Balance is {{amount}} short of covering unpaid bills and cash to keep aside.', { amount: formatCurrency(limit.shortfall) })}
          </p>}
        </div>
      )}

      <div className="space-y-2">
        <h3 className="font-semibold">{t('Monthly bills in this pay cycle')}</h3>
        {bills.length === 0 ? (
          <Link to="/budget-planner" className="text-sm font-medium text-primary underline">{t('Add monthly bills in Budget Planner')}</Link>
        ) : (
          <>
            <p className="text-sm text-muted">{t('Choose an action when you pay a bill. FinPlan updates the amount you still need to set aside.')}</p>
            <ul className="divide-y divide-ice">
              {bills.map(bill => (
                <li key={bill.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-medium">{t(bill.name)}</p>
                    <p className="text-sm text-muted">{formatCurrency(bill.amount)} · {t(bill.paid ? 'Bill paid' : 'Bill unpaid')}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {bill.paid ? (
                      <button type="button" onClick={() => updateBill(cycleKey, bill.id, bill.amount, 'undo')}
                        className="rounded-lg border border-ice px-3 py-1.5 text-sm">{t('Undo payment record')}</button>
                    ) : (
                      <>
                        <button type="button" onClick={() => updateBill(cycleKey, bill.id, bill.amount, 'mark-paid')}
                          className="rounded-lg border border-ice px-3 py-1.5 text-sm">{t('Already deducted from balance')}</button>
                        <button type="button" disabled={balance === null || bill.amount > balance || hasBalanceEdit}
                          onClick={() => updateBill(cycleKey, bill.id, bill.amount, 'deduct')}
                          className="rounded-lg bg-primary px-3 py-1.5 text-sm text-white disabled:opacity-50">{t('Record and deduct from balance')}</button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}
