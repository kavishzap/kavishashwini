"use client"

import { motion } from "framer-motion"

export function Footer() {
  return (
    <motion.footer
      className="py-8 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.8 }}
    >
      <p className="font-serif text-xs tracking-[0.28em] uppercase text-foreground/75 mb-3">
        With love,
      </p>
      <p className="font-serif text-lg sm:text-xl font-semibold text-foreground tracking-[0.14em] uppercase">
        Kavish &amp; Ashwini
      </p>
    </motion.footer>
  )
}
