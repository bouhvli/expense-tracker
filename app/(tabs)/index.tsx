"use client"

import { useEffect, useState } from "react"
import { View, Text, TouchableOpacity, ScrollView, RefreshControl } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useAuthStore } from "../../store/authStore"
import { useGroupStore } from "../../store/groupStore"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { LoadingSpinner } from "../../components/LoadingSpinner"
import { EmptyState } from "../../components/EmptyState"

export default function GroupsScreen() {
  const { profile, user } = useAuthStore()
  const { groups, loading, fetchGroups } = useGroupStore()
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (user) {
      fetchGroups(user.id)
    }
  }, [user])

  const onRefresh = async () => {
    if (user) {
      setRefreshing(true)
      await fetchGroups(user.id)
      setRefreshing(false)
    }
  }

  const handleCreateGroup = () => {
    router.push("/create-group")
  }

  const handleGroupPress = (group: any) => {
    router.push(`/group/${group.id}`)
  }

  if (loading && groups.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <LoadingSpinner />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-6 py-6 bg-white">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-2xl font-bold text-gray-900">Welcome back!</Text>
            <Text className="text-gray-600 mt-1">Hi {profile?.name || "User"}, manage your shared expenses</Text>
          </View>
          <TouchableOpacity
            className="bg-blue-600 w-12 h-12 rounded-full items-center justify-center shadow-lg"
            onPress={handleCreateGroup}
            style={{
              shadowColor: "#0ea5e9",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
              elevation: 4,
            }}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        className="flex-1 px-6 py-4"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {groups.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title="No Groups Yet"
            description="Create your first group to start tracking shared expenses with friends and family. Split bills, track who owes what, and settle up easily."
            buttonText="Create Your First Group"
            onButtonPress={handleCreateGroup}
          />
        ) : (
          <View className="space-y-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-lg font-semibold text-gray-900">Your Groups</Text>
              <Text className="text-gray-500 text-sm">
                {groups.length} group{groups.length !== 1 ? "s" : ""}
              </Text>
            </View>

            {groups.map((group) => (
              <TouchableOpacity
                key={group.id}
                className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"
                onPress={() => handleGroupPress(group)}
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.1,
                  shadowRadius: 3,
                  elevation: 2,
                }}
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    <View className="flex-row items-center mb-2">
                      <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center mr-4">
                        <Ionicons name="people" size={20} color="#0ea5e9" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-lg font-semibold text-gray-900">{group.name}</Text>
                        {group.description && (
                          <Text className="text-gray-600 text-sm mt-1" numberOfLines={1}>
                            {group.description}
                          </Text>
                        )}
                      </View>
                    </View>

                    <View className="flex-row items-center justify-between mt-3">
                      <View className="flex-row items-center">
                        <Ionicons name="person-outline" size={16} color="#6b7280" />
                        <Text className="text-gray-500 text-sm ml-1">
                          {group.member_count} member{group.member_count !== 1 ? "s" : ""}
                        </Text>
                      </View>
                      <View className="flex-row items-center">
                        <Text className="text-blue-600 font-medium text-sm mr-1">View Details</Text>
                        <Ionicons name="chevron-forward" size={16} color="#0ea5e9" />
                      </View>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
