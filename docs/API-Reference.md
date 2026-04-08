# ADVIS API Reference - Phase 1

## Base URL
```
http://localhost:3000/api
```

## Authentication

All protected endpoints require the user to be authenticated via Supabase Auth.

Authentication token is automatically included in requests when using Supabase client.

---

## Auth Endpoints

### POST /auth/signup
Register a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "user": {
    "id": "uuid-here",
    "email": "user@example.com",
    "created_at": "2025-03-12T10:00:00Z"
  }
}
```

**Errors:**
- `400` - Validation error (email format, password length, etc.)
- `400` - Email already exists
- `500` - Server error

---

### POST /auth/login
Authenticate user and get access token.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "uuid-here",
    "email": "user@example.com",
    "created_at": "2025-03-12T10:00:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response Headers:**
```
Set-Cookie: auth_token=<token>; HttpOnly; Secure; SameSite=Lax
```

**Errors:**
- `400` - Validation error (invalid email/password format)
- `401` - Invalid credentials
- `500` - Server error

---

### POST /auth/logout
Sign out user and clear session.

**Request:**
```
POST /api/auth/logout
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Response Headers:**
```
Set-Cookie: auth_token=; HttpOnly; Secure; SameSite=Lax; Max-Age=0
```

---

### GET /auth/me
Get current authenticated user info.

**Request:**
```
GET /api/auth/me
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "uuid-here",
    "email": "user@example.com",
    "created_at": "2025-03-12T10:00:00Z"
  }
}
```

**Errors:**
- `401` - Not authenticated
- `500` - Server error

---

## Deposit Endpoints

### POST /deposits/upload
Upload a deposit advice document.

**Request:**
```
POST /api/deposits/upload
Content-Type: multipart/form-data
Authorization: Bearer <token>

file: <binary-file>
```

**Supported file types:**
- `application/pdf` - PDF documents
- `image/png` - PNG images
- `image/jpeg` - JPEG images
- `image/jpg` - JPG images

**File size limit:** 10MB

**Response (201):**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "file_id": "user-uuid/1678700000000-filename.pdf",
    "file_url": "https://your-bucket.supabase.co/...",
    "deposit_id": "uuid-here"
  }
}
```

**Errors:**
- `400` - No file provided / Invalid file type / File too large
- `401` - Not authenticated
- `500` - Upload failed / Server error

**Example cURL:**
```bash
curl -X POST http://localhost:3000/api/deposits/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@deposit_advice.pdf"
```

---

### GET /deposits/list
Get paginated list of user's deposits.

**Request:**
```
GET /api/deposits/list?page=1&limit=20
Authorization: Bearer <token>
```

**Query Parameters:**
| Parameter | Type | Default | Max | Description |
|-----------|------|---------|-----|-------------|
| page | integer | 1 | - | Page number (1-indexed) |
| limit | integer | 20 | 100 | Items per page |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-1",
      "file_id": "user-uuid/1678700000000-file.pdf",
      "bank_name": "BNI",
      "account_name": "John Doe",
      "account_number": "1234567890",
      "deposit_number": null,
      "deposit_date": "2025-01-02",
      "currency": "IDR",
      "amount": 2046350,
      "term_months": 1,
      "interest_rate": 3.25,
      "maturity_date": "2025-02-02",
      "branch": null,
      "address": null,
      "confidence": 0.82,
      "ocr_create_date": "2025-03-12T10:00:00Z",
      "raw_text": "...",
      "created_at": "2025-03-12T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 42,
    "totalPages": 3
  }
}
```

**Errors:**
- `400` - Invalid pagination parameters
- `401` - Not authenticated
- `500` - Server error

**Example cURL:**
```bash
curl "http://localhost:3000/api/deposits/list?page=1&limit=20" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### GET /deposits/dashboard
Get dashboard statistics.

**Request:**
```
GET /api/deposits/dashboard
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalDeposits": 15,
    "totalAmount": 50000000,
    "averageInterestRate": 3.45,
    "totalBanks": 3,
    "expiringCount": 2
  }
}
```

**Fields:**
- `totalDeposits` - Number of deposit records
- `totalAmount` - Sum of all deposit amounts
- `averageInterestRate` - Average interest rate (%)
- `totalBanks` - Number of unique banks
- `expiringCount` - Deposits maturing within 30 days

**Errors:**
- `401` - Not authenticated
- `500` - Server error

**Example cURL:**
```bash
curl http://localhost:3000/api/deposits/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Error Response Format

All error responses follow this format:

```json
{
  "success": false,
  "error": "Error message describing what went wrong",
  "details": [
    {
      "path": ["fieldName"],
      "message": "Field validation error"
    }
  ]
}
```

---

## Rate Limiting (Recommended)

Currently not implemented. For production:
- Login/Signup: 5 requests per minute per IP
- Upload: 10 requests per minute per user
- List/Dashboard: 30 requests per minute per user

---

## Data Models

### User Model
```typescript
{
  id: string           // UUID
  email: string        // Valid email
  created_at: string   // ISO 8601 timestamp
}
```

### Deposit Model
```typescript
{
  id: string              // UUID primary key
  file_id: string | null  // Storage path
  bank_name: string       // Required
  account_name: string    // Required
  account_number: string  // Required
  deposit_number?: string // Optional
  deposit_date: string    // ISO date
  currency: string        // e.g., "IDR", "USD"
  amount: number          // Must be > 0
  term_months: number     // 1, 3, 6, 12
  interest_rate: number   // 0-100%
  maturity_date: string   // ISO date, must be after deposit_date
  branch?: string         // Optional
  address?: string        // Optional
  confidence: number      // 0-1 (OCR confidence score)
  ocr_create_date: string // ISO 8601 timestamp
  raw_text?: string       // Optional OCR text
  created_at: string      // Record creation time
  user_id?: string        // User who owns this record
}
```

---

## Client-Side Integration Example

### JavaScript/TypeScript

```typescript
// Signup
const signupResponse = await fetch('/api/auth/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123',
    confirmPassword: 'password123'
  })
});

// Login
const loginResponse = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});
const loginData = await loginResponse.json();
const token = loginData.token;

// Get deposits
const listResponse = await fetch('/api/deposits/list?page=1&limit=20', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const deposits = await listResponse.json();

// Upload file
const formData = new FormData();
formData.append('file', fileInput.files[0]);
const uploadResponse = await fetch('/api/deposits/upload', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: formData
});
```

---

## Testing Endpoints

### Using cURL
```bash
# Signup
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","confirmPassword":"password123"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# List (replace TOKEN with actual token)
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3000/api/deposits/list

# Dashboard
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3000/api/deposits/dashboard
```

### Using Postman
1. Create new collection "ADVIS"
2. Create POST request for `/auth/login`
3. In Tests tab, save token:
   ```javascript
   var jsonData = pm.response.json();
   pm.environment.set("token", jsonData.token);
   ```
4. Use `{{token}}` in Authorization headers for other requests

---

## Next Steps

- Add email verification flow
- Implement password reset
- Add request/response logging
- Set up rate limiting
- Add API documentation UI (Swagger)
