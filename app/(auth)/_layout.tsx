import { Stack } from "expo-router"
import { useAuthStore } from "../../store/authStore"
import { Redirect } from "expo-router"

export default function AuthLayout() {
  const { user, loading } = useAuthStore()

  if (loading) {
    return null // Or a loading spinner
  }

  if (user) {
    return <Redirect href="/(tabs)" />
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  )
}
