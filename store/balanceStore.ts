import { create } from "zustand"
import { supabase } from "../lib/supabase"
import { BalanceCalculator, type UserBalance, type Settlement } from "../utils/balanceCalculator"

interface BalanceState {
  balances: UserBalance[]
  settlements: Settlement[]
  loading: boolean
  setBalances: (balances: UserBalance[]) => void
  setSettlements: (settlements: Settlement[]) => void
  setLoading: (loading: boolean) => void
  calculateGroupBalances: (groupId: string) => Promise<void>
}

export const useBalanceStore = create<BalanceState>((set, get) => ({
  balances: [],
  settlements: [],
  loading: false,
  setBalances: (balances) => set({ balances }),
  setSettlements: (settlements) => set({ settlements }),
  setLoading: (loading) => set({ loading }),

  calculateGroupBalances: async (groupId: string) => {
    try {
      set({ loading: true })

      // Fetch group members
      const { data: members, error: membersError } = await supabase
        .from("group_members")
        .select(`
          *,
          users(*)
        `)
        .eq("group_id", groupId)

      if (membersError) throw membersError

      // Fetch group expenses with participants
      const { data: expenses, error: expensesError } = await supabase
        .from("expenses")
        .select(`
          *,
          participants:expense_participants(
            user_id,
            share_amount
          )
        `)
        .eq("group_id", groupId)

      if (expensesError) throw expensesError

      const users = members.map((m) => m.users)
      const expenseData = expenses.map((e) => ({
        id: e.id,
        amount: e.amount,
        paid_by: e.paid_by,
        participants: e.participants,
      }))

      // Calculate balances and settlements
      const balances = BalanceCalculator.calculateBalances(expenseData, users)
      const settlements = BalanceCalculator.calculateSettlements(balances)

      set({ balances, settlements })
    } catch (error) {
      console.error("Error calculating balances:", error)
    } finally {
      set({ loading: false })
    }
  },
}))
