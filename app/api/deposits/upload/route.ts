import { NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/services/auth-service"

const authService = new AuthService()

function err(message: string, status: number) {
  return NextResponse.json({ success: false, error: message }, { status })
}

export async function POST(request: NextRequest) {
  try {
    // ── Auth ────────────────────────────────────────────────────────────────
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return err("You need to be logged in to upload files.", 401)
    }

    const token = authHeader.slice(7)
    const user = await authService.getUserFromToken(token)
    if (!user) {
      return err("Your session has expired. Please log in again.", 401)
    }

    // ── File validation ─────────────────────────────────────────────────────
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return err("No file was received. Please select a file and try again.", 400)
    }

    // Allow webp — browsers often send webp regardless of file extension
    const allowedMimeTypes = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp",
    ]
    if (!allowedMimeTypes.includes(file.type)) {
      return err(
        `"${file.name}" is not a supported file type. Please upload a PDF, PNG, or JPG file.`,
        400
      )
    }

    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      const sizeMB = (file.size / 1024 / 1024).toFixed(1)
      return err(
        `Your file is ${sizeMB} MB, which exceeds the 10 MB limit. Please compress or reduce the file size and try again.`,
        400
      )
    }

    // ── Read file bytes ─────────────────────────────────────────────────────
    const arrayBuffer = await file.arrayBuffer()
    const inputBuffer = Buffer.from(arrayBuffer)

    // ── Convert images to PNG, pass PDFs through ────────────────────────────
    let finalBuffer: Buffer
    let finalType: string
    let finalName: string

    if (file.type === "application/pdf") {
      finalBuffer = inputBuffer
      finalType = "application/pdf"
      finalName = file.name
    } else {
      // Convert ALL image types (jpeg, webp, png, etc.) through Sharp
      // so the output bytes are always genuine PNG
      const sharp = (await import("sharp")).default
      finalBuffer = await sharp(inputBuffer).png().toBuffer()
      finalType = "image/png"
      finalName = file.name.replace(/\.[^.]+$/, ".png")
    }

    // ── Build multipart form for n8n ────────────────────────────────────────
    const n8nFormData = new FormData()
    n8nFormData.append(
      "file",
      new Blob([finalBuffer], { type: finalType }), // ← finalBuffer, NOT arrayBuffer
      finalName                                      // ← finalName,  NOT file.name
    )
    n8nFormData.append("user_id", user.id)

    // ── Send to n8n webhook ─────────────────────────────────────────────────
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL
    if (!n8nWebhookUrl) {
      console.error("N8N_WEBHOOK_URL is not set in environment variables.")
      return err("The upload service is not configured. Please contact support.", 500)
    }

    let n8nResponse: Response
    try {
      n8nResponse = await fetch(n8nWebhookUrl, {
        method: "POST",
        body: n8nFormData,
      })
    } catch (fetchError) {
      console.error("Could not reach n8n webhook:", fetchError)
      return err(
        "We couldn't reach the processing service. Please check your connection and try again.",
        502
      )
    }

    if (!n8nResponse.ok) {
      const body = await n8nResponse.text()
      console.error(`n8n webhook responded with status ${n8nResponse.status}:`, body)
      return err(
        "The processing service encountered an error. Please try again in a moment.",
        502
      )
    }

    // ── Success ─────────────────────────────────────────────────────────────
    return NextResponse.json(
      { success: true, message: "Your file has been uploaded and is now being processed." },
      { status: 201 }
    )

  } catch (error) {
    console.error("Unexpected error in upload endpoint:", error)
    return err(
      "Something went wrong on our end. Please try again or contact support if the issue persists.",
      500
    )
  }
}