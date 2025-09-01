import { create } from "zustand"
import { supabase } from "../lib/supabase"
import type { Group, GroupMember, User } from "../types/database"

interface GroupWithMembers extends Group {
  members: (GroupMember & { users: User })[]
  member_count: number
}

interface GroupState {
  groups: GroupWithMembers[]
  currentGroup: GroupWithMembers | null
  loading: boolean
  setGroups: (groups: GroupWithMembers[]) => void
  setCurrentGroup: (group: GroupWithMembers | null) => void
  setLoading: (loading: boolean) => void
  fetchGroups: (userId: string) => Promise<void>
  createGroup: (name: string, description: string, userId: string) => Promise<{ success: boolean; error?: string }>
  addMember: (groupId: string, email: string) => Promise<{ success: boolean; error?: string }>
  removeMember: (groupId: string, userId: string) => Promise<{ success: boolean; error?: string }>
}

export const useGroupStore = create<GroupState>((set, get) => ({
  groups: [],
  currentGroup: null,
  loading: false,
  setGroups: (groups) => set({ groups }),
  setCurrentGroup: (group) => set({ currentGroup: group }),
  setLoading: (loading) => set({ loading }),

  fetchGroups: async (userId: string) => {
    try {
      set({ loading: true })
      const { data, error } = await supabase
        .from("groups")
        .select(`
          *,
          members:group_members(
            *,
            users(*)
          )
        `)
        .eq("group_members.user_id", userId)

      if (error) throw error

      const groupsWithCount = data.map((group) => ({
        ...group,
        member_count: group.members.length,
      }))

      set({ groups: groupsWithCount })
    } catch (error) {
      console.error("Error fetching groups:", error)
    } finally {
      set({ loading: false })
    }
  },

  createGroup: async (name: string, description: string, userId: string) => {
    try {
      set({ loading: true })

      // Create the group
      const { data: group, error: groupError } = await supabase
        .from("groups")
        .insert({ name, description, created_by: userId })
        .select()
        .single()

      if (groupError) throw groupError

      // Add creator as member
      const { error: memberError } = await supabase
        .from("group_members")
        .insert({ group_id: group.id, user_id: userId })

      if (memberError) throw memberError

      // Refresh groups
      await get().fetchGroups(userId)

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    } finally {
      set({ loading: false })
    }
  },

  addMember: async (groupId: string, email: string) => {
    try {
      set({ loading: true })

      // Find user by email
      const { data: user, error: userError } = await supabase
        .from("users")
        .select("id")
        .eq("email", email.toLowerCase().trim())
        .single()

      if (userError) throw new Error("User not found")

      // Add user to group
      const { error: memberError } = await supabase
        .from("group_members")
        .insert({ group_id: groupId, user_id: user.id })

      if (memberError) {
        if (memberError.code === "23505") {
          throw new Error("User is already a member of this group")
        }
        throw memberError
      }

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    } finally {
      set({ loading: false })
    }
  },

  removeMember: async (groupId: string, userId: string) => {
    try {
      set({ loading: true })

      const { error } = await supabase.from("group_members").delete().eq("group_id", groupId).eq("user_id", userId)

      if (error) throw error

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    } finally {
      set({ loading: false })
    }
  },
}))
