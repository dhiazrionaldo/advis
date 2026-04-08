import { supabase } from "@/lib/supabase"
import { DepositRecord } from "@/types/deposit"

export class DepositRepository {
  async createDeposit(data: Omit<DepositRecord, "id" | "created_at">) {
    try {
      const { data: result, error } = await supabase
        .from("test")
        .insert([data])
        .select()

      if (error) {
        console.error("DepositRepository.createDeposit error:", error)
        throw error
      }

      return result?.[0] || null
    } catch (error) {
      console.error("DepositRepository.createDeposit exception:", error)
      throw error
    }
  }

  async getDeposits(userId: string, page: number = 1, limit: number = 20) {
    try {
      const from = (page - 1) * limit
      const to = from + limit - 1

      const [depositsResult, userResult] = await Promise.all([
        supabase
          .from("test")
          .select("*", { count: "exact" })
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .range(from, to),

        supabase.auth.admin.getUserById(userId), // ← gets full user from auth
      ])

      const { data, error, count } = depositsResult
      const { data: userData, error: userError } = userResult

      if (error) {
        console.error("DepositRepository.getDeposits error:", error)
        throw error
      }

      const fullName =
        userData?.user?.user_metadata?.full_name ??
        userData?.user?.email ??
        "Unknown"

      const enrichedData = (data || []).map((d) => ({
        ...d,
        uploaded_by: fullName,
      }))

      return { data: enrichedData, total: count || 0, page, limit }

    } catch (error) {
      console.error("DepositRepository.getDeposits exception:", error)
      throw error
    }
  }

  async getDepositById(id: string, userId: string) {
    try {
      const { data, error } = await supabase
        .from("test")
        .select("*")
        .eq("id", id)
        .eq("user_id", userId)
        .single()

      if (error) {
        console.error("DepositRepository.getDepositById error:", error)
        throw error
      }

      return data
    } catch (error) {
      console.error("DepositRepository.getDepositById exception:", error)
      throw error
    }
  }

  async updateDeposit(id: string, userId: string, data: Partial<DepositRecord>) {
    try {
      const { data: result, error } = await supabase
        .from("test")
        .update(data)
        .eq("id", id)
        .eq("user_id", userId)
        .select()

      if (error) {
        console.error("DepositRepository.updateDeposit error:", error)
        throw error
      }

      return result?.[0] || null
    } catch (error) {
      console.error("DepositRepository.updateDeposit exception:", error)
      throw error
    }
  }

  async deleteDeposit(id: string, userId: string) {
    try {
      const { error } = await supabase
        .from("test")
        .delete()
        .eq("id", id)
        .eq("user_id", userId)

      if (error) {
        console.error("DepositRepository.deleteDeposit error:", error)
        throw error
      }

      return true
    } catch (error) {
      console.error("DepositRepository.deleteDeposit exception:", error)
      throw error
    }
  }

  async getExpiringDeposits(userId: string, days: number = 30) {
    try {
      const futureDate = new Date()
      futureDate.setDate(futureDate.getDate() + days)

      const { data, error } = await supabase
        .from("test")
        .select("*")
        .eq("user_id", userId)
        .lte("maturity_date", futureDate.toISOString())
        .order("maturity_date", { ascending: true })

      if (error) {
        console.error("DepositRepository.getExpiringDeposits error:", error)
        throw error
      }

      return data || []
    } catch (error) {
      console.error("DepositRepository.getExpiringDeposits exception:", error)
      throw error
    }
  }
}
