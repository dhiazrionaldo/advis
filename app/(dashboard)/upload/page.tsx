"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import {
  Upload,
  FileText,
  Database,
  Cpu,
  ArrowRight,
  X,
  FileImage,
  File,
  ScanLine,
  ShieldCheck,
  BarChart3,
} from "lucide-react"
import { toast } from "sonner"

export default function UploadPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }

  const processFile = (file: File) => {
    const allowedTypes = ["application/pdf", "image/png", "image/jpeg", "image/jpg"]
    if (!allowedTypes.includes(file.type)) {
      toast.error("Unsupported file type", {
        description: `"${file.name}" is not supported. Please upload a PDF, PNG, or JPG.`,
      })
      return
    }
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      const sizeMB = (file.size / 1024 / 1024).toFixed(1)
      toast.error("File too large", {
        description: `Your file is ${sizeMB} MB. The maximum allowed size is 10 MB.`,
      })
      return
    }
    setSelectedFile(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => setIsDragging(false)

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("No file selected", {
        description: "Please select a file before uploading.",
      })
      return
    }

    setIsUploading(true)

    const toastId = toast.loading("Uploading document…", {
      description: `Sending "${selectedFile.name}" for processing.`,
    })

    try {
      const formData = new FormData()
      formData.append("file", selectedFile)

      const token = localStorage.getItem("auth_token")
      if (!token) {
        toast.error("Not authenticated", {
          id: toastId,
          description: "Your session has expired. Please log in again.",
        })
        setIsUploading(false)
        return
      }

      const response = await fetch("/api/deposits/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error("Upload failed", {
          id: toastId,
          description: data.error || "Something went wrong. Please try again.",
        })
        return
      }

      toast.success("Upload successful", {
        id: toastId,
        description: data.message || "Your file has been uploaded and is now being processed.",
      })

      setSelectedFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ""
      setTimeout(() => router.push("/reports"), 2000)

    } catch (err) {
      console.error("Upload error:", err)
      toast.error("Unexpected error", {
        id: toastId,
        description: "We couldn't complete the upload. Please check your connection and try again.",
      })
    } finally {
      setIsUploading(false)
    }
  }

  const getFileIcon = (file: File) => {
    if (file.type === "application/pdf") return <FileText className="w-5 h-5 text-emerald-400" />
    if (file.type.startsWith("image/")) return <FileImage className="w-5 h-5 text-emerald-400" />
    return <File className="w-5 h-5 text-emerald-400" />
  }

  const stats = [
    { icon: <Upload className="w-4 h-4 text-blue-400" />,      bg: "bg-blue-500/10",    label: "Total Uploads",  value: "1"     },
    { icon: <Database className="w-4 h-4 text-emerald-400" />, bg: "bg-emerald-500/10", label: "Data Rows",      value: "4,160" },
    { icon: <Cpu className="w-4 h-4 text-orange-400" />,       bg: "bg-orange-500/10",  label: "AI Predictions", value: "245"   },
  ]

  const steps = [
    { icon: <ScanLine className="w-4 h-4 text-indigo-400" />,    step: "01", text: "Document processed by OCR system"      },
    { icon: <ShieldCheck className="w-4 h-4 text-indigo-400" />, step: "02", text: "Data extracted, validated & structured" },
    { icon: <BarChart3 className="w-4 h-4 text-indigo-400" />,   step: "03", text: "Results appear in your reports"         },
  ]

  return (
    <div className="w-full min-w-0 px-3 sm:px-6 py-6">

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-100 mb-1 leading-tight">
          Upload Document
        </h1>
        <p className="text-sm text-slate-500">
          Upload your deposit advice documents for OCR processing and analysis
        </p>
      </div>

      {/* Steps strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
        {steps.map((item) => (
          <div
            key={item.step}
            className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex sm:flex-col gap-3 hover:border-slate-700 transition-colors"
          >
            {/* Mobile: step number + icon inline */}
            <div className="flex items-center gap-2 shrink-0 sm:hidden">
              <div className="w-6 h-6 bg-indigo-500/15 rounded-md flex items-center justify-center text-[0.6rem] font-bold text-indigo-400">
                {item.step}
              </div>
              {item.icon}
            </div>

            {/* Desktop: step number, then icon + text side by side */}
            <div className="hidden sm:block">
              <div className="w-6 h-6 bg-indigo-500/15 rounded-md flex items-center justify-center text-[0.6rem] font-bold text-indigo-400 mb-2">
                {item.step}
              </div>
              <div className="flex items-start gap-2">
                <div className="shrink-0 mt-0.5">{item.icon}</div>
                <p className="text-xs text-slate-500 leading-relaxed">{item.text}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upload card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">

        {/* Card header */}
        <div className="flex items-center gap-3 px-5 sm:px-7 py-4 border-b border-slate-800">
          <div className="w-8 h-8 sm:w-9 sm:h-9 bg-indigo-500/15 rounded-lg flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <p className="text-sm sm:text-base font-semibold text-slate-200 leading-tight">
              Upload Deposit Advice Document
            </p>
            <p className="text-xs text-slate-500 mt-0.5 hidden sm:block">
              PDF, PNG, or JPG · Max 10MB · OCR processing enabled
            </p>
          </div>
        </div>

        {/* Card body */}
        <div className="p-4 sm:p-7 space-y-4">

          {/* Drop zone */}
          <div
            className={`relative border-2 border-dashed rounded-xl text-center cursor-pointer transition-all duration-200 overflow-hidden py-10 sm:py-14 px-4
              ${isDragging
                ? "border-indigo-500 bg-slate-950"
                : "border-slate-800 bg-slate-950 hover:border-indigo-500 hover:bg-[#09132a]"
              }`}
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(99,102,241,0.07)_0%,transparent_70%)]" />

            <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center mx-auto mb-4 transition-all duration-200
              ${isDragging ? "bg-indigo-500/20 -translate-y-1" : "bg-slate-800"}`}
            >
              <Upload className={`w-5 h-5 sm:w-6 sm:h-6 transition-colors duration-200 ${isDragging ? "text-indigo-400" : "text-slate-400"}`} />
            </div>

            <p className="text-sm sm:text-base font-semibold text-slate-200 mb-1">
              Drop your file here, or{" "}
              <span className="text-indigo-400 hover:text-indigo-300 transition-colors">browse to choose</span>
            </p>

            <div className="flex items-center justify-center gap-2 mt-3 flex-wrap">
              {["PDF", "PNG", "JPG"].map((fmt) => (
                <span key={fmt} className="bg-slate-800 text-slate-500 text-[0.6rem] font-medium tracking-wider uppercase px-2.5 py-0.5 rounded-full">
                  {fmt}
                </span>
              ))}
              <span className="text-slate-600 text-xs">· up to 10 MB</span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileSelect}
              accept=".pdf,.png,.jpg,.jpeg,image/*"
              className="hidden"
            />
          </div>

          {/* File preview */}
          {selectedFile && (
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl px-4 py-3 flex items-center gap-3">
              <div className="w-9 h-9 bg-emerald-500/10 rounded-lg flex items-center justify-center shrink-0">
                {getFileIcon(selectedFile)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-200 truncate">{selectedFile.name}</p>
                <p className="text-xs text-emerald-400 mt-0.5">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB · Ready to upload
                </p>
              </div>
              <button
                onClick={() => { setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = "" }}
                className="shrink-0 p-1.5 rounded-md text-slate-500 border border-slate-700 hover:border-red-500 hover:text-red-400 hover:bg-red-500/5 transition-all"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Upload button */}
          <button
            onClick={handleUpload}
            disabled={!selectedFile || isUploading}
            className={`w-full py-3.5 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200 flex items-center justify-center gap-2
              ${!selectedFile || isUploading
                ? "bg-slate-800 text-slate-600 cursor-not-allowed"
                : "bg-gradient-to-r from-indigo-500 to-indigo-600 text-white hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(99,102,241,0.3)] active:translate-y-0"
              }`}
          >
            {isUploading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Processing upload…
              </>
            ) : (
              <>
                Upload & Process
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

        </div>
      </div>
    </div>
  )
}