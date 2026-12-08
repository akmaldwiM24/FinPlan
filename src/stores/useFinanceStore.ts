
import { create } from 'zustand'

import {
    persist,
    createJSONStorage,
} from 'zustand/middleware'

import type { FinanceState } from '../types/finance'

export const useFinanceStore = create<FinanceState>()(
    persist(
        (set) => ({
            payday: 1,
            reserve: 0,
            setPayday: (day) => set({ payday: Math.max(1, Math.min(31, Math.trunc(day))) }),
            setReserve: (amount) => set({ reserve: Math.max(0, Math.trunc(amount)) }),
            monthlyIncome: 0,
            incomeSources: [],
            emergencyMonths: 3,
            setEmergencyMonths: (months) => {
                if (Number.isInteger(months) && months >= 1 && months <= 12) {
                    set({ emergencyMonths: months })
                }
            },
            savingsPercentage: 0,
            savingsMode: 'percentage',
            weeksPerMonth: 4,

            expenses: [],

            // Save Salary Plan
            setSalaryPlan: (income, percentage, mode, incomeSources) => {
                if (
                    !Number.isSafeInteger(income) ||
                    income < 0 ||
                    !Number.isFinite(percentage) ||
                    percentage < 0 ||
                    percentage > 100 ||
                    incomeSources?.some(source => !Number.isSafeInteger(source.amount) || source.amount < 0) ||
                    (incomeSources?.reduce((total, source) => total + source.amount, 0) ?? 0) > income
                ) {
                    return
                }

                set({
                    monthlyIncome: income,
                    savingsPercentage: percentage,
                    savingsMode: mode,
                    ...(incomeSources && { incomeSources }),
                })
            },

            // Set Monthly Income
            setMonthlyIncome: (income) =>
                set({
                    monthlyIncome: Math.max(0, income),
                }),

            // Set Savings Percentage
            setSavingsPercentage: (percentage) =>
                set({
                    savingsPercentage: Math.min(
                        100,
                        Math.max(0, percentage)
                    ),
                }),

            // Set Weeks Per Month
            setWeeksPerMonth: (weeks) =>
                set({
                    weeksPerMonth: Math.min(
                        5,
                        Math.max(1, weeks)
                    ),
                }),

            // Create Expense
            addExpense: () =>
                set((state) => ({
                    expenses: [
                        ...state.expenses,
                        {
                            id: crypto.randomUUID(),
                            name: 'New Expense',
                            amount: 0,
                            frequency: 'monthly',
                            daysPerWeek: 5,
                            daysPerMonth: 22,
                        },
                    ],
                })),


            // Add Expenses From Templates
            addExpenseTemplates: (templates) =>
                set((state) => {
                    const existingNames = new Set(
                        state.expenses.map((expense) =>
                            expense.name.trim().toLowerCase()
                        )
                    )

                    const newExpenses = templates
                        .filter((template) => {
                            const name = template.name
                                .trim()
                                .toLowerCase()

                            if (existingNames.has(name)) {
                                return false
                            }

                            existingNames.add(name)

                            return true
                        })
                        .map((template) => ({
                            ...template,
                            weekdays: template.frequency === 'daily'
                                ? (template.daysPerWeek === 7 ? [0,1,2,3,4,5,6] : [1,2,3,4,5])
                                : undefined,
                            id: crypto.randomUUID(),
                            amount: 0,
                        }))

                    return {
                        expenses: [
                            ...state.expenses,
                            ...newExpenses,
                        ],
                    }
                }),


            // Update Expense
            updateExpense: (id, updates) =>
                set((state) => ({
                    expenses: state.expenses.map((expense) =>
                        expense.id === id
                            ? { ...expense, ...updates }
                            : expense
                    ),
                })),

            // Delete Expense
            removeExpense: (id) =>
                set((state) => ({
                    expenses: state.expenses.filter(
                        (expense) => expense.id !== id
                    ),
                })),
        }),

        {
            name: 'finplan-finance-storage',
            version: 1,

            storage: createJSONStorage(
                () => localStorage
            ),

            partialize: (state) => ({
                payday: state.payday,
                reserve: state.reserve,
                monthlyIncome: state.monthlyIncome,
                incomeSources: state.incomeSources,
                emergencyMonths: state.emergencyMonths,
                savingsPercentage: state.savingsPercentage,
                savingsMode: state.savingsMode,
                weeksPerMonth: state.weeksPerMonth,
                expenses: state.expenses,
            }),
        }
    )
)
