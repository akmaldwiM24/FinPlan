import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import ScrollableTable from '../../../components/ui/ScrollableTable'
import FeatureDetails from '../../../components/ui/FeatureDetails'
import { CurrencyInput } from '../../../components/ui/CurrencyInput'
import { useGoalStore } from '../../../stores/useGoalStore'
import type { Goal } from '../../../types/goal'
import { calculateGoal, calculateGoalFundingTotals, getEmergencyFund, getGoalFunding } from '../../../utils/goalCalculator'
import { formatCurrency } from '../../../utils/formatCurrency'

type AllocationChoice =
  | { kind: 'saved' | 'focus' | 'split' }
  | { kind: 'custom'; value: string }

function AllocationPreview({ goal, available }: { goal: Goal; available: number }) {
  const { t } = useTranslation()
  const updateGoal = useGoalStore(state => state.updateGoal)
  const [choice, setChoice] = useState<AllocationChoice>({ kind: 'saved' })
  const [message, setMessage] = useState('')

  const budget = Math.max(0, available)
  const { remainingAmount } = calculateGoal(goal)
  const options = {
    saved: { label: 'Current plan', allocation: goal.monthlyAllocation },
    focus: { label: 'Prioritize purchase', allocation: Math.min(budget, remainingAmount) },
    split: { label: 'Split equally (50:50)', allocation: Math.min(Math.floor(budget / 2), remainingAmount) },
  }
  const draft = choice.kind === 'custom' ? choice.value : String(options[choice.kind].allocation)
  const amount = Number(draft)
  const overBudget = amount > budget
  const disabled = draft === '' || overBudget || amount === goal.monthlyAllocation

  function getFutureSavings(allocation: number) {
    const balance = available - allocation
    return balance < 0
      ? t('Above budget by') + ' ' + formatCurrency(-balance)
      : formatCurrency(balance)
  }

  function apply() {
    if (disabled) return
    const error = updateGoal(goal.id, { ...goal, monthlyAllocation: amount })
    if (!error) setChoice({ kind: 'saved' })
    setMessage(error ?? 'Allocation saved.')
  }

  return <div className="mt-4 space-y-4">
    <p className="text-sm text-muted">{t('Available after other goals')}: {formatCurrency(budget)}</p>
    <div className="grid gap-3 md:grid-cols-3">
      {(['saved', 'focus', 'split'] as const).map(kind => {
        const { label, allocation } = options[kind]
        const cycles = calculateGoal({ ...goal, monthlyAllocation: allocation }).estimatedMonths
        const isSelected = choice.kind === kind
        return <button key={kind} type="button" disabled={kind !== 'saved' && allocation === 0} aria-pressed={isSelected}
          onClick={() => { setChoice({ kind }); setMessage('') }}
          className={`min-w-0 space-y-1 rounded-xl border p-4 text-left transition-colors hover:border-accent focus-visible:outline-primary disabled:opacity-60 ${
            isSelected ? 'border-accent bg-ice' : 'border-ice'
          }`}>
          <strong className="block">{t(label)}</strong>
          <span className="block break-words text-sm">{goal.name}: {formatCurrency(allocation)}</span>
          <span className="block text-sm">{t('Future savings')}: {getFutureSavings(allocation)}</span>
          <span className="block text-xs text-secondary">{cycles === null ? t('No allocation') : t('Pay cycles to target') + ': ' + cycles}</span>
        </button>
      })}
    </div>
    <p className="text-sm" aria-live="polite">
      {choice.kind === 'saved'
        ? t("This is your saved plan.")
        : t("Saved per payday: {{saved}}. Trying: {{draft}}.", {
          saved: formatCurrency(goal.monthlyAllocation),
          draft: draft === '' ? '—' : formatCurrency(amount),
        })}
    </p>
    <FeatureDetails title={t("Try a different amount or see the comparison")}>
      <label className="block text-sm font-medium">{t('Allocation per payday')} (Rp)
      <CurrencyInput value={draft} onValueChange={value => { setChoice({ kind: 'custom', value }); setMessage('') }}
        className="mt-1 block w-full rounded-xl border border-ice bg-background px-3 py-2" />
    </label>
      <ScrollableTable label={t("Compare goal contributions")}>
      <table className="w-full min-w-[375px] text-left text-sm">
        <thead><tr><td /><th scope="col">{t('Saved plan')}</th><th scope="col">{t('Simulation')}</th></tr></thead>
        <tbody>
          {['Allocation per payday', 'Future savings', 'Pay cycles to target'].map(row =>
            <tr key={row} className="border-t border-ice"><th scope="row" className="py-2 pr-2 font-medium">{t(row)}</th>
              {[goal.monthlyAllocation, amount].map((value, index) => {
                const months = calculateGoal({ ...goal, monthlyAllocation: value }).estimatedMonths
                let result = formatCurrency(value)
                if (row === 'Future savings') result = getFutureSavings(value)
                if (row === 'Pay cycles to target') result = months === null ? t('No allocation') : String(months)
                return <td key={index}>{index === 1 && draft === '' ? '—' : result}</td>
              })}
            </tr>)}
        </tbody>
      </table>
      </ScrollableTable>
    </FeatureDetails>
    {budget === 0 && <Link className="block text-sm font-semibold text-primary underline" to="/salary-planner">{t("Check your savings plan")}</Link>}
    {overBudget && <p className="text-sm text-danger">{t('Reduce the amount to fit your available budget.')}</p>}
    <button type="button" disabled={disabled} onClick={apply}
      className="rounded-xl bg-primary px-4 py-2 text-white disabled:opacity-50">{t('Apply this allocation')}</button>
    <p role="status" className="text-sm">{message && t(message)}</p>
  </div>
}

