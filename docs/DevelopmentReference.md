# data-architecture-reference.md

## Deposit Advice OCR & Analysis System

### Data Access & Backend Architecture Reference

This document defines the **mandatory data architecture pattern** used in the system.

The system must follow:

```
Controller / API
      ↓
Service Layer
      ↓
Repository Layer
      ↓
Database (Supabase)
```

This ensures:

* separation of concerns
* maintainable queries
* testable services
* reusable repositories

---

# 1. Architecture Overview

The project must follow **Repository Pattern**.

```
UI Component
      ↓
API Route
      ↓
Service
      ↓
Repository
      ↓
Supabase Client
```

### Responsibilities

| Layer      | Responsibility     |
| ---------- | ------------------ |
| UI         | Display data       |
| API        | Request validation |
| Service    | Business logic     |
| Repository | Database queries   |
| Database   | Data storage       |

---

# 2. Folder Structure

Use the following structure.

```
/app
/api
/dashboard
/upload

/lib
supabase.ts

/services
deposit-service.ts
analysis-service.ts

/repositories
deposit-repository.ts

/models
deposit-model.ts

/types
deposit.ts
```

---

# 3. Repository Layer Rules

Repositories are **the only layer allowed to access Supabase**.

### Forbidden

❌ Components calling Supabase directly
❌ Services executing SQL
❌ API routes querying database

### Allowed

```
Service → Repository → Database
```

---

# 4. Deposit Repository Example

Location:

```
/repositories/deposit-repository.ts
```

Example:

```ts
import { supabase } from "@/lib/supabase"
import { DepositRecord } from "@/types/deposit"

export class DepositRepository {

  async createDeposit(data: DepositRecord) {
    const { data: result, error } = await supabase
      .from("test")
      .insert(data)
      .select()

    if (error) throw error

    return result
  }

  async getDeposits() {
    const { data, error } = await supabase
      .from("test")
      .select("*")
      .order("deposit_date", { ascending: false })

    if (error) throw error

    return data
  }

  async getExpiringDeposits(days: number) {
    const { data, error } = await supabase
      .from("test")
      .select("*")
      .lte("maturity_date", new Date(Date.now() + days * 86400000))

    if (error) throw error

    return data
  }
}
```

---

# 5. Service Layer Rules

Services contain **business logic only**.

They must call repositories.

### Example

Location:

```
/services/deposit-service.ts
```

Example:

```ts
import { DepositRepository } from "@/repositories/deposit-repository"
import { DepositRecord } from "@/types/deposit"

export class DepositService {

  private repo = new DepositRepository()

  async createDeposit(data: DepositRecord) {

    if (data.amount <= 0) {
      throw new Error("Amount must be greater than zero")
    }

    return this.repo.createDeposit(data)
  }

  async getDashboardData() {

    const deposits = await this.repo.getDeposits()

    const totalAmount = deposits.reduce(
      (sum, d) => sum + d.amount,
      0
    )

    const avgInterest =
      deposits.reduce((sum, d) => sum + d.interest_rate, 0) /
      deposits.length

    return {
      totalAmount,
      avgInterest,
      totalDeposits: deposits.length
    }
  }
}
```

---

# 6. API Route Layer

API routes call **services only**.

Example:

```
/app/api/deposits/route.ts
```

Example:

```ts
import { DepositService } from "@/services/deposit-service"

const service = new DepositService()

export async function GET() {

  const deposits = await service.getDashboardData()

  return Response.json(deposits)
}
```

---

# 7. Data Annotation Standards

All models must include **strict type annotations**.

Location:

```
/types/deposit.ts
```

Example:

```ts
export interface DepositRecord {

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
}
```

---

# 8. Model Layer (Optional)

For validation, models can be defined using **Zod**.

Location:

```
/models/deposit-model.ts
```

Example:

```ts
import { z } from "zod"

export const DepositModel = z.object({

  bank_name: z.string(),

  account_name: z.string(),

  account_number: z.string(),

  deposit_number: z.string().nullable(),

  deposit_date: z.string(),

  currency: z.string(),

  amount: z.number(),

  term_months: z.number(),

  interest_rate: z.number(),

  maturity_date: z.string(),

  branch: z.string().nullable(),

  address: z.string().nullable(),

  confidence: z.number(),

  ocr_create_date: z.string()

})
```

---

# 9. Query Best Practices

Repositories must follow:

### Always

```
limit()
order()
pagination
```

Example:

```
.limit(50)
.order("deposit_date", { ascending: false })
```

---

# 10. Pagination Standard

Repositories must support pagination.

Example:

```ts
async getDeposits(page = 1, limit = 20) {

  const from = (page - 1) * limit
  const to = from + limit

  const { data, error } = await supabase
    .from("test")
    .select("*")
    .range(from, to)

  if (error) throw error

  return data
}
```

---

# 11. Transaction Handling

When inserting OCR results:

```
validate → service → repository → database
```

Never insert raw OCR data directly.

---

# 12. Logging

Repositories must log failures.

Example:

```
console.error("DepositRepository error", error)
```

Recommended future improvement:

```
Sentry
Datadog
```

---

# 13. Testing Strategy

Repositories should be testable.

Mock Supabase client.

Example:

```
jest.mock("@/lib/supabase")
```

Test cases:

```
createDeposit
getDeposits
getExpiringDeposits
```

---

# 14. Performance Rules

Always avoid:

```
SELECT *
large responses
unbounded queries
```

Instead:

```
select("bank_name,amount,interest_rate")
```

---

# 15. Future Repository Extensions

Planned repositories:

```
deposit-repository
analytics-repository
ocr-repository
bank-repository
```

---

# 16. Development Principle

The system must follow:

```
Repository Pattern
Service Layer
Strong Typing
Strict Data Validation
```

Direct database queries outside repositories are **not allowed**.
