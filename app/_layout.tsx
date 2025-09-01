"use client"

import { useEffect } from "react"
import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { PaperProvider } from "react-native-paper"
import { supabase } from "../lib/supabase"
import { useAuthStore } from "../store/authStore"
import "../global.css"

export default function RootLayout() {
  const { setUser, setProfile, setLoading } = useAuthStore()

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user.id)
      } else {
        setLoading(false)
      }
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user.id)
      } else {
        setProfile(null)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase.from("users").select("*").eq("id", userId).single()

      if (error) throw error
      setProfile(data)
    } catch (error) {
      console.error("Error fetching profile:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <PaperProvider>
      <StatusBar style="auto" backgroundColor="#f9fafb" />
      <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="create-group" options={{ presentation: "modal" }} />
        <Stack.Screen name="group/[id]" />
        <Stack.Screen name="add-expense/[groupId]" options={{ presentation: "modal" }} />
        <Stack.Screen name="balances/[groupId]" />
      </Stack>
    </PaperProvider>
  )
}
