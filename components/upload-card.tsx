"use client"

import { useState, useRef } from "react"
import { motion } from "framer-motion"
import Image from "next/image"
import {
  Upload,
  Image as ImageIcon,
  Video,
  Loader2,
  CheckCircle2,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { FLOWER_IMAGE_SRC } from "@/components/floral-decoration"

function isImageOrVideo(file: File) {
  const t = file.type
  if (t.startsWith("image/") || t.startsWith("video/")) return true
  if (t === "application/octet-stream") {
    return /\.(jpe?g|png|gif|webp|heic|heif|bmp|mp4|mov|webm|m4v|avi|mkv)$/i.test(
      file.name,
    )
  }
  if (!t) {
    return /\.(jpe?g|png|gif|webp|heic|heif|bmp|tiff?|mp4|mov|webm|m4v|avi|mkv)$/i.test(
      file.name,
    )
  }
  return false
}

type PresignUpload = {
  key: string
  uploadUrl: string
  contentType: string
  publicUrl: string | null
}

function putFileWithProgress(
  file: File,
  uploadUrl: string,
  contentType: string,
  onProgress: (loaded: number) => void,
) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("PUT", uploadUrl)
    xhr.setRequestHeader("Content-Type", contentType)

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(event.loaded)
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(file.size)
        resolve()
      } else {
        reject(new Error(`Failed to upload ${file.name}.`))
      }
    }

    xhr.onerror = () => reject(new Error(`Network error uploading ${file.name}.`))
    xhr.onabort = () => reject(new Error(`Upload cancelled for ${file.name}.`))

    xhr.send(file)
  })
}

async function uploadFilesToR2(
  files: File[],
  onProgress: (percent: number) => void,
) {
  const totalBytes = files.reduce((sum, file) => sum + file.size, 0)
  const loadedByFile = files.map(() => 0)

  const report = () => {
    if (totalBytes <= 0) {
      onProgress(100)
      return
    }
    const loaded = loadedByFile.reduce((sum, n) => sum + n, 0)
    onProgress(Math.min(100, Math.round((loaded / totalBytes) * 100)))
  }

  onProgress(0)

  const presignRes = await fetch("/api/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      files: files.map((file) => ({
        name: file.name,
        type: file.type || "application/octet-stream",
        size: file.size,
      })),
    }),
  })

  const presignBody = (await presignRes.json()) as {
    uploads?: PresignUpload[]
    error?: string
  }

  if (!presignRes.ok || !presignBody.uploads) {
    throw new Error(presignBody.error || "Could not start upload.")
  }

  if (presignBody.uploads.length !== files.length) {
    throw new Error("Upload preparation mismatch.")
  }

  // Sequential uploads keep progress smooth and avoid saturating mobile networks
  for (let index = 0; index < files.length; index++) {
    const file = files[index]
    const { uploadUrl, contentType } = presignBody.uploads[index]
    await putFileWithProgress(file, uploadUrl, contentType, (loaded) => {
      loadedByFile[index] = loaded
      report()
    })
  }

  onProgress(100)
  return presignBody.uploads
}

