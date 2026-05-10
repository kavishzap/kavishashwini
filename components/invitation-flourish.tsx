"use client"

export function InvitationFlourish({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`mx-auto h-5 w-48 text-white/35 sm:h-6 sm:w-56 ${className}`}
      viewBox="0 0 200 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M100 12c-8 0-14-4-18-8-3-3-6-4-10-4-6 0-10 4-12 8M100 12c8 0 14-4 18-8 3-3 6-4 10-4 6 0 10 4 12 8M20 12h8M172 12h8"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeLinecap="round"
      />
      <path
        d="M100 4v16M96 8c2 2 4 2 4 4s-2 2-4 4M104 8c-2 2-4 2-4 4s2 2 4 4"
        stroke="currentColor"
        strokeWidth="0.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
