import { NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/services/auth-service"

const authService = new AuthService()

export async function POST(request: NextRequest) {
  try {
    await authService.logout()

    const response = NextResponse.json(
      {
        success: true,
        message: "Logged out successfully",
      },
      { status: 200 }
    )

    // Clear the auth token cookie
    response.cookies.delete("auth_token")

    return response
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 }
    )
  }
}
