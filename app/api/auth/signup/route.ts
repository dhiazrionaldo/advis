import { NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/services/auth-service"
import { UserSignupModel } from "@/models/deposit-model"
import { ZodError } from "zod"

const authService = new AuthService()

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate request body
    const validated = UserSignupModel.parse(body)

    // Create user
    const user = await authService.signup(validated)

    return NextResponse.json(
      {
        success: true,
        user,
      },
      { status: 201 }
    )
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
