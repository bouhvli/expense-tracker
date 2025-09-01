import { create } from "zustand"
import { supabase } from "../lib/supabase"
import type { Expense, ExpenseParticipant, User } from "../types/database"

interface ExpenseWithDetails extends Expense {
  paid_by_user: User
  participants: (ExpenseParticipant & { users: User })[]
}

interface ExpenseState {
  expenses: ExpenseWithDetails[]
  loading: boolean
  setExpenses: (expenses: ExpenseWithDetails[]) => void
  setLoading: (loading: boolean) => void
  fetchExpenses: (groupId: string) => Promise<void>
  addExpense: (
    groupId: string,
    title: string,
    amount: number,
    paidBy: string,
    participants: { userId: string; shareAmount: number }[],
  ) => Promise<{ success: boolean; error?: string }>
  deleteExpense: (expenseId: string) => Promise<{ success: boolean; error?: string }>
}

export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: [],
  loading: false,
  setExpenses: (expenses) => set({ expenses }),
  setLoading: (loading) => set({ loading }),

  fetchExpenses: async (groupId: string) => {
    try {
      set({ loading: true })
      const { data, error } = await supabase
        .from("expenses")
        .select(`
          *,
          paid_by_user:users!expenses_paid_by_fkey(*),
          participants:expense_participants(
            *,
            users(*)
          )
        `)
        .eq("group_id", groupId)
        .order("created_at", { ascending: false })

      if (error) throw error
      set({ expenses: data || [] })
    } catch (error) {
      console.error("Error fetching expenses:", error)
    } finally {
      set({ loading: false })
    }
  },

  addExpense: async (
    groupId: string,
    title: string,
    amount: number,
    paidBy: string,
    participants: { userId: string; shareAmount: number }[],
  ) => {
    try {
      set({ loading: true })

      // Create the expense
      const { data: expense, error: expenseError } = await supabase
        .from("expenses")
        .insert({
          group_id: groupId,
          title,
          amount,
          paid_by: paidBy,
        })
        .select()
        .single()

      if (expenseError) throw expenseError

      // Add participants
      const participantInserts = participants.map((p) => ({
        expense_id: expense.id,
        user_id: p.userId,
        share_amount: p.shareAmount,
      }))

      const { error: participantError } = await supabase.from("expense_participants").insert(participantInserts)

      if (participantError) throw participantError

      // Refresh expenses
      await get().fetchExpenses(groupId)

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    } finally {
      set({ loading: false })
    }
  },

  deleteExpense: async (expenseId: string) => {
    try {
      set({ loading: true })

      const { error } = await supabase.from("expenses").delete().eq("id", expenseId)

      if (error) throw error

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    } finally {
      set({ loading: false })
    }
  },
}))
