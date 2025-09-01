"use client"

import { useState } from "react"
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { router } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useAuthStore } from "../store/authStore"
import { useGroupStore } from "../store/groupStore"

export default function CreateGroupScreen() {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const { user } = useAuthStore()
  const { createGroup, loading } = useGroupStore()

  const handleCreateGroup = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter a group name")
      return
    }

    if (!user) {
      Alert.alert("Error", "You must be logged in to create a group")
      return
    }

    const result = await createGroup(name.trim(), description.trim(), user.id)

    if (result.success) {
      Alert.alert("Success", "Group created successfully!", [{ text: "OK", onPress: () => router.back() }])
    } else {
      Alert.alert("Error", result.error || "Failed to create group")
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
            <Text className="text-xl font-semibold text-gray-900">Create Group</Text>
          </View>
        </View>

        {/* Form */}
        <View className="flex-1 px-6 py-6">
          <View className="space-y-6">
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">Group Name *</Text>
              <TextInput
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                placeholder="Enter group name"
                value={name}
                onChangeText={setName}
                maxLength={50}
              />
            </View>

            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">Description (Optional)</Text>
              <TextInput
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white"
                placeholder="What's this group for?"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                maxLength={200}
                textAlignVertical="top"
              />
            </View>
          </View>

          <View className="mt-8">
            <TouchableOpacity
              className={`w-full py-3 rounded-lg ${loading ? "bg-blue-300" : "bg-blue-600"}`}
              onPress={handleCreateGroup}
              disabled={loading}
            >
              <Text className="text-white text-center font-semibold text-lg">
                {loading ? "Creating..." : "Create Group"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
