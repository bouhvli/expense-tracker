"use client"

import { useEffect, useState } from "react"
import { supabase } from "../lib/supabase"
import { useAuthStore } from "../store/authStore"
import type { User } from "../types/database"

export function useAuth() {
  const { user, profile, setUser, setProfile, setLoading } = useAuthStore()
  const [initializing, setInitializing] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user.id)
      }
      setInitializing(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null)

      if (session?.user) {
        await fetchProfile(session.user.id)
      } else {
        setProfile(null)
      }

      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchProfile = async (userId: string) => {
    try {
      setLoading(true)
      const { data, error } = await supabase.from("users").select("*").eq("id", userId).single()

      if (error) throw error
      setProfile(data)
    } catch (error) {
      console.error("Error fetching profile:", error)
    } finally {
      setLoading(false)
    }
  }

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  const updateProfile = async (updates: Partial<User>) => {
    try {
      if (!user) throw new Error("No user logged in")

      setLoading(true)
      const { data, error } = await supabase.from("users").update(updates).eq("id", user.id).select().single()

      if (error) throw error
      setProfile(data)
      return { data, error: null }
    } catch (error: any) {
      return { data: null, error }
    } finally {
      setLoading(false)
    }
  }

  return {
    user,
    profile,
    loading: useAuthStore((state) => state.loading) || initializing,
    signOut,
    updateProfile,
  }
}
