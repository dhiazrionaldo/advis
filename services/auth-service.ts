import { supabase } from "@/lib/supabase"
import { UserLoginType, UserSignupType } from "@/models/deposit-model"

export class AuthService {
  async signup(data: UserSignupType) {
    try {
      const { data: authData, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      })

      if (error) {
        console.error("AuthService.signup error:", error)
        throw new Error(error.message)
      }

      return {
        id: authData.user?.id,
        email: authData.user?.email,
        created_at: authData.user?.created_at,
      }
    } catch (error) {
      console.error("AuthService.signup exception:", error)
      throw error
    }
  }

  async login(data: UserLoginType) {
    try {
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (error) {
        console.error("AuthService.login error:", error)
        throw new Error(error.message)
      }

      return {
        user: {
          id: authData.user.id,
          email: authData.user.email,
          created_at: authData.user.created_at,
        },
        token: authData.session?.access_token,
      }
    } catch (error) {
      console.error("AuthService.login exception:", error)
      throw error
    }
  }

  async logout() {
    try {
      const { error } = await supabase.auth.signOut()

      if (error) {
        console.error("AuthService.logout error:", error)
        throw new Error(error.message)
      }

      return true
    } catch (error) {
      console.error("AuthService.logout exception:", error)
      throw error
    }
  }

  async getCurrentSession() {
    try {
      const { data, error } = await supabase.auth.getSession()

      if (error) {
        console.error("AuthService.getCurrentSession error:", error)
        throw new Error(error.message)
      }

      if (!data.session) {
        return null
      }

      return {
        user: {
          id: data.session.user.id,
          email: data.session.user.email,
          created_at: data.session.user.created_at,
        },
        token: data.session.access_token,
      }
    } catch (error) {
      console.error("AuthService.getCurrentSession exception:", error)
      return null
    }
  }

  async getUser() {
    try {
      const { data, error } = await supabase.auth.getUser()

      if (error) {
        console.error("AuthService.getUser error:", error)
        return null
      }

      return data.user
        ? {
            id: data.user.id,
            email: data.user.email,
            created_at: data.user.created_at,
          }
        : null
    } catch (error) {
      console.error("AuthService.getUser exception:", error)
      return null
    }
  }

  async getUserFromToken(token: string) {
    try {
      // Decode JWT token manually without calling Supabase API
      // JWT format: header.payload.signature
      const parts = token.split(".")
      if (parts.length !== 3) {
        console.error("Invalid token format")
        return null
      }

      // Decode the payload (second part)
      const payload = parts[1]
      // Add padding if needed
      const padded = payload + "=".repeat((4 - (payload.length % 4)) % 4)
      const decoded = Buffer.from(padded, "base64").toString("utf-8")
      const tokenData = JSON.parse(decoded)

      // Extract user info from token claims
      if (!tokenData.sub) {
        console.error("Token missing user ID (sub claim)")
        return null
      }

      return {
        id: tokenData.sub,
        email: tokenData.email || null,
        created_at: tokenData.iat ? new Date(tokenData.iat * 1000).toISOString() : null,
      }
    } catch (error) {
      console.error("AuthService.getUserFromToken exception:", error)
      return null
    }
  }
}