export function UploadCard() {
  const [isDragging, setIsDragging] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingFiles, setPendingFiles] = useState<File[]>([])
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadPercent, setUploadPercent] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const openFilePicker = () => fileInputRef.current?.click()

  function queueFilesForConfirm(files: File[], opts?: { strictMedia?: boolean }) {
    const strict = opts?.strictMedia ?? false
    const media = files.filter(isImageOrVideo)
    const next = media.length > 0 ? media : strict ? [] : files
    if (!next.length) return
    setPendingFiles(next)
    setConfirmOpen(true)
    setStatus("idle")
    setStatusMessage(null)
    setUploadPercent(0)
  }

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target
    const list = input.files
    if (!list?.length) return
    const files = Array.from(list)
    input.value = ""
    queueFilesForConfirm(files, { strictMedia: false })
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    const list = e.dataTransfer.files
    if (!list?.length) return
    queueFilesForConfirm(Array.from(list), { strictMedia: true })
  }

  async function handleConfirmUpload() {
    const chosen = pendingFiles.slice()
    if (!chosen.length || isUploading) return

    setIsUploading(true)
    setStatus("idle")
    setStatusMessage(null)
    setUploadPercent(0)

    try {
      await uploadFilesToR2(chosen, setUploadPercent)
      const count = chosen.length
      setStatus("success")
      setStatusMessage(
        count === 1
          ? "Success — your file was uploaded."
          : `Success — all ${count} files were uploaded.`,
      )
      setPendingFiles([])
      setConfirmOpen(false)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Upload failed. Please try again."
      setStatus("error")
      setStatusMessage(`Failed — ${message}`)
      setConfirmOpen(false)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
    >
      <Card className="bg-card/90 backdrop-blur-md border-white/20 shadow-xl shadow-black/10 overflow-hidden">
        <CardContent className="p-6 sm:p-8">
          <div className="mb-5 flex justify-center">
            <Image
              src={FLOWER_IMAGE_SRC}
              alt=""
              width={56}
              height={56}
              className="h-12 w-12 object-contain opacity-90 sm:h-14 sm:w-14"
              draggable={false}
            />
          </div>
          <motion.div
            className={`
              relative border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center
              transition-all duration-300 ease-out cursor-pointer
              ${isDragging 
                ? "border-primary/80 bg-white/10 scale-[1.02]" 
                : "border-white/25 hover:border-white/45 hover:bg-white/[0.06]"
              }
              ${isUploading ? "pointer-events-none opacity-60" : ""}
            `}
            onDragEnter={() => setIsDragging(true)}
            onDragLeave={() => setIsDragging(false)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            whileHover={{ scale: 1.01 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <motion.div
              animate={isDragging ? { scale: 1.1, y: -5 } : { scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 400 }}
              className="mb-6"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 mb-4">
                <Upload className="w-8 h-8 text-primary" />
              </div>
            </motion.div>
            
            <h3 className="font-serif text-lg sm:text-xl font-medium text-foreground mb-3 tracking-[0.1em] uppercase leading-snug">
              Tap to add photos &amp; videos
            </h3>
            <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto leading-relaxed px-1">
              Tap this area, then choose from your gallery or camera. You can
              select several files at once.
              <span className="mt-2 block text-xs text-muted-foreground/75 hidden sm:block">
                On a computer, you can also drag files into this box.
              </span>
            </p>
            
            <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground mb-2">
              <span className="flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4" />
                Images
              </span>
              <span className="text-border">•</span>
              <span className="flex items-center gap-1.5">
                <Video className="w-4 h-4" />
                Videos
              </span>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              disabled={isUploading}
              className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
              onChange={handleFileInputChange}
            />
          </motion.div>

          {isUploading ? (
            <div className="mt-6 space-y-2" role="status" aria-live="polite">
              <div className="flex items-center justify-between gap-3 text-sm text-foreground/90">
                <span className="font-serif">Uploading…</span>
                <span className="tabular-nums font-medium">{uploadPercent}%</span>
              </div>
              <Progress value={uploadPercent} className="h-2.5 bg-white/15" />
            </div>
          ) : null}

          {status === "success" && statusMessage ? (
            <p
              className="mt-6 flex items-center justify-center gap-2 text-center font-serif text-sm text-emerald-200"
              role="status"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
              {statusMessage}
            </p>
          ) : null}

          {status === "error" && statusMessage ? (
            <p
              className="mt-6 flex items-center justify-center gap-2 text-center font-serif text-sm text-red-200"
              role="alert"
            >
              <XCircle className="h-4 w-4 shrink-0" aria-hidden />
              {statusMessage}
            </p>
          ) : null}

          <div className="mt-6 flex flex-col items-center gap-4">
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                type="button"
                size="lg"
                onClick={openFilePicker}
                disabled={isUploading}
                className="bg-primary hover:bg-primary/92 text-primary-foreground px-8 py-6 text-sm font-semibold shadow-lg shadow-black/15 hover:shadow-xl transition-shadow tracking-[0.15em] uppercase"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    {uploadPercent}%
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5 mr-2" />
                    Choose files
                  </>
                )}
              </Button>
            </motion.div>
            
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Only you can view your uploaded memories.
            </p>
          </div>
        </CardContent>
      </Card>

      <AlertDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          if (isUploading) return
          setConfirmOpen(open)
          if (!open) setPendingFiles([])
        }}
      >
        <AlertDialogContent className="border-white/20 bg-[#3f5035] text-foreground sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-xl font-semibold text-foreground">
              {isUploading ? "Uploading…" : "Upload these files?"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-foreground/80">
              {isUploading
                ? "Please keep this window open until the upload finishes."
                : `Please confirm you want to upload the following ${
                    pendingFiles.length === 1 ? "file" : "files"
                  }.`}
            </AlertDialogDescription>
            {!isUploading ? (
              <ul
                className="max-h-48 divide-y divide-white/10 overflow-y-auto rounded-md border border-white/15 bg-black/15 px-3 py-1 text-left text-sm text-foreground/95"
                aria-label="Selected file names"
              >
                {pendingFiles.map((file) => (
                  <li
                    key={`${file.name}-${file.size}-${file.lastModified}`}
                    className="truncate py-2.5 font-mono text-[0.8125rem]"
                  >
                    {file.name}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-sm text-foreground/90">
                  <span>Progress</span>
                  <span className="tabular-nums font-medium">{uploadPercent}%</span>
                </div>
                <Progress value={uploadPercent} className="h-2.5 bg-white/15" />
              </div>
            )}
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-2">
            <AlertDialogCancel
              disabled={isUploading}
              className="border-white/25 bg-transparent text-foreground hover:bg-white/10"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={isUploading}
              onClick={(e) => {
                e.preventDefault()
                void handleConfirmUpload()
              }}
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {uploadPercent}%
                </>
              ) : (
                "Yes, upload"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  )
}
