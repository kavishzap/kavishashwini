"use client"

import { motion } from "framer-motion"
import { FloralIcon } from "./floral-decoration"

export function Navbar() {
  return (
    <motion.nav
      className="fixed top-0 left-0 right-0 z-50 bg-background/75 backdrop-blur-md border-b border-white/10"
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-center">
          <motion.div
            className="flex items-center gap-2.5 sm:gap-3"
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            <FloralIcon className="h-8 w-8 sm:h-9 sm:w-9" />
            <span className="font-serif text-base font-medium tracking-wide text-foreground sm:text-lg">
              Kavish and Ashwini
            </span>
          </motion.div>
        </div>
      </div>
    </motion.nav>
  )
}
