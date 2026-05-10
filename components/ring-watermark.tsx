"use client"

export function RingWatermark() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 flex items-end justify-center overflow-hidden pb-[14vh] sm:pb-[20vh]"
      aria-hidden
    >
      <svg
        className="w-[min(92vw,28rem)] text-white opacity-[0.11]"
        viewBox="0 0 280 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <ellipse
          cx="118"
          cy="100"
          rx="72"
          ry="78"
          stroke="currentColor"
          strokeWidth="1.2"
          transform="rotate(-18 118 100)"
        />
        <ellipse
          cx="162"
          cy="100"
          rx="72"
          ry="78"
          stroke="currentColor"
          strokeWidth="1.2"
          transform="rotate(18 162 100)"
        />
      </svg>
    </div>
  )
}
