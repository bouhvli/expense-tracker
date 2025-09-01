import { View, Text, TouchableOpacity } from "react-native"
import { Ionicons } from "@expo/vector-icons"

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap
  title: string
  description: string
  buttonText?: string
  onButtonPress?: () => void
}

export function EmptyState({ icon, title, description, buttonText, onButtonPress }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-8 py-12">
      <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-6">
        <Ionicons name={icon} size={32} color="#6b7280" />
      </View>
      <Text className="text-xl font-semibold text-gray-900 text-center mb-2">{title}</Text>
      <Text className="text-gray-600 text-center mb-6 leading-relaxed">{description}</Text>
      {buttonText && onButtonPress && (
        <TouchableOpacity className="bg-blue-600 px-6 py-3 rounded-lg" onPress={onButtonPress}>
          <Text className="text-white font-semibold">{buttonText}</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}
