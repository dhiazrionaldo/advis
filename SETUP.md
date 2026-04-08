# ADVIS Setup Guide - Phase 1

## Step 1: Supabase Project Setup

1. Go to [https://supabase.com](https://supabase.com) and create a new project
2. Get your project credentials:
   - Project URL
   - Anon Key (public)
   - Service Role Key (optional, for admin)

## Step 2: Create Database Tables

Run this SQL in your Supabase SQL editor:

```sql
-- Create deposits table
CREATE TABLE test (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_id text,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bank_name text NOT NULL,
  account_name text NOT NULL,
  account_number text NOT NULL,
  deposit_number text,
  deposit_date date NOT NULL,
  currency text NOT NULL,
  amount numeric NOT NULL,
  term_months integer NOT NULL,
  interest_rate numeric NOT NULL,
  maturity_date date NOT NULL,
  branch text,
  address text,
  confidence numeric NOT NULL,
  ocr_create_date timestamptz NOT NULL,
  raw_text text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX idx_test_user_id ON test(user_id);
CREATE INDEX idx_test_created_at ON test(created_at DESC);
CREATE INDEX idx_test_maturity_date ON test(maturity_date);

-- Enable Row Level Security
ALTER TABLE test ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only see their own deposits
CREATE POLICY "Users can view their own deposits"
ON test FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own deposits"
ON test FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own deposits"
ON test FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own deposits"
ON test FOR DELETE
USING (auth.uid() = user_id);
```

## Step 3: Create Storage Bucket

Run this SQL to set up file storage:

```sql
-- Create storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('deposits', 'deposits', false);

-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'deposits');

-- Allow users to view their own files
CREATE POLICY "Users can view their own files"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'deposits' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to delete their own files
CREATE POLICY "Users can delete their own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'deposits' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

## Step 4: Environment Variables

Create `.env.local` in the project root:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Environment
NODE_ENV=development
```

Replace:
- `your-project-id` with your Supabase project ID
- `your-anon-key-here` with your Anon Key from Supabase

## Step 5: Enable Email Auth (Optional but Recommended)

In Supabase Dashboard:
1. Go to **Authentication** → **Providers**
2. Enable **Email** provider
3. Configure email templates for confirmations/resets
4. Set redirect URLs in **Authentication** → **URL Configuration**

## Step 6: Run the Application

```bash
# Navigate to project directory
cd "c:\Project\ADVIS - TRACKER\ADVIS\advis"

# Install dependencies (if not done)
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Step 7: Test the Application

### Signup Test
1. Click "Sign up" or go to `/auth/signup`
2. Enter email and password
3. Account created in Supabase Auth
4. Redirected to login page

### Login Test
1. Enter your credentials
2. Token stored in cookies + localStorage
3. Redirected to `/dashboard`
4. See dashboard statistics

### Upload Test
1. Go to "📤 Upload Document"
2. Select a PDF or image file
3. File uploaded to Supabase Storage
4. Deposit record created (status: "Pending OCR")
5. See confirmation message

### Reports Test
1. Go to "📋 Reports"
2. View uploaded documents in table format
3. See pagination controls
4. Confidence scores with color coding

## 🔍 Troubleshooting

### "Missing Supabase environment variables"
- Check `.env.local` has correct values
- Ensure variables start with `NEXT_PUBLIC_` for client-side access
- Restart dev server after changing `.env`

### "Failed to upload file"
- Storage bucket may not exist (see Step 3)
- File type not supported (only PDF/PNG/JPG)
- File size exceeds 10MB limit
- Check browser console for details

### "Not authenticated" errors
- Token may have expired
- Clear localStorage and cookies, login again
- Check Supabase auth is enabled

### Database queries return empty
- User_id filter is applied (only user's own data)
- RLS policies may be blocking queries
- Check row level security is configured correctly

## 📊 Database Structure Reference

### `test` table columns:
```
id              → UUID primary key
file_id         → Path in storage (user_id/timestamp-filename)
user_id         → Supabase auth.users.id
bank_name       → "BNI", "BCA", etc.
account_name    → Account holder name
account_number  → Account number
deposit_number  → Deposit certificate number
deposit_date    → When deposit was made
currency        → "IDR", "USD", etc.
amount          → Deposit amount (numeric)
term_months     → 1, 3, 6, 12 months
interest_rate   → Annual interest rate (%)
maturity_date   → When deposit matures
branch          → Bank branch
address         → Bank address
confidence      → OCR confidence 0-1
ocr_create_date → When OCR was done
raw_text        → Full OCR text
created_at      → Record creation time
updated_at      → Last update time
```

## 🔐 Security Notes

- **Never commit `.env.local`** - add to `.gitignore`
- **ANON_KEY is public** - it's meant for client-side
- **SERVICE_ROLE_KEY is private** - never expose in frontend
- **RLS Policies required** - without them, users can see all data
- **File upload validation** - type and size checked client & server side

## 📞 Need Help?

Check the documentation:
- [docs/Blueprint.md](./docs/Blueprint.md) - System architecture
- [docs/DevelopmentReference.md](./docs/DevelopmentReference.md) - Development patterns
- [docs/Implementation-Phase1.md](./docs/Implementation-Phase1.md) - What's implemented
