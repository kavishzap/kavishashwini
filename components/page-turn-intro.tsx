"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import Image from "next/image"
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  useMotionTemplate,
} from "framer-motion"
import { ChevronDown } from "lucide-react"
import { InvitationFlourish } from "@/components/invitation-flourish"

const INTRO_IMAGE = "/couple-intro.png"

const softPetals = [
  { left: "8%", delay: 0, duration: 9, size: 10, drift: 18 },
  { left: "22%", delay: 1.4, duration: 11, size: 7, drift: -14 },
  { left: "70%", delay: 0.6, duration: 10, size: 9, drift: 12 },
  { left: "86%", delay: 2.1, duration: 12, size: 6, drift: -10 },
  { left: "48%", delay: 3.2, duration: 13, size: 8, drift: 8 },
]

export function PageTurnIntro({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [showCover, setShowCover] = useState(true)
  const [turning, setTurning] = useState(false)
  const progress = useMotionValue(0)
  const touchStartY = useRef<number | null>(null)
  const animating = useRef(false)

  const rotateY = useTransform(progress, [0, 1], [0, -118])
  const scale = useTransform(progress, [0, 1], [1, 0.92])
  const pageOpacity = useTransform(progress, [0.6, 1], [1, 0])
  const shadeOpacity = useTransform(progress, [0, 0.4, 1], [0, 0.35, 0.5])
  const hintOpacity = useTransform(progress, [0, 0.12], [1, 0])
  const glareX = useTransform(progress, [0, 1], ["0%", "75%"])
  const shadow = useMotionTemplate`14px 0 42px rgba(0,0,0,${shadeOpacity})`

  const turnTo = useCallback(
    (target: 0 | 1) => {
      if (animating.current) return
      if (target === 1 && open) return
      if (target === 0 && showCover && progress.get() <= 0.01) return

      animating.current = true
      setTurning(true)

      if (target === 0) {
        setShowCover(true)
        setOpen(false)
        progress.set(1)
      }

      animate(progress, target, {
        duration: 1.45,
        ease: [0.22, 1, 0.36, 1],
        onComplete: () => {
          if (target === 1) {
            setOpen(true)
            setShowCover(false)
          }
          setTurning(false)
          animating.current = false
        },
      })
    },
    [open, progress, showCover],
  )

  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      if (animating.current) {
        event.preventDefault()
        return
      }

      if (!open) {
        event.preventDefault()
        if (event.deltaY > 8) turnTo(1)
        return
      }

      if (event.deltaY < -8 && window.scrollY <= 2) {
        event.preventDefault()
        turnTo(0)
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

      if (!open) {
        event.preventDefault()
        if (delta > 24) turnTo(1)
        return
      }

      if (delta < -24 && window.scrollY <= 2) {
        event.preventDefault()
        turnTo(0)
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (animating.current) {
        event.preventDefault()
        return
      }

      if (!open) {
        if (
          event.key === "ArrowDown" ||
          event.key === "PageDown" ||
          event.key === " " ||
          event.key === "Enter"
        ) {
          event.preventDefault()
          turnTo(1)
        }
        return
      }

      if (event.key === "ArrowUp" && window.scrollY <= 2) {
        event.preventDefault()
        turnTo(0)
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
  }, [open, turnTo])

  useEffect(() => {
    if (open) {
      document.body.style.overflow = ""
      return
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  return (
    <>
      <div className="relative z-0">{children}</div>

      {showCover ? (
        <div
          className="fixed inset-0 z-[60]"
          style={{ perspective: "1400px", perspectiveOrigin: "50% 45%" }}
          aria-label="Invitation cover"
        >
          <motion.div
            className="absolute inset-0 origin-left will-change-transform"
            style={{
              rotateY,
              scale,
              opacity: pageOpacity,
              transformStyle: "preserve-3d",
              boxShadow: shadow,
              WebkitBackfaceVisibility: "hidden",
              backfaceVisibility: "hidden",
            }}
            onClick={() => turnTo(1)}
          >
            <div className="relative flex h-full w-full flex-col overflow-hidden bg-background px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8">
              {/* Soft floating petals */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
                {softPetals.map((petal, index) => (
                  <motion.span
                    key={index}
                    className="absolute top-[-8%] rounded-full bg-white/25"
                    style={{
                      left: petal.left,
                      width: petal.size,
                      height: petal.size * 1.35,
                      borderRadius: "60% 40% 55% 45%",
                    }}
                    animate={{
                      y: ["0vh", "115vh"],
                      x: [0, petal.drift, 0],
                      rotate: [0, 120, 240],
                      opacity: [0, 0.45, 0.35, 0],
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

              {/* Soft side glows */}
              <motion.div
                className="pointer-events-none absolute -left-16 top-1/4 h-48 w-48 rounded-full bg-white/5 blur-3xl"
                animate={{ opacity: [0.25, 0.5, 0.25], scale: [1, 1.08, 1] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                aria-hidden
              />
              <motion.div
                className="pointer-events-none absolute -right-16 bottom-1/4 h-52 w-52 rounded-full bg-white/5 blur-3xl"
                animate={{ opacity: [0.2, 0.45, 0.2], scale: [1.05, 1, 1.05] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                aria-hidden
              />

              <motion.div
                className="relative z-10 flex shrink-0 flex-col items-center gap-2 pt-3 text-center"
                style={{ opacity: hintOpacity }}
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              >
                <motion.p
                  className="font-serif text-[0.65rem] tracking-[0.5em] text-foreground/65 uppercase sm:text-xs"
                  initial={{ opacity: 0, letterSpacing: "0.7em" }}
                  animate={{ opacity: 1, letterSpacing: "0.5em" }}
                  transition={{ duration: 1.1, delay: 0.15 }}
                >
                  Together with their families
                </motion.p>

                <motion.div
                  className="flex items-center gap-3"
                  initial={{ opacity: 0, scaleX: 0.6 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.25 }}
                >
                  <span className="h-px w-8 bg-gradient-to-r from-transparent to-white/35" />
                  <span className="font-serif text-[0.7rem] tracking-[0.35em] text-foreground/80 uppercase">
                    Celebrate
                  </span>
                  <span className="h-px w-8 bg-gradient-to-l from-transparent to-white/35" />
                </motion.div>

                <motion.h1
                  className="font-serif text-[1.65rem] leading-tight font-medium tracking-[0.22em] text-foreground uppercase sm:text-3xl sm:tracking-[0.28em]"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 0.35 }}
                >
                  Kavish
                  <motion.span
                    className="mx-2 inline-block font-light tracking-normal text-foreground/70"
                    animate={{ opacity: [0.55, 1, 0.55], scale: [0.96, 1, 0.96] }}
                    transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                  >
                    &amp;
                  </motion.span>
                  Ashwini
                </motion.h1>

                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.5 }}
                >
                  <InvitationFlourish className="mb-0" />
                </motion.div>

                <motion.p
                  className="max-w-[16rem] font-serif text-[0.7rem] leading-relaxed tracking-[0.18em] text-foreground/70 uppercase sm:max-w-xs sm:text-xs"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1, delay: 0.65 }}
                >
                  An evening of love, laughter &amp; forever beginnings
                </motion.p>
              </motion.div>

              <div className="relative z-10 mx-auto min-h-0 w-full max-w-md flex-1">
                <motion.div
                  className="absolute inset-0"
                  initial={{ opacity: 0, y: 28, scale: 0.96 }}
                  animate={
                    turning
                      ? { opacity: 1, y: 0, scale: 1 }
                      : {
                          opacity: 1,
                          y: [0, -8, 0],
                          scale: 1,
                        }
                  }
                  transition={
                    turning
                      ? { duration: 0.2 }
                      : {
                          opacity: { duration: 1.1, delay: 0.2 },
                          y: {
                            duration: 5.5,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: 1.2,
                          },
                          scale: { duration: 1.1, delay: 0.2 },
                        }
                  }
                >
                  <Image
                    src={INTRO_IMAGE}
                    alt="Kavish and Ashwini"
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 28rem"
                    className="object-contain object-center drop-shadow-[0_18px_40px_rgba(0,0,0,0.28)]"
                    draggable={false}
                  />
                </motion.div>

                <motion.div
                  className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                  style={{ left: glareX, opacity: shadeOpacity }}
                  aria-hidden
                />
              </div>

              <motion.div
                className="relative z-10 flex shrink-0 flex-col items-center gap-2 pb-2 pt-2 text-foreground/80"
                style={{ opacity: hintOpacity }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.85 }}
              >
                <div className="mb-1 flex items-center gap-2">
                  <span className="h-px w-6 bg-white/25" />
                  <span className="font-serif text-[0.6rem] tracking-[0.4em] text-foreground/55 uppercase">
                    Open invitation
                  </span>
                  <span className="h-px w-6 bg-white/25" />
                </div>

                <motion.div
                  className="flex flex-col items-center gap-1"
                  animate={turning ? { opacity: 0 } : { y: [0, 6, 0] }}
                  transition={
                    turning
                      ? { duration: 0.25 }
                      : { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
                  }
                >
                  <span className="font-serif text-[0.65rem] tracking-[0.35em] uppercase">
                    Scroll to open
                  </span>
                  <ChevronDown className="h-5 w-5" aria-hidden />
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </>
  )
}
