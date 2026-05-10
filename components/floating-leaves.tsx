"use client"

import { motion } from "framer-motion"

const leaves = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  delay: Math.random() * 5,
  duration: 15 + Math.random() * 10,
  size: 8 + Math.random() * 16,
  opacity: 0.04 + Math.random() * 0.06,
}))

export function FloatingLeaves() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {leaves.map((leaf) => (
        <motion.div
          key={leaf.id}
          className="absolute"
          style={{
            left: `${leaf.x}%`,
            top: -30,
          }}
          animate={{
            y: ["0vh", "110vh"],
            x: [0, Math.sin(leaf.id) * 50, 0],
            rotate: [0, 360],
          }}
          transition={{
            duration: leaf.duration,
            delay: leaf.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <svg
            width={leaf.size}
            height={leaf.size * 1.5}
            viewBox="0 0 24 36"
            fill="none"
            style={{ opacity: leaf.opacity }}
          >
            <path
              d="M12 0C12 0 4 12 4 22C4 28 7.5 36 12 36C16.5 36 20 28 20 22C20 12 12 0 12 0Z"
              fill="rgb(255 255 255 / 0.35)"
            />
            <path
              d="M12 8V32"
              stroke="rgb(255 255 255 / 0.25)"
              strokeWidth="0.5"
              strokeOpacity="0.9"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  )
}
