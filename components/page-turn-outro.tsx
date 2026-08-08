"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  useMotionTemplate,
} from "framer-motion"
import { ChevronUp } from "lucide-react"
import { InvitationFlourish } from "@/components/invitation-flourish"

const INTRO_IMAGE = "/couple-intro.png"

const softPetals = [
  { left: "12%", delay: 0.4, duration: 10, size: 9, drift: 14 },
  { left: "78%", delay: 1.2, duration: 12, size: 7, drift: -12 },
  { left: "40%", delay: 2.4, duration: 11, size: 8, drift: 10 },
  { left: "90%", delay: 0.8, duration: 13, size: 6, drift: -8 },
]

function isNearBottom(threshold = 12) {
  const scrollBottom = window.scrollY + window.innerHeight
  const docHeight = document.documentElement.scrollHeight
  return scrollBottom >= docHeight - threshold
}

export function PageTurnOutro() {
  const [closed, setClosed] = useState(false)
  const [showCover, setShowCover] = useState(false)
  const [turning, setTurning] = useState(false)
  const progress = useMotionValue(0)
  const touchStartY = useRef<number | null>(null)
  const animating = useRef(false)

  // Page swings in from the right to close over the invitation
  const rotateY = useTransform(progress, [0, 1], [112, 0])
  const scale = useTransform(progress, [0, 1], [0.94, 1])
  const pageOpacity = useTransform(progress, [0, 0.2], [0, 1])
  const shadeOpacity = useTransform(progress, [0, 0.5, 1], [0.45, 0.3, 0.08])
  const contentOpacity = useTransform(progress, [0.35, 0.75], [0, 1])
  const glareX = useTransform(progress, [0, 1], ["80%", "10%"])
  const shadow = useMotionTemplate`-14px 0 42px rgba(0,0,0,${shadeOpacity})`

  const turnTo = useCallback(
    (target: 0 | 1) => {
      if (animating.current) return
      if (target === 1 && closed) return
      if (target === 0 && !showCover) return

      animating.current = true
      setTurning(true)

      if (target === 1) {
        setShowCover(true)
        progress.set(0)
      }

      animate(progress, target, {
        duration: 1.45,
        ease: [0.22, 1, 0.36, 1],
        onComplete: () => {
          if (target === 1) {
            setClosed(true)
          } else {
            setClosed(false)
            setShowCover(false)
          }
          setTurning(false)
          animating.current = false
        },
      })
    },
    [closed, progress, showCover],
  )

  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      if (animating.current) {
        event.preventDefault()
        return
      }

      if (closed || showCover) {
        event.preventDefault()
        if (event.deltaY < -8) turnTo(0)
        return
      }

      if (event.deltaY > 8 && isNearBottom()) {
        event.preventDefault()
        turnTo(1)
      }
    }

    const onTouchStart = (event: TouchEvent) => {
      touchStartY.current = event.touches[0]?.clientY ?? null
    }

    const onTouchMove = (event: TouchEvent) => {
      if (animating.current) {
        event.preventDefault()
        return
      }
      if (touchStartY.current == null) return

      const currentY = event.touches[0]?.clientY ?? touchStartY.current
      const delta = touchStartY.current - currentY

      if (closed || showCover) {
        event.preventDefault()
        if (delta < -24) turnTo(0)
        return
      }

      if (delta > 24 && isNearBottom()) {
        event.preventDefault()
        turnTo(1)
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (animating.current) {
        event.preventDefault()
        return
      }

      if (closed || showCover) {
        if (event.key === "ArrowUp" || event.key === "PageUp" || event.key === "Escape") {
          event.preventDefault()
          turnTo(0)
        }
        return
      }

      if (
        (event.key === "ArrowDown" || event.key === "PageDown") &&
        isNearBottom()
      ) {
        event.preventDefault()
        turnTo(1)
      }
    }

    window.addEventListener("wheel", onWheel, { passive: false })
    window.addEventListener("touchstart", onTouchStart, { passive: true })
    window.addEventListener("touchmove", onTouchMove, { passive: false })
    window.addEventListener("keydown", onKeyDown)

    return () => {
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("touchstart", onTouchStart)
      window.removeEventListener("touchmove", onTouchMove)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [closed, showCover, turnTo])

  useEffect(() => {
    if (!closed && !showCover) {
      document.body.style.overflow = ""
      return
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [closed, showCover])

  return (
    <>
      {/* Hint that another page awaits at the end */}
      <motion.p
        className="pb-6 text-center font-serif text-[0.65rem] tracking-[0.35em] text-foreground/45 uppercase"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.8 }}
      >
        Keep scrolling
      </motion.p>

      {showCover ? (
        <div
          className="fixed inset-0 z-[70]"
          style={{ perspective: "1400px", perspectiveOrigin: "50% 45%" }}
          aria-label="Thank you closing page"
        >
          <motion.div
            className="absolute inset-0 origin-right will-change-transform"
            style={{
              rotateY,
              scale,
              opacity: pageOpacity,
              transformStyle: "preserve-3d",
              boxShadow: shadow,
              WebkitBackfaceVisibility: "hidden",
              backfaceVisibility: "hidden",
            }}
            onClick={() => turnTo(0)}
          >
            <div className="relative flex h-full w-full flex-col overflow-hidden bg-background px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8">
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
                {softPetals.map((petal, index) => (
                  <motion.span
                    key={index}
                    className="absolute top-[-8%] bg-white/25"
                    style={{
                      left: petal.left,
                      width: petal.size,
                      height: petal.size * 1.35,
                      borderRadius: "60% 40% 55% 45%",
                    }}
                    animate={{
                      y: ["0vh", "115vh"],
                      x: [0, petal.drift, 0],
                      rotate: [0, 140, 280],
                      opacity: [0, 0.4, 0.3, 0],
                    }}
                    transition={{
                      duration: petal.duration,
                      delay: petal.delay,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  />
                ))}
              </div>

              <motion.div
                className="pointer-events-none absolute -left-10 top-1/3 h-44 w-44 rounded-full bg-white/5 blur-3xl"
                animate={{ opacity: [0.2, 0.45, 0.2] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
                aria-hidden
              />

              <motion.div
                className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center gap-5 text-center"
                style={{ opacity: contentOpacity }}
              >
                <motion.p
                  className="font-serif text-[0.65rem] tracking-[0.5em] text-foreground/65 uppercase"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.7 }}
                >
                  With all our hearts
                </motion.p>

                <motion.h2
                  className="font-serif text-[clamp(2rem,9vw,3.25rem)] leading-none font-medium tracking-[0.18em] text-foreground uppercase"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45, duration: 0.8 }}
                >
                  Thank you
                </motion.h2>

                <motion.p
                  className="font-serif text-sm tracking-[0.28em] text-foreground/85 uppercase sm:text-base"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.55, duration: 0.75 }}
                >
                  For attending
                </motion.p>

                <InvitationFlourish />

                <motion.div
                  className="relative mx-auto h-48 w-40 sm:h-56 sm:w-48"
                  animate={turning ? undefined : { y: [0, -6, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Image
                    src={INTRO_IMAGE}
                    alt=""
                    fill
                    sizes="12rem"
                    className="object-contain object-center drop-shadow-[0_14px_30px_rgba(0,0,0,0.25)]"
                    draggable={false}
                  />
                </motion.div>

                <motion.p
                  className="max-w-[18rem] font-serif text-[0.75rem] leading-relaxed tracking-[0.14em] text-foreground/75 uppercase sm:max-w-sm sm:text-[0.8125rem]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7, duration: 0.9 }}
                >
                  Your presence made our celebration complete. We are so grateful
                  you shared this day with us.
                </motion.p>

                <motion.p
                  className="font-serif text-lg tracking-[0.2em] text-foreground uppercase sm:text-xl"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.85, duration: 0.7 }}
                >
                  Kavish &amp; Ashwini
                </motion.p>
              </motion.div>

              <motion.div
                className="relative z-10 flex shrink-0 flex-col items-center gap-1 pb-3 text-foreground/70"
                style={{ opacity: contentOpacity }}
                animate={turning ? { opacity: 0 } : { y: [0, -5, 0] }}
                transition={
                  turning
                    ? { duration: 0.2 }
                    : { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
                }
              >
                <ChevronUp className="h-5 w-5" aria-hidden />
                <span className="font-serif text-[0.65rem] tracking-[0.35em] uppercase">
                  Scroll to return
                </span>
              </motion.div>

              <motion.div
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-l from-transparent via-white/10 to-transparent"
                style={{ left: glareX, opacity: shadeOpacity }}
                aria-hidden
              />
            </div>
          </motion.div>
        </div>
      ) : null}
    </>
  )
}
