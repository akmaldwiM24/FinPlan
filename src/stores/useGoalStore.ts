
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type {
    Goal,
    GoalInput,
    GoalState,
} from '../types/goal'

import { useFinanceStore } from './useFinanceStore'

import {
    calculateGoal,
    calculateTotalAllocation,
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

    if (
        goal.targetDate &&
        !/^\d{4}-(0[1-9]|1[0-2])$/.test(goal.targetDate)
    ) {
        return 'Invalid target date.'
    }

    return null
}

function getPlannedSavings() {
    const {
        monthlyIncome,
        savingsPercentage,
    } = useFinanceStore.getState()

    return Math.round(
        monthlyIncome * savingsPercentage / 100
    )
}

function validateAllocation(
    currentGoals: Goal[],
    nextGoals: Goal[]
) {
    const currentTotal =
        calculateTotalAllocation(currentGoals)

    const nextTotal =
        calculateTotalAllocation(nextGoals)

    if (
        nextTotal > getPlannedSavings() &&
        nextTotal > currentTotal
    ) {
        return 'Monthly allocation exceeds your planned savings.'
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
