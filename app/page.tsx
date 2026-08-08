"use client"

import { motion } from "framer-motion"
import { Navbar } from "@/components/navbar"
import { FloatingLeaves } from "@/components/floating-leaves"
import { FloralDecoration } from "@/components/floral-decoration"
import { UploadCard } from "@/components/upload-card"
import { Footer } from "@/components/footer"
import { RingWatermark } from "@/components/ring-watermark"
import { InvitationFlourish } from "@/components/invitation-flourish"
import { PageTurnIntro } from "@/components/page-turn-intro"
import { PageTurnOutro } from "@/components/page-turn-outro"

export default function WeddingUploadPage() {
  return (
    <PageTurnIntro>
      <div className="min-h-screen bg-background relative overflow-hidden">
        <FloatingLeaves />

        <Navbar />

        <main className="relative z-10 min-h-[70vh] pt-24 pb-12 px-4 sm:px-6 lg:px-8">
          <RingWatermark />
          <div className="relative z-10 max-w-2xl mx-auto">
            <motion.div
              className="text-center mb-12 sm:mb-14"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              <div className="flex justify-center mb-6 sm:mb-8">
                <FloralDecoration size="lg" />
              </div>

              <motion.p
                className="font-serif text-[clamp(2.5rem,8vw,3.75rem)] leading-none font-medium text-foreground tracking-[0.2em] uppercase mb-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                Welcome
              </motion.p>

              <motion.p
                className="font-serif text-sm sm:text-base tracking-[0.35em] uppercase text-foreground/90 mb-6"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.18 }}
              >
                And thank you!
              </motion.p>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.25 }}
              >
                <InvitationFlourish className="mb-8" />
              </motion.div>

              <motion.p
                className="font-serif text-[0.8125rem] sm:text-sm leading-relaxed text-foreground/85 tracking-[0.12em] uppercase max-w-md mx-auto mb-10 px-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                Your presence meant the world to us. We would be honoured if you
                would share your photos and videos from our celebration.
              </motion.p>

              <motion.p
                className="font-serif text-xl sm:text-2xl font-semibold text-foreground tracking-[0.18em] uppercase mb-8"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.38 }}
              >
                Kavish &amp; Ashwini
              </motion.p>

              <motion.div
                className="flex items-center justify-center gap-3"
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.45 }}
              >
                <div className="h-px w-14 sm:w-20 bg-gradient-to-r from-transparent to-white/25" />
                <div className="h-1 w-1 rounded-full bg-white/35" />
                <div className="h-px w-14 sm:w-20 bg-gradient-to-l from-transparent to-white/25" />
              </motion.div>
            </motion.div>

            <UploadCard />

            <div className="flex justify-center mt-10 mb-2">
              <FloralDecoration size="md" />
            </div>

            <Footer />
            <PageTurnOutro />
          </div>
        </main>

        <div className="fixed bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[#3f5035]/85 to-transparent pointer-events-none z-40" />
      </div>
    </PageTurnIntro>
  )
}
