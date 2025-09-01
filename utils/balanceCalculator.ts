import type { User } from "../types/database"

export interface ExpenseData {
  id: string
  amount: number
  paid_by: string
  participants: {
    user_id: string
    share_amount: number
  }[]
}

export interface UserBalance {
  userId: string
  user: User
  totalPaid: number
  totalOwes: number
  netBalance: number // positive means they are owed money, negative means they owe money
}

export interface Settlement {
  from: string
  to: string
  amount: number
  fromUser: User
  toUser: User
}

export class BalanceCalculator {
  static calculateBalances(expenses: ExpenseData[], users: User[]): UserBalance[] {
    const balances: { [userId: string]: UserBalance } = {}

    // Initialize balances for all users
    users.forEach((user) => {
      balances[user.id] = {
        userId: user.id,
        user,
        totalPaid: 0,
        totalOwes: 0,
        netBalance: 0,
      }
    })

    // Calculate totals from expenses
    expenses.forEach((expense) => {
      // Add to total paid for the person who paid
      if (balances[expense.paid_by]) {
        balances[expense.paid_by].totalPaid += expense.amount
      }

      // Add to total owed for each participant
      expense.participants.forEach((participant) => {
        if (balances[participant.user_id]) {
          balances[participant.user_id].totalOwes += participant.share_amount
        }
      })
    })

    // Calculate net balances
    Object.values(balances).forEach((balance) => {
      balance.netBalance = balance.totalPaid - balance.totalOwes
    })

    return Object.values(balances)
  }

  static calculateSettlements(balances: UserBalance[]): Settlement[] {
    // Create copies to avoid mutating original data
    const creditors = balances
      .filter((b) => b.netBalance > 0.01) // They are owed money
      .map((b) => ({ ...b }))
      .sort((a, b) => b.netBalance - a.netBalance) // Sort by amount owed (descending)

    const debtors = balances
      .filter((b) => b.netBalance < -0.01) // They owe money
      .map((b) => ({ ...b, netBalance: Math.abs(b.netBalance) }))
      .sort((a, b) => b.netBalance - a.netBalance) // Sort by amount owed (descending)

    const settlements: Settlement[] = []

    let creditorIndex = 0
    let debtorIndex = 0

    while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
      const creditor = creditors[creditorIndex]
      const debtor = debtors[debtorIndex]

      const settlementAmount = Math.min(creditor.netBalance, debtor.netBalance)

      if (settlementAmount > 0.01) {
        settlements.push({
          from: debtor.userId,
          to: creditor.userId,
          amount: settlementAmount,
          fromUser: debtor.user,
          toUser: creditor.user,
        })

        creditor.netBalance -= settlementAmount
        debtor.netBalance -= settlementAmount
      }

      // Move to next creditor or debtor if current one is settled
      if (creditor.netBalance <= 0.01) {
        creditorIndex++
      }
      if (debtor.netBalance <= 0.01) {
        debtorIndex++
      }
    }

    return settlements
  }

  static getGroupSummary(balances: UserBalance[]) {
    const totalExpenses = balances.reduce((sum, b) => sum + b.totalOwes, 0)
    const totalPaid = balances.reduce((sum, b) => sum + b.totalPaid, 0)
    const membersWithDebt = balances.filter((b) => b.netBalance < -0.01).length
    const membersOwed = balances.filter((b) => b.netBalance > 0.01).length

    return {
      totalExpenses,
      totalPaid,
      membersWithDebt,
      membersOwed,
      isBalanced: Math.abs(totalPaid - totalExpenses) < 0.01,
    }
  }
}
