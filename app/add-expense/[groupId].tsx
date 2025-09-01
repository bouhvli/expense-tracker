"use client"

import { useEffect, useState } from "react"
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useLocalSearchParams, router } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useAuthStore } from "../../store/authStore"
import { useExpenseStore } from "../../store/expenseStore"
import { supabase } from "../../lib/supabase"

interface GroupMember {
  id: string
  user_id: string
  users: {
    id: string
    name: string
    email: string
  }
}

export default function AddExpenseScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>()
  const { user } = useAuthStore()
  const { addExpense, loading } = useExpenseStore()

  const [title, setTitle] = useState("")
  const [amount, setAmount] = useState("")
  const [paidBy, setPaidBy] = useState(user?.id || "")
  const [members, setMembers] = useState<GroupMember[]>([])
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(new Set())
  const [splitEqually, setSplitEqually] = useState(true)

  useEffect(() => {
    if (groupId) {
      fetchGroupMembers()
    }
  }, [groupId])

  useEffect(() => {
    if (user && members.length > 0) {
      // Auto-select all members by default
      const allMemberIds = new Set(members.map((m) => m.user_id))
      setSelectedMembers(allMemberIds)
    }
  }, [members, user])

  const fetchGroupMembers = async () => {
    try {
      const { data, error } = await supabase
        .from("group_members")
        .select(`
          *,
          users(*)
        `)
        .eq("group_id", groupId)

      if (error) throw error
      setMembers(data || [])
    } catch (error) {
      console.error("Error fetching group members:", error)
      Alert.alert("Error", "Failed to load group members")
    }
  }

  const toggleMemberSelection = (userId: string) => {
    const newSelected = new Set(selectedMembers)
    if (newSelected.has(userId)) {
      newSelected.delete(userId)
    } else {
      newSelected.add(userId)
    }
    setSelectedMembers(newSelected)
  }

  const handleAddExpense = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter an expense title")
      return
    }

    const expenseAmount = Number.parseFloat(amount)
    if (!expenseAmount || expenseAmount <= 0) {
      Alert.alert("Error", "Please enter a valid amount")
      return
    }

    if (selectedMembers.size === 0) {
      Alert.alert("Error", "Please select at least one participant")
      return
    }

    if (!paidBy) {
      Alert.alert("Error", "Please select who paid for this expense")
      return
    }

    // Calculate share amounts
    const shareAmount = expenseAmount / selectedMembers.size
    const participants = Array.from(selectedMembers).map((userId) => ({
      userId,
      shareAmount,
    }))

    const result = await addExpense(groupId!, title.trim(), expenseAmount, paidBy, participants)

    if (result.success) {
      Alert.alert("Success", "Expense added successfully!", [{ text: "OK", onPress: () => router.back() }])
    } else {
      Alert.alert("Error", result.error || "Failed to add expense")
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1">
        {/* Header */}
        <View className="px-6 py-4 border-b border-gray-200">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color="#374151" />
            </TouchableOpacity>
            <Text className="text-xl font-semibold text-gray-900">Add Expense</Text>
          </View>
        </View>

        <ScrollView className="flex-1 px-6 py-6">
          <View className="space-y-6">
            {/* Title */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">What was this expense for? *</Text>
              <TextInput
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                placeholder="e.g., Dinner at restaurant"
                value={title}
                onChangeText={setTitle}
                maxLength={100}
              />
            </View>

            {/* Amount */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">Amount *</Text>
              <TextInput
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                placeholder="0.00"
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
              />
            </View>

            {/* Who Paid */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">Who paid? *</Text>
              <View className="space-y-2">
                {members.map((member) => (
                  <TouchableOpacity
                    key={member.id}
                    className={`flex-row items-center p-3 border rounded-lg ${
                      paidBy === member.user_id ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-white"
                    }`}
                    onPress={() => setPaidBy(member.user_id)}
                  >
                    <View
                      className={`w-5 h-5 rounded-full border-2 mr-3 ${
                        paidBy === member.user_id ? "border-blue-500 bg-blue-500" : "border-gray-300"
                      }`}
                    >
                      {paidBy === member.user_id && <View className="w-full h-full rounded-full bg-white m-0.5" />}
                    </View>
                    <Text className="text-gray-900 font-medium">{member.users.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Participants */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">Who should split this expense? *</Text>
              <View className="space-y-2">
                {members.map((member) => (
                  <TouchableOpacity
                    key={member.id}
                    className={`flex-row items-center p-3 border rounded-lg ${
                      selectedMembers.has(member.user_id) ? "border-green-500 bg-green-50" : "border-gray-300 bg-white"
                    }`}
                    onPress={() => toggleMemberSelection(member.user_id)}
                  >
                    <View
                      className={`w-5 h-5 rounded border mr-3 items-center justify-center ${
                        selectedMembers.has(member.user_id) ? "border-green-500 bg-green-500" : "border-gray-300"
                      }`}
                    >
                      {selectedMembers.has(member.user_id) && <Ionicons name="checkmark" size={12} color="white" />}
                    </View>
                    <Text className="text-gray-900 font-medium flex-1">{member.users.name}</Text>
                    {selectedMembers.has(member.user_id) && amount && (
                      <Text className="text-green-600 font-medium">
                        ${(Number.parseFloat(amount) / selectedMembers.size || 0).toFixed(2)}
                      </Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Summary */}
            {selectedMembers.size > 0 && amount && (
              <View className="bg-gray-50 p-4 rounded-lg">
                <Text className="text-sm font-medium text-gray-700 mb-2">Summary</Text>
                <Text className="text-gray-600">
                  ${Number.parseFloat(amount).toFixed(2)} split equally among {selectedMembers.size} people
                </Text>
                <Text className="text-gray-600">
                  Each person owes: ${(Number.parseFloat(amount) / selectedMembers.size).toFixed(2)}
                </Text>
              </View>
            )}
          </View>

          <View className="mt-8">
            <TouchableOpacity
              className={`w-full py-3 rounded-lg ${loading ? "bg-blue-300" : "bg-blue-600"}`}
              onPress={handleAddExpense}
              disabled={loading}
            >
              <Text className="text-white text-center font-semibold text-lg">
                {loading ? "Adding..." : "Add Expense"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
