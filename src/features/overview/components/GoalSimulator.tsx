import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import FeatureDetails from '../../../components/ui/FeatureDetails'
import { CurrencyInput } from '../../../components/ui/CurrencyInput'
import { useGoalStore } from '../../../stores/useGoalStore'
import type { Goal } from '../../../types/goal'
import { calculateGoal, calculateTotalAllocation } from '../../../utils/goalCalculator'
import { formatCurrency } from '../../../utils/formatCurrency'

function AllocationPreview({ goal, available }: { goal: Goal; available: number }) {
  const { t } = useTranslation()
  const updateGoal = useGoalStore(state => state.updateGoal)
  const [draft, setDraft] = useState(String(goal.monthlyAllocation))
  const [message, setMessage] = useState('')
  const amount = Number(draft)
  const overBudget = amount > Math.max(0, available)
  const disabled = draft === '' || overBudget || amount === goal.monthlyAllocation

  const budget = Math.max(0, available)
  const { remainingAmount } = calculateGoal(goal)
  const recommendations = [
    { label: 'Prioritize purchase', allocation: Math.min(budget, remainingAmount) },
    { label: 'Split with future savings', allocation: Math.min(Math.floor(budget / 2), remainingAmount) },
  ]

  function apply() {
    if (disabled) return
    const error = updateGoal(goal.id, { ...goal, monthlyAllocation: amount })
    setMessage(error ?? 'Allocation saved.')
  }

  return <div className="mt-4 space-y-4">
    <p className="text-sm text-muted">{t('Available after other goals')}: {formatCurrency(Math.max(0, available))}</p>
    <div className="grid gap-3 sm:grid-cols-2">
      {recommendations.map(({ label, allocation }) => {
        const cycles = calculateGoal({ ...goal, monthlyAllocation: allocation }).estimatedMonths
        const isSelected = draft !== '' && amount === allocation
        return <button key={label} type="button" disabled={allocation === 0} aria-pressed={isSelected}
          onClick={() => { setDraft(String(allocation)); setMessage('') }}
          className={`space-y-1 rounded-xl border p-4 text-left hover:border-accent focus-visible:outline-primary disabled:opacity-60 ${
            isSelected ? 'border-accent bg-ice' : 'border-ice'
          }`}>
          <strong className="block">{t(label)}</strong>
          <span className="block text-sm">{goal.name}: {formatCurrency(allocation)}</span>
          <span className="block text-sm">{t('Future savings')}: {formatCurrency(budget - allocation)}</span>
          <span className="block text-xs text-secondary">{cycles === null ? t('No allocation') : t('Pay cycles to target') + ': ' + cycles}</span>
        </button>
      })}
    </div>
    <p className="text-sm" aria-live="polite">
      {t("Saved per payday: {{saved}}. Trying: {{draft}}.", {
        saved: formatCurrency(goal.monthlyAllocation),
        draft: draft === '' ? '—' : formatCurrency(amount),
      })}
    </p>
    <FeatureDetails title={t("Try a different amount or see the comparison")}>
      <label className="block text-sm font-medium">{t('Allocation per payday')} (Rp)
      <CurrencyInput value={draft} onValueChange={value => { setDraft(value); setMessage('') }}
        className="mt-1 block w-full rounded-xl border border-ice bg-background px-3 py-2" />
    </label>
      <table className="w-full text-left text-sm">
        <thead><tr><td /><th scope="col">{t('Saved plan')}</th><th scope="col">{t('Simulation')}</th></tr></thead>
        <tbody>
          {['Allocation per payday', 'Future savings', 'Pay cycles to target'].map(row =>
            <tr key={row} className="border-t border-ice"><th scope="row" className="py-2 pr-2 font-medium">{t(row)}</th>
              {[goal.monthlyAllocation, amount].map((value, index) => {
                const months = calculateGoal({ ...goal, monthlyAllocation: value }).estimatedMonths
                let result = formatCurrency(value)
                if (row === 'Future savings') {
                  const balance = available - value
                  result = balance < 0 ? t('Above budget by') + ' ' + formatCurrency(-balance) : formatCurrency(balance)
                }
                if (row === 'Pay cycles to target') result = months === null ? t('No allocation') : String(months)
                return <td key={index}>{index === 1 && draft === '' ? '—' : result}</td>
              })}
            </tr>)}
        </tbody>
      </table>
    </FeatureDetails>
    {budget === 0 && <Link className="block text-sm font-semibold text-primary underline" to="/salary-planner">{t("Check your savings plan")}</Link>}
    {overBudget && <p className="text-sm text-danger">{t('Reduce the amount to fit your available budget.')}</p>}
    <button type="button" disabled={disabled} onClick={apply}
      className="rounded-xl bg-primary px-4 py-2 text-white disabled:opacity-50">{t('Apply this allocation')}</button>
    <p role="status" className="text-sm">{message && t(message)}</p>
  </div>
}

export default function GoalSimulator({ savingsBudget }: { savingsBudget: number }) {
  const { t } = useTranslation()
  const goals = useGoalStore(state => state.goals)
  const active = goals.filter(goal => !calculateGoal(goal).isCompleted)
  const [selectedId, setSelectedId] = useState('')
  const selected = active.find(goal => goal.id === selectedId) ?? active[0]

  if (!selected) return null

  return <section className="space-y-3 rounded-3xl bg-white p-6 text-navy shadow-sm">
    <h2 className="text-xl font-bold">{t('Goal simulator')}</h2>
    <p className="text-sm text-muted">{t("Choose more for your goal or keep some money for the future.")}</p>
    {active.length > 1 && <label className="block text-sm font-medium">{t('Choose a goal')}
        <select value={selected.id} onChange={e => setSelectedId(e.target.value)}
          className="mt-1 block w-full rounded-xl border border-ice px-3 py-2">
          {active.map(goal => <option key={goal.id} value={goal.id}>{goal.name}</option>)}
        </select>
      </label>}
      <AllocationPreview key={selected.id} goal={selected}
        available={savingsBudget - (calculateTotalAllocation(active) - selected.monthlyAllocation)} />
  </section>
}
