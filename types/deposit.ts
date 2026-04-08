export interface DepositRecord {
  id?: string
  file_id?: string | null
  bank_name: string
  account_name: string
  account_number: string
  deposit_number?: string | null
  deposit_date: string
  currency: string
  amount: number
  term_months: number
  interest_rate: number
  maturity_date: string
  branch?: string | null
  address?: string | null
  confidence: number
  ocr_create_date: string
  raw_text?: string | null
  created_at?: string
  user_id?: string
}

export interface User {
  id: string
  email: string
  created_at: string
}

export interface AuthSession {
  user: User
  token: string
}
