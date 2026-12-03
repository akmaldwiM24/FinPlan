import { useTranslation } from 'react-i18next'

import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  ChartNoAxesColumnIncreasing,
  UserRound,
  Wallet,
  PiggyBank,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  ShieldCheck,
} from 'lucide-react'

import {
  motion,
  AnimatePresence,
} from 'motion/react'

import { useFinanceStore } from '../../stores/useFinanceStore'
import { useSettingsStore } from '../../stores/useSettingsStore'
import { formatCurrency } from '../../utils/formatCurrency'

const steps = [
  {
    title: 'Profile',
    icon: UserRound,
  },
  {
    title: 'Income',
    icon: Wallet,
  },
  {
    title: 'Savings',
    icon: PiggyBank,
  },
]

const inputClass =
  'mt-2 w-full rounded-xl border border-ice bg-background px-4 py-4 text-sm font-medium text-navy outline-none transition-colors focus:border-accent'

export default function OnboardingPage() {
  const { t } = useTranslation()

  const {
    monthlyIncome,
    savingsPercentage,
    setSalaryPlan,
  } = useFinanceStore()

  const {
    profile,
    updateProfile,
    completeOnboarding,
  } = useSettingsStore()

  // Local onboarding state
  const [step, setStep] = useState(0)

  const [name, setName] = useState(
    profile.displayName
  )

  const [incomeInput, setIncomeInput] = useState(
    monthlyIncome > 0
      ? String(monthlyIncome)
      : ''
  )

  const [savingsRate, setSavingsRate] = useState(
    monthlyIncome > 0
      ? savingsPercentage
      : 50
  )

  const income = Number(incomeInput)

  const validIncome =
    incomeInput.trim() !== '' &&
    Number.isSafeInteger(income) &&
    income > 0

  const previewIncome =
    validIncome ? income : 0

  const plannedSavings = Math.round(
    previewIncome * savingsRate / 100
  )

  const livingBudget =
    previewIncome - plannedSavings

  const hasExistingPlan = monthlyIncome > 0

  const CurrentIcon = steps[step].icon

  // Complete first-time setup
  const handleFinish = () => {
    if (!validIncome) return

    if (
      !Number.isFinite(savingsRate) ||
      savingsRate < 0 ||
      savingsRate > 100
    ) {
      return
    }

    updateProfile({
      ...profile,
      displayName: name,
    })

    setSalaryPlan(
      income,
      savingsRate,
      'percentage'
    )

    completeOnboarding()
  }

  // Continue to next step
  const handleNext = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (step === 1 && !validIncome) {
      return
    }

    if (step < steps.length - 1) {
      setStep((previous) => previous + 1)
    } else {
      handleFinish()
    }
  }

  // Return to previous step
  const handleBack = () => {
    setStep((previous) =>
      Math.max(0, previous - 1)
    )
  }

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-navy to-secondary px-4 py-10">

      {/* Background Decorations */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 -z-10 h-96 w-96 rounded-full bg-sky/10"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 -z-10 h-[500px] w-[500px] rounded-full bg-accent/20"
      />

      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.6,
          ease: 'easeOut',
        }}
        className="w-full max-w-lg"
      >

        {/* Brand */}
        <div className="mb-8 flex items-center justify-center gap-3">

          <div className="rounded-xl bg-white/10 p-3 text-sky">
            <ChartNoAxesColumnIncreasing size={28} />
          </div>

          <span className="text-3xl font-extrabold tracking-tight text-white">
            FinPlan
          </span>

        </div>

        {/* Onboarding Card */}
        <div className="rounded-3xl bg-surface p-6 shadow-2xl sm:p-9">

          {/* Step Indicator */}
          <div className="grid grid-cols-3 gap-3">

            {steps.map((item, index) => (
              <div key={item.title}>

                <div className="h-1.5 overflow-hidden rounded-full bg-ice">

                  <motion.div
                    initial={false}
                    animate={{
                      width:
                        index <= step
                          ? '100%'
                          : '0%',
                    }}
                    transition={{
                      duration: 0.4,
                    }}
                    className="h-full rounded-full bg-accent"
                  />

                </div>

                <p className={`mt-2 text-center text-xs font-semibold ${
                  index <= step
                    ? 'text-secondary'
                    : 'text-muted'
                }`}>
                  {t(item.title)}
                </p>

              </div>
            ))}

          </div>

          {/* Form */}
          <form onSubmit={handleNext}>

            <AnimatePresence mode="wait">

              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >

                {/* Step Icon */}
                <div className="mx-auto mt-9 flex h-20 w-20 items-center justify-center rounded-3xl bg-ice text-secondary">
                  <CurrentIcon
                    size={36}
                    strokeWidth={1.7}
                  />
                </div>

                {/* Step 1: Profile */}
                {step === 0 && (
                  <>

                    <div className="mt-6 text-center">

                      <h1 className="text-2xl font-extrabold text-navy">
                        {t("Welcome to FinPlan!")}
                      </h1>

                      <p className="mt-3 text-sm leading-relaxed text-muted">
                        {t("Let's set up your personal financial workspace.")}
                      </p>

                    </div>

                    <label className="mt-8 block text-sm font-semibold text-navy">

                      {t("What should we call you?")}

                      <input
                        type="text"
                        maxLength={50}
                        value={name}
                        onChange={(e) =>
                          setName(e.target.value)
                        }
                        placeholder={t("Enter your name")}
                        className={inputClass}
                      />

                    </label>

                    <p className="mt-3 text-xs text-muted">
                      {t("Optional. You can change your name later in Settings.")}
                    </p>

                  </>
                )}

                {/* Step 2: Monthly Income */}
                {step === 1 && (
                  <>

                    <div className="mt-6 text-center">

                      <h1 className="text-2xl font-extrabold text-navy">
                        {t("Set your income")}
                      </h1>

                      <p className="mt-3 text-sm leading-relaxed text-muted">
                        {t("How much do you earn every month?")}
                      </p>

                    </div>

                    <label className="mt-8 block text-sm font-semibold text-navy">

                      {t("Net Monthly Income (Rp)")}

                      <input
                        type="number"
                        required
                        min={1}
                        step={1}
                        value={incomeInput}
                        onChange={(e) =>
                          setIncomeInput(e.target.value)
                        }
                        placeholder={t("e.g. 4500000")}
                        className={inputClass}
                      />

                    </label>

                    {validIncome && (
                      <div className="mt-4 rounded-xl bg-ice p-4">

                        <p className="text-xs text-secondary">
                          {t("Your Monthly Income")}
                        </p>

                        <p className="mt-2 text-xl font-extrabold text-primary">
                          {formatCurrency(income)}
                        </p>

                      </div>
                    )}

                    <p className="mt-3 text-xs leading-relaxed text-muted">
                      {t("Enter your monthly take-home income after deductions.")}
                    </p>

                  </>
                )}

                {/* Step 3: Savings Plan */}
                {step === 2 && (
                  <>

                    <div className="mt-6 text-center">

                      <h1 className="text-2xl font-extrabold text-navy">
                        {t("Build your savings plan")}
                      </h1>

                      <p className="mt-3 text-sm leading-relaxed text-muted">
                        {t("How much would you like to save every month?")}
                      </p>

                    </div>

                    {/* Income Summary */}
                    <div className="mt-7 rounded-xl bg-background p-4">

                      <p className="text-xs text-muted">
                        {t("Monthly Income")}
                      </p>

                      <p className="mt-1 text-lg font-bold text-navy">
                        {formatCurrency(previewIncome)}
                      </p>

                    </div>

                    {/* Savings Slider */}
                    <div className="mt-6">

                      <div className="flex items-center justify-between">

                        <label
                          htmlFor="onboarding-savings"
                          className="text-sm font-semibold text-navy"
                        >
                          {t("Savings Target")}
                        </label>

                        <span className="text-2xl font-extrabold text-primary">
                          {Number(savingsRate.toFixed(2))}%
                        </span>

                      </div>

                      <input
                        id="onboarding-savings"
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={savingsRate}
                        onChange={(e) =>
                          setSavingsRate(
                            Number(e.target.value)
                          )
                        }
                        className="mt-5 w-full accent-secondary"
                      />

                      <div className="mt-2 flex justify-between text-xs text-muted">
                        <span>0%</span>
                        <span>50%</span>
                        <span>100%</span>
                      </div>

                    </div>

                    {/* Quick Presets */}
                    <div className="mt-5 grid grid-cols-3 gap-3">

                      {[50, 55, 60].map((rate) => (
                        <motion.button
                          key={rate}
                          type="button"
                          aria-pressed={savingsRate === rate}
                          whileTap={{ scale: 0.96 }}
                          onClick={() =>
                            setSavingsRate(rate)
                          }
                          className={`rounded-xl border py-3 text-sm font-bold transition-colors ${
                            savingsRate === rate
                              ? 'border-primary bg-primary text-white'
                              : 'border-ice bg-background text-primary'
                          }`}
                        >
                          {rate}%
                        </motion.button>
                      ))}

                    </div>

                    {/* Allocation Summary */}
                    <div className="mt-6 grid grid-cols-2 gap-3">

                      <div className="rounded-xl bg-ice p-4">

                        <p className="text-xs text-secondary">
                          {t("Monthly Savings")}
                        </p>

                        <p className="mt-2 break-words text-base font-extrabold text-navy">
                          {formatCurrency(plannedSavings)}
                        </p>

                      </div>

                      <div className="rounded-xl bg-background p-4">

                        <p className="text-xs text-muted">
                          {t("Living Budget")}
                        </p>

                        <p className="mt-2 break-words text-base font-extrabold text-navy">
                          {formatCurrency(livingBudget)}
                        </p>

                      </div>

                    </div>

                    {/* Allocation Bar */}
                    <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-light-blue">

                      <motion.div
                        initial={false}
                        animate={{
                          width: `${savingsRate}%`,
                        }}
                        transition={{ duration: 0.3 }}
                        className="h-full bg-secondary"
                      />

                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-muted">
                      {t("You can adjust your savings percentage or set an exact savings amount in Salary Planner later.")}
                    </p>

                  </>
                )}

              </motion.div>

            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="mt-8 flex gap-3">

              {step > 0 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex items-center justify-center gap-2 rounded-xl border border-ice px-4 py-3.5 text-sm font-semibold text-muted hover:bg-background"
                >
                  <ArrowLeft size={18} />
                  {t("Back")}
                </button>
              )}

              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                disabled={step > 0 && !validIncome}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
              >

                {step === steps.length - 1 ? (
                  <>
                    {t("Get Started")}
                    <CheckCircle size={18} />
                  </>
                ) : (
                  <>
                    {t("Continue")}
                    <ArrowRight size={18} />
                  </>
                )}

              </motion.button>

            </div>

          </form>

          {/* Preserve Existing Financial Plan */}
          {hasExistingPlan && step === 0 && (
            <div className="mt-6 border-t border-ice pt-5 text-center">

              <p className="text-xs leading-relaxed text-muted">
                {t("You already have a saved financial plan. Continue with your existing data if you don't want to change it.")}
              </p>

              <button
                type="button"
                onClick={completeOnboarding}
                className="mt-3 text-xs font-bold text-secondary hover:text-accent"
              >
                {t("Continue with existing plan")}
              </button>

            </div>
          )}

          <p className="mt-6 text-center text-xs text-muted">
            {t("Step")}{' '} {step + 1} {' '}{t("of")}{' '} {steps.length}
          </p>

        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-light-blue">

          <ShieldCheck size={16} />

          {t("Your data is stored locally in your browser.")}

        </div>

      </motion.div>

    </main>
  )
}
