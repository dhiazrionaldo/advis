import { NextRequest, NextResponse } from "next/server"
import { DepositService } from "@/services/deposit-service"
import { AuthService } from "@/services/auth-service"

const depositService = new DepositService()
const authService = new AuthService()

export async function GET(request: NextRequest) {
  try {
    // Extract Bearer token from Authorization header
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      )
    }

    const token = authHeader.slice(7) // Remove "Bearer " prefix
    const user = await authService.getUserFromToken(token)
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      )
    }

    // Get dashboard data
    const dashboardData = await depositService.getDashboardData(user.id)

    // Get expiring deposits (next 30 days)
    const expiringDeposits = await depositService.getExpiringDeposits(user.id, 30)

    // Get Bank Total
    const bankTotal = await depositService.getBankBreakdown(user.id)

    return NextResponse.json(
      {
        success: true,
        data: {
          ...dashboardData,
          expiringCount: expiringDeposits.length,
          
        },
        bankTotal:bankTotal
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Dashboard endpoint error:", error)

    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
