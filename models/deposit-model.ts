import { z } from "zod"

export const DepositModel = z.object({
  bank_name: z.string().min(1, "Bank name is required"),
  account_name: z.string().min(1, "Account name is required"),
  account_number: z.string().min(1, "Account number is required"),
  deposit_number: z.string().nullable().optional(),
  deposit_date: z.string().datetime(),
  currency: z.string().min(1, "Currency is required"),
  amount: z.number().positive("Amount must be greater than zero"),
  term_months: z.number().int().min(1, "Term must be at least 1 month"),
  interest_rate: z.number().min(0).max(100, "Interest rate must be between 0-100%"),
  maturity_date: z.string().datetime(),
  branch: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  confidence: z.number().min(0).max(1, "Confidence must be between 0-1"),
  ocr_create_date: z.string().datetime(),
  raw_text: z.string().nullable().optional(),
})

export const DepositCreateModel = DepositModel.omit({ id: true, created_at: true, user_id: true })

export const UserLoginModel = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export const UserSignupModel = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

export type DepositType = z.infer<typeof DepositModel>
export type UserLoginType = z.infer<typeof UserLoginModel>
export type UserSignupType = z.infer<typeof UserSignupModel>
