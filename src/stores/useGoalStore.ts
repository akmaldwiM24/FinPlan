
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type {
    Goal,
    GoalInput,
    GoalState,
} from '../types/goal'

import { useFinanceStore } from './useFinanceStore'
import { calculateFinance, payPeriod } from '../utils/financeCalculator'

import {
    calculateGoal,
    calculateGoalFundingTotals,
    getEmergencyFund,
} from '../utils/goalCalculator'

function validateGoal(goal: GoalInput) {
    if (!goal.name.trim()) {
        return 'Goal name is required.'
    }

    if (
        !Number.isSafeInteger(goal.targetAmount) ||
        goal.targetAmount <= 0
    ) {
        return 'Target amount must be greater than zero.'
    }

    if (
        !Number.isSafeInteger(goal.savedAmount) ||
        goal.savedAmount < 0 ||
        goal.savedAmount > goal.targetAmount
    ) {
        return 'Invalid actual savings amount.'
    }

    if (
        !Number.isSafeInteger(goal.monthlyAllocation) ||
        goal.monthlyAllocation < 0
    ) {
        return 'Invalid monthly allocation.'
    }

    const buffer = goal.cashBufferAllocation ?? 0
    if (!Number.isSafeInteger(buffer) || buffer < 0 || buffer > goal.monthlyAllocation) {
        return 'Invalid cash buffer contribution.'
    }

    if (
        goal.targetDate &&
        !/^\d{4}-(0[1-9]|1[0-2])$/.test(goal.targetDate)
    ) {
        return 'Invalid target date.'
    }

    return null
}

function validateAllocation(currentGoals: Goal[], nextGoals: Goal[]) {
    const { monthlyIncome, savingsPercentage, expenses, weeksPerMonth, payday, reserve } =
        useFinanceStore.getState()
    const budget = calculateFinance(monthlyIncome, savingsPercentage, expenses, weeksPerMonth, payPeriod(payday), reserve)
    const current = calculateGoalFundingTotals(currentGoals)
    const next = calculateGoalFundingTotals(nextGoals)
    const savingsBudget = Math.min(budget.plannedSavings, budget.savingsCapacity)

    if (next.savings > savingsBudget && next.savings > current.savings) {
        return 'Your goal contribution is higher than the available savings.'
    }
    if (next.buffer > budget.availableBuffer && next.buffer > current.buffer) {
        return 'Your goal contribution is higher than the available cash buffer.'
    }
    return null
}

export const useGoalStore = create<GoalState>()(
    persist(
        (set, get) => ({
            goals: [],
            // Create Goal
            addGoal: (input) => {
                const error = validateGoal(input)

                if (error) return error

                const goal: Goal = {
                    ...input,
                    name: input.name.trim(),
                    id: crypto.randomUUID(),
                }

                const currentGoals = get().goals
                const nextGoals = [...currentGoals, goal]

                const allocationError = validateAllocation(
                    currentGoals,
                    nextGoals
                )

                if (allocationError) return allocationError

                set({ goals: nextGoals })

                return null
            },

            // Update Goal
            updateGoal: (id, input) => {
                const currentGoals = get().goals

                const existingGoal = currentGoals.find(
                    (goal) => goal.id === id
                )

                if (!existingGoal) {
                    return 'Goal not found.'
                }

                const updatedGoal: Goal = {
                    ...input,
                    id,
                    name: input.name.trim(),
                    savedAmount: existingGoal.savedAmount,
                }

                const error = validateGoal(updatedGoal)

                if (error) return error

                const nextGoals = currentGoals.map(
                    (goal) =>
                        goal.id === id ? updatedGoal : goal
                )

                const allocationError = validateAllocation(
                    currentGoals,
                    nextGoals
                )

                if (allocationError) return allocationError

                set({ goals: nextGoals })

                return null
            },

            saveEmergencyFund: (updates) => {
                const { goals } = get()
                const existing = getEmergencyFund(goals)
                const savedAmount = updates.savedAmount ?? existing?.savedAmount ?? 0
                const targetAmount = updates.targetAmount ?? existing?.targetAmount ?? 0
                if (![savedAmount, targetAmount].every(value => Number.isSafeInteger(value) && value >= 0)) {
                    return 'Enter a valid emergency fund amount.'
                }

                const fund: Goal = {
                    id: existing?.id ?? crypto.randomUUID(),
                    name: existing?.name ?? 'Emergency Fund',
                    category: 'Emergency Fund',
                    priority: existing?.priority ?? 'high',
                    targetDate: existing?.targetDate ?? '',
                    savedAmount,
                    targetAmount,
                    monthlyAllocation: updates.clearRecurring ? 0 : existing?.monthlyAllocation ?? 0,
                    cashBufferAllocation: updates.clearRecurring ? 0 : existing?.cashBufferAllocation ?? 0,
                }

                set({
                    goals: existing
                        ? goals.map(goal => goal.id === existing.id ? fund : goal)
                        : [...goals, fund],
                })
                return null
            },

            recordUnexpectedFundChange: (change) => {
                if (!Number.isSafeInteger(change) || change === 0) {
                    return 'Enter an amount above zero.'
                }
                const { goals, saveEmergencyFund } = get()
                const balance = getEmergencyFund(goals)?.savedAmount ?? 0
                if (balance + change < 0) return 'Amount exceeds the available unexpected expenses fund.'
                return saveEmergencyFund({ savedAmount: balance + change })
            },

            // Delete Goal
            removeGoal: (id) =>
                set((state) => ({
                    goals: state.goals.filter(
                        (goal) => goal.id !== id
                    ),
                })),

            // Confirm Actual Savings
            addSavings: (id, amount) => {
                const goal = get().goals.find(
                    (item) => item.id === id
                )

                if (!goal) return 'Goal not found.'

                const { remainingAmount } =
                    calculateGoal(goal)

                if (
                    !Number.isSafeInteger(amount) ||
                    amount <= 0
                ) {
                    return 'Enter a valid savings amount.'
                }

                if (amount > remainingAmount) {
                    return 'Amount exceeds the remaining goal target.'
                }

                set((state) => ({
                    goals: state.goals.map((item) =>
                        item.id === id
                            ? {
                                ...item,
                                savedAmount:
                                    item.savedAmount + amount,
                            }
                            : item
                    ),
                }))

                return null
            },
        }),

        {
            name: 'finplan-goals-storage',

            version: 1,

            storage: createJSONStorage(
                () => localStorage
            ),

            partialize: (state) => ({
                goals: state.goals,
            }),
        }
    )
)
