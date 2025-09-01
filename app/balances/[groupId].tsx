"use client"

import { useEffect } from "react"
import { View, Text, TouchableOpacity, ScrollView, RefreshControl } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useLocalSearchParams, router } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useBalanceStore } from "../../store/balanceStore"
import { BalanceCalculator } from "../../utils/balanceCalculator"

export default function BalancesScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>()
  const { balances, settlements, loading, calculateGroupBalances } = useBalanceStore()

  useEffect(() => {
    if (groupId) {
      calculateGroupBalances(groupId)
    }
  }, [groupId])

  const onRefresh = async () => {
    if (groupId) {
      await calculateGroupBalances(groupId)
    }
  }

  const summary = BalanceCalculator.getGroupSummary(balances)

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-6 py-4 bg-white border-b border-gray-200">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-gray-900">Group Balances</Text>
        </View>
      </View>

      <ScrollView
        className="flex-1 px-6 py-4"
        refreshControl={<RefreshControl refreshing={loading} onRefresh={onRefresh} />}
      >
        {/* Summary Card */}
        <View className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
          <Text className="text-lg font-semibold text-gray-900 mb-3">Summary</Text>
          <View className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-gray-600">Total Expenses</Text>
              <Text className="font-medium">${summary.totalExpenses.toFixed(2)}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-gray-600">Members with Debt</Text>
              <Text className="font-medium">{summary.membersWithDebt}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-gray-600">Members Owed</Text>
              <Text className="font-medium">{summary.membersOwed}</Text>
            </View>
          </View>
        </View>

        {/* Individual Balances */}
        <View className="bg-white rounded-lg shadow-sm border border-gray-200 mb-4">
          <View className="px-4 py-3 border-b border-gray-200">
            <Text className="text-lg font-semibold text-gray-900">Individual Balances</Text>
          </View>

          {balances.map((balance) => (
            <View key={balance.userId} className="px-4 py-3 border-b border-gray-100 last:border-b-0">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center mr-3">
                    <Text className="text-blue-600 font-semibold">{balance.user.name.charAt(0).toUpperCase()}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-gray-900 font-medium">{balance.user.name}</Text>
                    <Text className="text-gray-600 text-sm">
                      Paid ${balance.totalPaid.toFixed(2)} • Owes ${balance.totalOwes.toFixed(2)}
                    </Text>
                  </View>
                </View>

                <View className="items-end">
                  <Text
                    className={`text-lg font-semibold ${
                      balance.netBalance > 0.01
                        ? "text-green-600"
                        : balance.netBalance < -0.01
                          ? "text-red-600"
                          : "text-gray-600"
                    }`}
                  >
                    {balance.netBalance > 0.01
                      ? `+$${balance.netBalance.toFixed(2)}`
                      : balance.netBalance < -0.01
                        ? `-$${Math.abs(balance.netBalance).toFixed(2)}`
                        : "$0.00"}
                  </Text>
                  <Text className="text-xs text-gray-500">
                    {balance.netBalance > 0.01 ? "is owed" : balance.netBalance < -0.01 ? "owes" : "settled"}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Suggested Settlements */}
        {settlements.length > 0 && (
          <View className="bg-white rounded-lg shadow-sm border border-gray-200">
            <View className="px-4 py-3 border-b border-gray-200">
              <Text className="text-lg font-semibold text-gray-900">Suggested Settlements</Text>
              <Text className="text-sm text-gray-600">Minimize transactions to settle all debts</Text>
            </View>

            {settlements.map((settlement, index) => (
              <View key={index} className="px-4 py-3 border-b border-gray-100 last:border-b-0">
                <View className="flex-row items-center">
                  <View className="w-8 h-8 bg-red-100 rounded-full items-center justify-center mr-3">
                    <Text className="text-red-600 font-semibold text-sm">
                      {settlement.fromUser.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>

                  <Ionicons name="arrow-forward" size={16} color="#6b7280" className="mx-2" />

                  <View className="w-8 h-8 bg-green-100 rounded-full items-center justify-center mr-3">
                    <Text className="text-green-600 font-semibold text-sm">
                      {settlement.toUser.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>

                  <View className="flex-1">
                    <Text className="text-gray-900 font-medium">
                      {settlement.fromUser.name} pays {settlement.toUser.name}
                    </Text>
                    <Text className="text-2xl font-bold text-blue-600">${settlement.amount.toFixed(2)}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {settlements.length === 0 && balances.length > 0 && (
          <View className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <View className="items-center">
              <Ionicons name="checkmark-circle" size={48} color="#10b981" />
              <Text className="text-lg font-semibold text-gray-900 mt-2">All Settled!</Text>
              <Text className="text-gray-600 text-center mt-1">Everyone's expenses are balanced.</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
