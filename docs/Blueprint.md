📊 Deposit Advice OCR & Analysis System – Agent Blueprint
1. System Overview

The system extracts information from deposit advice documents using OCR, stores structured data in the database, and provides analytics + AI insights.

Main Workflow
User Upload
   ↓
Webhook (n8n)
   ↓
OCR Processing
   ↓
AI Data Extraction
   ↓
Data Validation
   ↓
Insert to Database (Supabase)
   ↓
Analytics Engine
   ↓
AI Financial Insights
2. Core Agents

You should split responsibilities into 5 agents.

This prevents hallucination and keeps tasks simple.

Agent 1 — Document Intake Agent
Responsibility

Handles document upload and triggers OCR workflow.

Input
PDF / Image of Deposit Advice
Process

User uploads document

System sends file to n8n webhook

Store raw document for audit

Output
{
  file_id
  upload_timestamp
  file_url
}
n8n Nodes
Webhook
↓
Binary File Save
↓
Trigger OCR Agent
Agent 2 — OCR Extraction Agent
Responsibility

Extract raw text from the deposit advice document.

Tools

Possible OCR engines:

Google Vision

Tesseract

Azure OCR

GPT Vision

Input
file_url
Process
Document → OCR → Raw text
Output
{
  raw_text: "...full OCR text...",
  confidence_score
}
Example OCR Result
BNI
DEPOSITO BERJANGKA

Nama : BPRI SETIANAM
No Rekening : 1909034363
Tanggal Penempatan : 02 Jan 2025
Jumlah : Rp 2,046,350
Jangka Waktu : 1 Bulan
Suku Bunga : 3.25%
Tanggal Jatuh Tempo : 02 Feb 2025
Agent 3 — Structured Data Extraction Agent
Responsibility

Convert OCR text → structured database fields

This agent is the most important.

Input
raw_text
Output (STRICT JSON)

Must match database schema.

{
  "bank_name": "",
  "account_name": "",
  "account_number": "",
  "deposit_number": "",
  "deposit_date": "",
  "currency": "",
  "amount": 0,
  "term_months": 0,
  "interest_rate": 0,
  "maturity_date": "",
  "branch": "",
  "address": "",
  "confidence": 0
}
Extraction Rules
Field	Rule
bank_name	detect bank logo/text
account_name	name after Nama
account_number	numbers near rekening
deposit_number	deposit certificate number
deposit_date	placement date
currency	IDR, USD
amount	remove commas and Rp
term_months	detect bulan / month
interest_rate	percentage
maturity_date	calculate if missing
branch	branch office
confidence	extraction confidence
Agent 4 — Data Validation Agent
Responsibility

Ensure extracted data is valid before database insert.

Validation Rules
Field	Rule
amount	must be > 0
interest_rate	0 - 20%
term_months	1,3,6,12
deposit_date	valid date
maturity_date	> deposit_date
If maturity_date missing

Calculate automatically.

Example:

maturity_date = deposit_date + term_months
Agent 5 — Database Storage Agent
Responsibility

Insert validated data into Supabase.

Table

Your table example:

test
Insert Query
insert into test (
bank_name,
account_name,
account_number,
deposit_number,
deposit_date,
currency,
amount,
term_months,
interest_rate,
maturity_date,
branch,
address,
confidence,
ocr_create_date
)
Example Record
{
"bank_name":"BNI",
"account_name":"BPRI SETIANAM",
"account_number":"1909034363",
"deposit_number":null,
"deposit_date":"2025-01-02",
"currency":"IDR",
"amount":2046350,
"term_months":1,
"interest_rate":3.25,
"maturity_date":"2025-02-02",
"branch":null,
"address":null,
"confidence":0.62,
"ocr_create_date":"2026-03-12T11:49:36Z"
}
3. Analytics Engine

Once data exists, you can generate reports.

Example Queries
Total Deposit Value
SELECT SUM(amount) FROM test
Average Interest Rate
SELECT AVG(interest_rate) FROM test
Deposits Expiring Soon
SELECT *
FROM test
WHERE maturity_date <= NOW() + INTERVAL '30 days'
4. AI Financial Insight Agent

This agent provides analysis beyond raw data.

Input

Database query result.

Example:

last_12_months_deposits
interest_rates
maturity_schedule
Output

Natural language insights.

Example:

Insights:

1. Most deposits are short-term (1 month)
2. Average interest rate is 3.18%
3. IDR deposits dominate portfolio
4. Rp 120,000,000 will mature in the next 30 days
5. n8n Workflow Blueprint

Recommended workflow:

Webhook
↓
File Upload
↓
OCR Node
↓
AI Extraction Node
↓
Validation Node (Function)
↓
Supabase Insert
↓
Analytics Trigger
6. Recommended n8n Nodes
Webhook
Move Binary Data
HTTP Request (OCR)
OpenAI
Function (validation)
Supabase
Respond to Webhook
7. Confidence Scoring Logic

Confidence can be calculated like this:

confidence =
(valid_fields / total_fields) * 1.0

Example:

11 fields extracted
14 total fields

confidence = 0.78
8. Future Improvements (Important)
Multi Bank Template Detection

Detect bank layout automatically:

BNI
BCA
Mandiri
BRI
CIMB

Each bank has different format.

Duplicate Detection

Prevent duplicate insert.

UNIQUE(account_number, deposit_date, amount)
Risk Monitoring

Detect:

abnormally low interest
missing maturity date
duplicate deposit number
9. Recommended Supabase Schema Improvement

Your current table is good but I recommend:

id uuid
file_id text
bank_name text
account_name text
account_number text
deposit_number text
deposit_date date
currency text
amount numeric
term_months int
interest_rate numeric
maturity_date date
branch text
address text
confidence numeric
ocr_create_date timestamptz
raw_text text
created_at timestamptz

This helps debug OCR mistakes later.

10. Dashboard Suggestions

You can build dashboards like:

Deposit Overview
Total Deposits
Average Interest
Total Banks
Maturity Timeline
Deposits expiring next 30 / 60 / 90 days
Bank Distribution
BNI 45%
BCA 30%
Mandiri 25%
11. AI Assistant Chat

Users can ask:

Which deposits will mature next month?
Which bank gives the highest interest?
How much total deposits do we have?

AI runs SQL queries automatically.

12. End-to-End Example

User uploads:

deposit_advice_bni.pdf

System returns:

OCR Success
Confidence: 0.82
Record Stored

Dashboard updates automatically.