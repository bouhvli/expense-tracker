import { Redirect } from "expo-router"
import { useAuthStore } from "../store/authStore"
import { LoadingSpinner } from "../components/LoadingSpinner"

export default function Page() {
  const { user, loading } = useAuthStore()

  if (loading) {
    return <LoadingSpinner />
  }

  if (user) {
    return <Redirect href="/(tabs)" />
  }

  return <Redirect href="/(auth)/login" />
}
