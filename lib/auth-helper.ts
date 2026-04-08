import { NextRequest } from "next/server"
import { createClient } from "@supabase/supabase-js"

/**
 * Extract and validate Bearer token from Authorization header
 */
export function getAuthToken(request: NextRequest): string | null {
  const authHeader = request.headers.get("authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }
  return authHeader.slice(7) // Remove "Bearer " prefix
}

/**
 * Create a Supabase client with the user's access token
 * Used for server-side API routes to authenticate requests
 */
export function createAuthenticatedSupabaseClient(token: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing Supabase environment variables")
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        authorization: `Bearer ${token}`,
      },
    },
  })
}

/**
 * Get the authenticated user from the request
 * Extracts the token from Authorization header and gets the user
 */
export async function getAuthenticatedUser(request: NextRequest) {
  const token = getAuthToken(request)
  if (!token) {
    return null
  }

  try {
    const supabase = createAuthenticatedSupabaseClient(token)
    const { data, error } = await supabase.auth.getUser()

    if (error) {
      console.error("Auth error:", error)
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
    console.error("Get authenticated user error:", error)
    return null
  }
}
