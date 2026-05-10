"use client"

import { motion } from "framer-motion"
import Image from "next/image"

export const FLOWER_IMAGE_SRC = "/flower.png"

interface FloralDecorationProps {
  className?: string
  size?: "sm" | "md" | "lg"
}

const sizeClasses = {
  sm: "w-16 h-16",
  md: "w-24 h-24",
  lg: "w-32 h-32",
} as const

const sizePixels = {
  sm: 64,
  md: 96,
  lg: 128,
} as const

export function FloralDecoration({ className = "", size = "md" }: FloralDecorationProps) {
  const px = sizePixels[size]

  return (
    <motion.div
      className={`relative ${sizeClasses[size]} ${className}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      <Image
        src={FLOWER_IMAGE_SRC}
        alt=""
        width={px}
        height={px}
        sizes={`${px}px`}
        className="pointer-events-none h-full w-full select-none object-contain object-center"
        priority={size === "lg"}
        draggable={false}
      />
    </motion.div>
  )
}

export function FloralIcon({ className = "" }: { className?: string }) {
  return (
    <Image
      src={FLOWER_IMAGE_SRC}
      alt=""
      width={32}
      height={32}
      className={`shrink-0 object-contain ${className}`}
      draggable={false}
    />
  )
}
