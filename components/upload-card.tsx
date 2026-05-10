"use client"

import { useState, useRef } from "react"
import { motion } from "framer-motion"
import Image from "next/image"
import { Upload, Image as ImageIcon, Video } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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

export function UploadCard() {
  const [isDragging, setIsDragging] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingFiles, setPendingFiles] = useState<File[]>([])
  const [ackMessage, setAckMessage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const openFilePicker = () => fileInputRef.current?.click()

  function queueFilesForConfirm(files: File[], opts?: { strictMedia?: boolean }) {
    const strict = opts?.strictMedia ?? false
    const media = files.filter(isImageOrVideo)
    // From the file picker, `accept` already limits types; some mobile OSes omit MIME — keep all.
    const next = media.length > 0 ? media : strict ? [] : files
    if (!next.length) return
    setPendingFiles(next)
    setConfirmOpen(true)
    setAckMessage(null)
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

  function handleConfirmUpload() {
    const chosen = pendingFiles.slice()
    if (chosen.length) {
      setAckMessage(
        `Thank you — ${chosen.length} file${chosen.length === 1 ? "" : "s"} ready to upload.`,
      )
      // Hook for real upload: FormData / API here using `chosen`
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
              className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
              onChange={handleFileInputChange}
            />
          </motion.div>
          
          {ackMessage ? (
            <p
              className="mt-6 text-center font-serif text-sm text-foreground/90"
              role="status"
            >
              {ackMessage}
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
                className="bg-primary hover:bg-primary/92 text-primary-foreground px-8 py-6 text-sm font-semibold shadow-lg shadow-black/15 hover:shadow-xl transition-shadow tracking-[0.15em] uppercase"
              >
                <Upload className="w-5 h-5 mr-2" />
                Choose files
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
          setConfirmOpen(open)
          if (!open) setPendingFiles([])
        }}
      >
        <AlertDialogContent className="border-white/20 bg-[#3f5035] text-foreground sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-xl font-semibold text-foreground">
              Upload these files?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-foreground/80">
              Please confirm you want to upload the following{" "}
              {pendingFiles.length === 1 ? "file" : "files"}.
            </AlertDialogDescription>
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
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-2">
            <AlertDialogCancel className="border-white/25 bg-transparent text-foreground hover:bg-white/10">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={handleConfirmUpload}
            >
              Yes, upload
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  )
}
