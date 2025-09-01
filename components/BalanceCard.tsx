import { View, Text, TouchableOpacity } from "react-native"
import { Ionicons } from "@expo/vector-icons"

interface BalanceCardProps {
  totalExpenses: number
  membersWithDebt: number
  membersOwed: number
  onPress: () => void
}

export function BalanceCard({ totalExpenses, membersWithDebt, membersOwed, onPress }: BalanceCardProps) {
  return (
    <TouchableOpacity
      className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 mb-4 shadow-lg"
      onPress={onPress}
      style={{
        shadowColor: "#0ea5e9",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
      }}
    >
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-white text-lg font-semibold">Group Balance</Text>
        <View className="bg-white/20 rounded-full p-2">
          <Ionicons name="analytics-outline" size={20} color="white" />
        </View>
      </View>

      <View className="flex-row justify-between items-end">
        <View>
          <Text className="text-white/80 text-sm">Total Expenses</Text>
          <Text className="text-white text-3xl font-bold">${totalExpenses.toFixed(2)}</Text>
        </View>
        <View className="items-end">
          <Text className="text-white/80 text-sm">Settlement Status</Text>
          <Text className="text-white text-lg font-semibold">
            {membersWithDebt} owe • {membersOwed} owed
          </Text>
        </View>
      </View>

      <View className="flex-row items-center mt-4">
        <Text className="text-white/80 text-sm flex-1">Tap to view detailed balances</Text>
        <Ionicons name="chevron-forward" size={16} color="white" />
      </View>
    </TouchableOpacity>
  )
}
