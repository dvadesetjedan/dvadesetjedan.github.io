import { ArrowUp } from "lucide-react"
import { useEffect, useRef, useState } from "react"

export function BackToTopButton() {
  const [isVisible, setIsVisible] = useState(false)
  const lastScrollYRef = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const isMobile = window.innerWidth < 768
      const scrollingUp = y < lastScrollYRef.current - 6
      const scrollingDown = y > lastScrollYRef.current + 6

      if (y <= 640) {
        setIsVisible(false)
      } else if (!isMobile) {
        setIsVisible(true)
      } else if (scrollingUp) {
        setIsVisible(true)
      } else if (scrollingDown) {
        setIsVisible(false)
      }

      lastScrollYRef.current = y
    }

    lastScrollYRef.current = window.scrollY
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })

    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    })
    document.getElementById("main-content")?.focus({ preventScroll: true })
  }

  return (
    <button
      aria-label="Natrag na vrh stranice"
      aria-hidden={!isVisible}
      className={`fixed bottom-4 right-4 z-50 inline-flex size-10 items-center justify-center rounded-full bg-card/95 text-foreground shadow-[var(--shadow-border)] backdrop-blur transition-[translate,scale,opacity,color,box-shadow] duration-150 ease-out hover:text-primary-strong hover:shadow-[var(--shadow-border-hover)] active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100 sm:bottom-6 sm:right-6 sm:size-11 print:hidden ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0"
      }`}
      onClick={scrollToTop}
      tabIndex={isVisible ? 0 : -1}
      type="button"
    >
      <ArrowUp className="size-5" />
    </button>
  )
}
