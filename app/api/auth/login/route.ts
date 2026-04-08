import { NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/services/auth-service"
import { UserLoginModel } from "@/models/deposit-model"
import { ZodError } from "zod"

const authService = new AuthService()

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate request body
    const validated = UserLoginModel.parse(body)

    // Login user
    const session = await authService.login(validated)

    const response = NextResponse.json(
      {
        success: true,
        user: session.user,
        token: session.token,
      },
      { status: 200 }
    )

    // Set token in httpOnly cookie (optional, for better security)
    if (session.token) {
      response.cookies.set("auth_token", session.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7, // 7 days
      })
    }

    return response
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation error",
          details: error.errors,
        },
        { status: 400 }
      )
    }

    if (error instanceof Error) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: 401 }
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