export default function GoalSimulator({ savingsBudget, onEdit }: { savingsBudget: number; onEdit: (goal: Goal) => void }) {
  const { t } = useTranslation()
  const goals = useGoalStore(state => state.goals)
  const emergencyFund = getEmergencyFund(goals)
  const active = goals.filter(goal => goal.id !== emergencyFund?.id && !calculateGoal(goal).isCompleted)
  const [selectedId, setSelectedId] = useState('')
  const selected = active.find(goal => goal.id === selectedId) ?? active[0]

  if (!selected) return null

  return <section className="space-y-3 rounded-3xl bg-white p-6 text-navy shadow-sm">
    <h2 className="text-xl font-bold">{t('Goal simulator')}</h2>
    <p className="text-sm text-muted">
      {t((selected.cashBufferAllocation ?? 0) > 0
        ? "This goal uses your cash buffer. You can change the sources or amounts in the goal form."
        : "Keep your current split or try another amount before you save.")}
    </p>
    {active.length > 1 && <label className="block text-sm font-medium">{t('Choose a goal')}
        <select value={selected.id} onChange={e => setSelectedId(e.target.value)}
          className="mt-1 block w-full rounded-xl border border-ice px-3 py-2">
          {active.map(goal => <option key={goal.id} value={goal.id}>{goal.name}</option>)}
        </select>
      </label>}
    {(selected.cashBufferAllocation ?? 0) > 0 ? (
      <div className="space-y-3">
        <p className="font-semibold">{t("{{savings}} from savings + {{buffer}} from cash buffer per payday.", {
          savings: formatCurrency(getGoalFunding(selected).savings),
          buffer: formatCurrency(getGoalFunding(selected).buffer),
        })}</p>
        <button type="button" onClick={() => onEdit(selected)}
          className="rounded-xl border border-ice px-4 py-2 text-sm font-semibold text-primary hover:bg-ice">
          {t("Change funding sources")}
        </button>
      </div>
    ) : (
      <AllocationPreview key={selected.id} goal={selected}
        available={savingsBudget - calculateGoalFundingTotals(goals.filter(goal => goal.id !== selected.id)).savings} />
    )}
  </section>
}
