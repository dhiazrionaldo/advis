import { DepositRepository } from "@/repositories/deposit-repository"
import { DepositRecord } from "@/types/deposit"
import { DepositCreateModel } from "@/models/deposit-model"

export class DepositService {
  private repo = new DepositRepository()

  async createDeposit(data: Omit<DepositRecord, "id" | "created_at">) {
    // Validate data against schema
    const validated = DepositCreateModel.parse(data)

    // Business logic validations
    if (validated.amount <= 0) {
      throw new Error("Amount must be greater than zero")
    }

    if (validated.interest_rate < 0 || validated.interest_rate > 100) {
      throw new Error("Interest rate must be between 0 and 100%")
    }

    // Calculate maturity date if missing
    const depositDate = new Date(validated.deposit_date)
    let maturityDate = new Date(validated.maturity_date)

    if (!validated.maturity_date || isNaN(maturityDate.getTime())) {
      maturityDate = new Date(depositDate)
      maturityDate.setMonth(maturityDate.getMonth() + validated.term_months)
      validated.maturity_date = maturityDate.toISOString()
    }

    // Verify maturity date is after deposit date
    if (maturityDate <= depositDate) {
      throw new Error("Maturity date must be after deposit date")
    }

    return this.repo.createDeposit(validated)
  }

  async getDeposits(userId: string, page: number = 1, limit: number = 20) {
    if (!userId) {
      throw new Error("User ID is required")
    }

    return this.repo.getDeposits(userId, page, limit)
  }

  async getDepositById(id: string, userId: string) {
    if (!userId) {
      throw new Error("User ID is required")
    }

    return this.repo.getDepositById(id, userId)
  }

  async updateDeposit(id: string, userId: string, data: Partial<DepositRecord>) {
    if (!userId) {
      throw new Error("User ID is required")
    }

    // Only allow updating certain fields
    const allowedFields = [
      "bank_name",
      "account_name",
      "account_number",
      "deposit_number",
      "branch",
      "address",
    ]

    const cleanData = Object.fromEntries(
      Object.entries(data).filter(([key]) => allowedFields.includes(key))
    )

    return this.repo.updateDeposit(id, userId, cleanData)
  }

  async deleteDeposit(id: string, userId: string) {
    if (!userId) {
      throw new Error("User ID is required")
    }

    return this.repo.deleteDeposit(id, userId)
  }

  async getDashboardData(userId: string) {
    if (!userId) {
      throw new Error("User ID is required")
    }

    const { data: deposits } = await this.repo.getDeposits(userId, 1, 1000)

    if (!deposits || deposits.length === 0) {
      return {
        totalDeposits: 0,
        totalAmount: 0,
        averageInterestRate: 0,
        totalBanks: 0,
      }
    }

    const totalAmount = deposits.reduce((sum, d) => sum + (d.amount || 0), 0)
    const totalInterest = deposits.reduce((sum, d) => sum + (d.interest_rate || 0), 0)
    const uniqueBanks = new Set(deposits.map((d) => d.bank_name)).size

    return {
      totalDeposits: deposits.length,
      totalAmount,
      averageInterestRate: totalInterest / deposits.length,
      totalBanks: uniqueBanks,
    }
  }

  async getExpiringDeposits(userId: string, days: number = 30) {
    if (!userId) {
      throw new Error("User ID is required")
    }

    return this.repo.getExpiringDeposits(userId, days)
  }

  async getBankBreakdown(userId: string) {
    if (!userId) {
      throw new Error("User ID is required")
    }

    const { data: deposits } = await this.repo.getDeposits(userId, 1, 1000)

    if (!deposits || deposits.length === 0) {
      return []
    }

    const totalAmount = deposits.reduce((sum, d) => sum + (d.amount || 0), 0)

    const bankMap = deposits.reduce((acc, d) => {
      const bank = d.bank_name || "Unknown"
      if (!acc[bank]) {
        acc[bank] = { count: 0, totalAmount: 0, totalInterestRate: 0 }
      }
      acc[bank].count += 1
      acc[bank].totalAmount += d.amount || 0
      acc[bank].totalInterestRate += d.interest_rate || 0  // ← added
      return acc
    }, {} as Record<string, { count: number; totalAmount: number; totalInterestRate: number }>)

    return Object.entries(bankMap)
      .map(([bank_name, stats]) => ({
        bank_name,
        count: stats.count,
        totalAmount: stats.totalAmount,
        percentage: totalAmount > 0
          ? Math.round((stats.totalAmount / totalAmount) * 100)
          : 0,
        averageInterestRate: stats.count > 0
          ? stats.totalInterestRate / stats.count   // ← added
          : 0,
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount)
  }
}
