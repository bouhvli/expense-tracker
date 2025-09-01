"use client"

import { useEffect, useState } from "react"
import { View, Text, TouchableOpacity, ScrollView, Alert, TextInput, Modal, RefreshControl } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useLocalSearchParams, router } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useAuthStore } from "../../store/authStore"
import { useGroupStore } from "../../store/groupStore"
import { useExpenseStore } from "../../store/expenseStore"
import { useBalanceStore } from "../../store/balanceStore"
import { BalanceCalculator } from "../../utils/balanceCalculator"
import { LoadingSpinner } from "../../components/LoadingSpinner"
import { EmptyState } from "../../components/EmptyState"
import { BalanceCard } from "../../components/BalanceCard"
import { supabase } from "../../lib/supabase"

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { user } = useAuthStore()
  const { addMember, removeMember } = useGroupStore()
  const { expenses, fetchExpenses, deleteExpense } = useExpenseStore()
  const { balances, calculateGroupBalances } = useBalanceStore()
  const [group, setGroup] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showAddMember, setShowAddMember] = useState(false)
  const [memberEmail, setMemberEmail] = useState("")
  const [addingMember, setAddingMember] = useState(false)

  useEffect(() => {
    if (id) {
      fetchGroupDetails()
      fetchExpenses(id)
      calculateGroupBalances(id)
    }
  }, [id])

  const fetchGroupDetails = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from("groups")
        .select(`
          *,
          members:group_members(
            *,
            users(*)
          )
        `)
        .eq("id", id)
        .single()

      if (error) throw error
      setGroup(data)
    } catch (error) {
      console.error("Error fetching group:", error)
      Alert.alert("Error", "Failed to load group details")
      router.back()
    } finally {
      setLoading(false)
    }
  }

  const onRefresh = async () => {
    setRefreshing(true)
    await Promise.all([fetchGroupDetails(), fetchExpenses(id!), calculateGroupBalances(id!)])
    setRefreshing(false)
  }

  const handleAddMember = async () => {
    if (!memberEmail.trim()) {
      Alert.alert("Error", "Please enter an email address")
      return
    }

    setAddingMember(true)
    const result = await addMember(id!, memberEmail.trim())

    if (result.success) {
      setMemberEmail("")
      setShowAddMember(false)
      await fetchGroupDetails()
      await calculateGroupBalances(id!)
      Alert.alert("Success", "Member added successfully!")
    } else {
      Alert.alert("Error", result.error || "Failed to add member")
    }
    setAddingMember(false)
  }

  const handleRemoveMember = (member: any) => {
    if (member.user_id === user?.id) {
      Alert.alert("Error", "You cannot remove yourself from the group")
      return
    }

    Alert.alert("Remove Member", `Are you sure you want to remove ${member.users.name} from this group?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          const result = await removeMember(id!, member.user_id)
          if (result.success) {
            await fetchGroupDetails()
            await calculateGroupBalances(id!)
            Alert.alert("Success", "Member removed successfully!")
          } else {
            Alert.alert("Error", result.error || "Failed to remove member")
          }
        },
      },
    ])
  }

  const handleDeleteExpense = (expense: any) => {
    Alert.alert("Delete Expense", `Are you sure you want to delete "${expense.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const result = await deleteExpense(expense.id)
          if (result.success) {
            await fetchExpenses(id!)
            await calculateGroupBalances(id!)
            Alert.alert("Success", "Expense deleted successfully!")
          } else {
            Alert.alert("Error", result.error || "Failed to delete expense")
          }
        },
      },
    ])
  }

  const handleAddExpense = () => {
    router.push(`/add-expense/${id}`)
  }

  const handleViewBalances = () => {
    router.push(`/balances/${id}`)
  }

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <LoadingSpinner />
      </SafeAreaView>
    )
  }

  const isCreator = group?.created_by === user?.id
  const summary = BalanceCalculator.getGroupSummary(balances)

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-6 py-4 bg-white border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center flex-1">
            <TouchableOpacity
              onPress={() => router.back()}
              className="mr-4 w-10 h-10 items-center justify-center rounded-full bg-gray-100"
            >
              <Ionicons name="arrow-back" size={20} color="#374151" />
            </TouchableOpacity>
            <View className="flex-1">
              <Text className="text-xl font-bold text-gray-900">{group?.name}</Text>
              {group?.description && <Text className="text-gray-600 text-sm mt-1">{group.description}</Text>}
            </View>
          </View>
          <TouchableOpacity
            className="bg-blue-600 w-10 h-10 rounded-full items-center justify-center shadow-sm"
            onPress={() => setShowAddMember(true)}
          >
            <Ionicons name="person-add" size={18} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        className="flex-1 px-6 py-6"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Balance Summary Card */}
        {expenses.length > 0 && (
          <BalanceCard
            totalExpenses={summary.totalExpenses}
            membersWithDebt={summary.membersWithDebt}
            membersOwed={summary.membersOwed}
            onPress={handleViewBalances}
          />
        )}

        {/* Members Section */}
        <View className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6">
          <View className="px-5 py-4 border-b border-gray-100">
            <Text className="text-lg font-semibold text-gray-900">Members ({group?.members?.length || 0})</Text>
          </View>

          {group?.members?.map((member: any, index: number) => {
            const memberBalance = balances.find((b) => b.userId === member.user_id)
            const isLast = index === group.members.length - 1

            return (
              <View key={member.id} className={`px-5 py-4 ${!isLast ? "border-b border-gray-50" : ""}`}>
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1">
                    <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center mr-4">
                      <Text className="text-blue-600 font-semibold text-lg">
                        {member.users.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-gray-900 font-medium text-base">{member.users.name}</Text>
                      <Text className="text-gray-500 text-sm">{member.users.email}</Text>
                    </View>
                  </View>

                  <View className="flex-row items-center">
                    {memberBalance && (
                      <View className="mr-3 items-end">
                        <Text
                          className={`text-sm font-semibold ${
                            memberBalance.netBalance > 0.01
                              ? "text-green-600"
                              : memberBalance.netBalance < -0.01
                                ? "text-red-600"
                                : "text-gray-600"
                          }`}
                        >
                          {memberBalance.netBalance > 0.01
                            ? `+$${memberBalance.netBalance.toFixed(2)}`
                            : memberBalance.netBalance < -0.01
                              ? `-$${Math.abs(memberBalance.netBalance).toFixed(2)}`
                              : "$0.00"}
                        </Text>
                        <Text className="text-xs text-gray-400">
                          {memberBalance.netBalance > 0.01
                            ? "owed"
                            : memberBalance.netBalance < -0.01
                              ? "owes"
                              : "settled"}
                        </Text>
                      </View>
                    )}
                    {member.user_id === group.created_by && (
                      <View className="bg-green-100 px-2 py-1 rounded-full mr-2">
                        <Text className="text-green-700 text-xs font-medium">Admin</Text>
                      </View>
                    )}
                    {isCreator && member.user_id !== user?.id && (
                      <TouchableOpacity
                        onPress={() => handleRemoveMember(member)}
                        className="w-8 h-8 items-center justify-center rounded-full bg-red-50"
                      >
                        <Ionicons name="remove-circle-outline" size={18} color="#ef4444" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </View>
            )
          })}
        </View>

        {/* Expenses Section */}
        <View className="bg-white rounded-xl shadow-sm border border-gray-100">
          <View className="px-5 py-4 border-b border-gray-100 flex-row items-center justify-between">
            <Text className="text-lg font-semibold text-gray-900">Recent Expenses</Text>
            <TouchableOpacity
              className="bg-blue-600 px-4 py-2 rounded-lg flex-row items-center"
              onPress={handleAddExpense}
            >
              <Ionicons name="add" size={16} color="white" />
              <Text className="text-white font-medium ml-1">Add</Text>
            </TouchableOpacity>
          </View>

          {expenses.length === 0 ? (
            <View className="px-5 py-8">
              <EmptyState
                icon="receipt-outline"
                title="No Expenses Yet"
                description="Start tracking shared expenses by adding your first expense to this group."
                buttonText="Add First Expense"
                onButtonPress={handleAddExpense}
              />
            </View>
          ) : (
            <View>
              {expenses.slice(0, 5).map((expense, index) => {
                const isLast = index === Math.min(expenses.length, 5) - 1
                return (
                  <View key={expense.id} className={`px-5 py-4 ${!isLast ? "border-b border-gray-50" : ""}`}>
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <Text className="text-gray-900 font-medium text-base">{expense.title}</Text>
                        <Text className="text-gray-600 text-sm mt-1">
                          Paid by {expense.paid_by_user.name} • {expense.participants.length} participants
                        </Text>
                        <Text className="text-gray-400 text-xs mt-1">
                          {new Date(expense.created_at).toLocaleDateString()}
                        </Text>
                      </View>
                      <View className="flex-row items-center">
                        <Text className="text-xl font-bold text-gray-900 mr-3">${expense.amount.toFixed(2)}</Text>
                        {(expense.paid_by === user?.id || isCreator) && (
                          <TouchableOpacity
                            onPress={() => handleDeleteExpense(expense)}
                            className="w-8 h-8 items-center justify-center rounded-full bg-red-50"
                          >
                            <Ionicons name="trash-outline" size={16} color="#ef4444" />
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  </View>
                )
              })}
              {expenses.length > 5 && (
                <View className="px-5 py-3 items-center border-t border-gray-50">
                  <Text className="text-gray-500 text-sm">And {expenses.length - 5} more expenses...</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Add Member Modal */}
      <Modal visible={showAddMember} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl px-6 py-6">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-xl font-semibold text-gray-900">Add Member</Text>
              <TouchableOpacity
                onPress={() => setShowAddMember(false)}
                className="w-8 h-8 items-center justify-center rounded-full bg-gray-100"
              >
                <Ionicons name="close" size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <View className="mb-6">
              <Text className="text-sm font-medium text-gray-700 mb-2">Email Address</Text>
              <TextInput
                className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white text-base"
                placeholder="Enter member's email"
                value={memberEmail}
                onChangeText={setMemberEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <TouchableOpacity
              className={`w-full py-4 rounded-xl ${addingMember ? "bg-blue-300" : "bg-blue-600"}`}
              onPress={handleAddMember}
              disabled={addingMember}
            >
              <Text className="text-white text-center font-semibold text-lg">
                {addingMember ? "Adding..." : "Add Member"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}
