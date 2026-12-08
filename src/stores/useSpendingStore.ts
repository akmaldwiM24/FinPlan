import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

interface SpendingCycle {
  key: number
  balance: number | null
  // Entries track whether this panel deducted money for the payment.
  paidBills: Record<string, number>
}

type BillAction = 'mark-paid' | 'deduct' | 'undo'

interface SpendingState {
  cycle: SpendingCycle | null
  saveBalance: (key: number, balance: number) => void
  updateBill: (key: number, id: string, amount: number, action: BillAction) => void
}

function currentCycle(cycle: SpendingCycle | null, key: number): SpendingCycle {
  return cycle?.key === key ? cycle : { key, balance: null, paidBills: {} }
}

export const useSpendingStore = create<SpendingState>()(
  persist(
    (set) => ({
      cycle: null,

      saveBalance: (key, balance) => set((state) => {
        if (!Number.isSafeInteger(balance) || balance < 0) return state
        const { paidBills } = currentCycle(state.cycle, key)

        // A newly entered balance supersedes deductions from earlier actions.
        return {
          cycle: {
            key,
            balance,
            paidBills: Object.fromEntries(Object.keys(paidBills).map(id => [id, 0])),
          },
        }
      }),

      updateBill: (key, id, amount, action) => set((state) => {
        const cycle = currentCycle(state.cycle, key)
        const paidBills = { ...cycle.paidBills }
        let { balance } = cycle
        const isPaid = Object.hasOwn(paidBills, id)

        if (action === 'undo') {
          if (!isPaid) return state
          if (balance !== null) balance += paidBills[id]
          delete paidBills[id]
        } else {
          if (isPaid) return state
          if (action === 'deduct') {
            if (!Number.isSafeInteger(amount) || amount <= 0 || balance === null || amount > balance) {
              return state
            }
            balance -= amount
          }
          paidBills[id] = action === 'deduct' ? amount : 0
        }

        return { cycle: { key, balance, paidBills } }
      }),
    }),
    {
      name: 'finplan-spending-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: ({ cycle }) => ({ cycle }),
    }
  )
)
