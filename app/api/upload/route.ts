import { randomUUID } from "crypto"
import { PutObjectCommand } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { NextResponse } from "next/server"
import { getR2Client, getR2Config } from "@/lib/r2"

const MAX_BYTES = 500 * 1024 * 1024 // 500 MB — wedding videos can be large
const PRESIGN_EXPIRES_IN = 60 * 15 // 15 minutes

function isAllowedMediaType(type: string) {
  return type.startsWith("image/") || type.startsWith("video/")
}

function extensionFromName(name: string) {
  const match = /\.([a-z0-9]+)$/i.exec(name)
  return match?.[1]?.toLowerCase() ?? "bin"
}

function sanitizeFileName(name: string) {
  return name.replace(/[^\w.\-()+ ]+/g, "_").slice(0, 120)
}

type FileMeta = {
  name: string
  type: string
  size: number
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { files?: FileMeta[] }
    const files = body.files

    if (!Array.isArray(files) || files.length === 0) {
      return NextResponse.json({ error: "No files provided." }, { status: 400 })
    }

    if (files.length > 30) {
      return NextResponse.json(
        { error: "Too many files in one request (max 30)." },
        { status: 400 },
      )
    }

    for (const file of files) {
      if (!file?.name || !file?.type || !Number.isFinite(file.size)) {
        return NextResponse.json({ error: "Invalid file metadata." }, { status: 400 })
      }
      if (!isAllowedMediaType(file.type)) {
        return NextResponse.json(
          { error: `Unsupported type: ${file.type}. Only images and videos are allowed.` },
          { status: 400 },
        )
      }
      if (file.size <= 0 || file.size > MAX_BYTES) {
        return NextResponse.json(
          {
            error: `File too large or empty: ${file.name}. Max size is ${MAX_BYTES / (1024 * 1024)} MB.`,
          },
          { status: 400 },
        )
      }
    }

    const { bucketName, publicBaseUrl } = getR2Config()
    const r2 = getR2Client()
    const dateFolder = new Date().toISOString().slice(0, 10)

    const uploads = await Promise.all(
      files.map(async (file) => {
        const ext = extensionFromName(file.name)
        const key = `wedding/${dateFolder}/${randomUUID()}.${ext}`
        const originalName = sanitizeFileName(file.name)

        const command = new PutObjectCommand({
          Bucket: bucketName,
          Key: key,
          ContentType: file.type,
          ContentLength: file.size,
          Metadata: {
            "original-name": originalName,
          },
        })

        const uploadUrl = await getSignedUrl(r2, command, {
          expiresIn: PRESIGN_EXPIRES_IN,
        })

        return {
          key,
          uploadUrl,
          contentType: file.type,
          publicUrl: publicBaseUrl ? `${publicBaseUrl}/${key}` : null,
        }
      }),
    )

    return NextResponse.json({ uploads })
  } catch (error) {
    console.error("Upload presign failed:", error)
    const message =
      error instanceof Error ? error.message : "Failed to prepare upload."
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
