import { View, Text, TouchableOpacity, Alert } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useAuthStore } from "../../store/authStore"
import { supabase } from "../../lib/supabase"
import { Ionicons } from "@expo/vector-icons"

export default function ProfileScreen() {
  const { profile, signOut } = useAuthStore()

  const handleSignOut = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await supabase.auth.signOut()
          signOut()
        },
      },
    ])
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-6 py-6 bg-white">
        <Text className="text-2xl font-bold text-gray-900">Profile</Text>
      </View>

      <View className="px-6 py-6">
        {/* Profile Card */}
        <View className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <View className="items-center">
            <View className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full items-center justify-center mb-4 shadow-lg">
              <Text className="text-white text-2xl font-bold">{profile?.name?.charAt(0).toUpperCase() || "U"}</Text>
            </View>
            <Text className="text-xl font-semibold text-gray-900">{profile?.name || "User"}</Text>
            <Text className="text-gray-600 mt-1">{profile?.email}</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View className="bg-white rounded-xl shadow-sm border border-gray-100">
          <TouchableOpacity className="flex-row items-center px-6 py-4 border-b border-gray-50">
            <View className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center mr-4">
              <Ionicons name="settings-outline" size={20} color="#6b7280" />
            </View>
            <Text className="text-gray-900 flex-1 font-medium">Settings</Text>
            <Ionicons name="chevron-forward" size={20} color="#6b7280" />
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center px-6 py-4 border-b border-gray-50">
            <View className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center mr-4">
              <Ionicons name="help-circle-outline" size={20} color="#6b7280" />
            </View>
            <Text className="text-gray-900 flex-1 font-medium">Help & Support</Text>
            <Ionicons name="chevron-forward" size={20} color="#6b7280" />
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center px-6 py-4" onPress={handleSignOut}>
            <View className="w-10 h-10 bg-red-50 rounded-full items-center justify-center mr-4">
              <Ionicons name="log-out-outline" size={20} color="#ef4444" />
            </View>
            <Text className="text-red-500 flex-1 font-medium">Sign Out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  )
}
