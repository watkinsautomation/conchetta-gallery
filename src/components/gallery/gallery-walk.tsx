'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { useMotion } from '../motion'

/**
 * The scroll timeline for the gallery walk. Native scrolling stays in charge
 * (scrollbar, back button, find-in-page and deep links all work); GSAP reads
 * the scroll position. Lenis only smooths the wheel. Nothing here runs in the
 * calm editor or for visitors who ask for reduced motion.
 */
export function GalleryWalk({ children }: { children: ReactNode }) {
  const { moving } = useMotion()
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!moving || !el) return
    let cancelled = false
    let cleanup = () => {}

    ;(async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('lenis'),
      ])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)

      const lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
      lenis.on('scroll', ScrollTrigger.update)
      const tick = (time: number) => lenis.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)

      el.dataset.walk = 'on'
      const mm = gsap.matchMedia()
      const ctx = gsap.context(() => {
        // Arrival: as visitors step in, the light narrows and the piece settles back.
        const arrival = el.querySelector<HTMLElement>('[data-room="arrival"]')
        if (arrival) {
          gsap.to(arrival.querySelector('[data-arrival-piece]'), {
            yPercent: 8,
            scale: 0.94,
            ease: 'none',
            scrollTrigger: { trigger: arrival, start: 'top top', end: 'bottom top', scrub: true },
          })
          gsap.to(arrival.querySelector('[data-arrival-text]'), {
            yPercent: -12,
            opacity: 0.2,
            ease: 'none',
            scrollTrigger: { trigger: arrival, start: 'top top', end: 'bottom top', scrub: true },
          })
        }

        el.querySelectorAll<HTMLElement>('[data-hscroll]').forEach((section) => {
          // The walls slide apart as the room comes up.
          const left = section.querySelector('[data-door="left"]')
          const right = section.querySelector('[data-door="right"]')
          if (left && right) {
            gsap.fromTo(left, { xPercent: 0 }, { xPercent: -101, ease: 'power1.inOut', scrollTrigger: { trigger: section, start: 'top 90%', end: 'top 10%', scrub: true } })
            gsap.fromTo(right, { xPercent: 0 }, { xPercent: 101, ease: 'power1.inOut', scrollTrigger: { trigger: section, start: 'top 90%', end: 'top 10%', scrub: true } })
          }
        })

        // On wide screens, scrolling down walks along the wall of works.
        mm.add('(min-width: 900px)', () => {
          el.querySelectorAll<HTMLElement>('[data-hscroll]').forEach((section) => {
            const track = section.querySelector<HTMLElement>('[data-track]')
            if (!track) return
            const distance = () => Math.max(0, track.scrollWidth - window.innerWidth)
            gsap.to(track, {
              x: () => -distance(),
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: () => `+=${distance()}`,
                pin: true,
                scrub: 0.6,
                invalidateOnRefresh: true,
                anticipatePin: 1,
              },
            })
          })
        })
      }, el)

      // Deep links to a room still land in the right place.
      if (window.location.hash) {
        const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
        if (target) requestAnimationFrame(() => target.scrollIntoView())
      }

      cleanup = () => {
        mm.revert()
        ctx.revert()
        gsap.ticker.remove(tick)
        lenis.destroy()
        delete el.dataset.walk
      }
    })()

    return () => {
      cancelled = true
      cleanup()
    }
  }, [moving])

  return (
    <div ref={root} data-walk="off">
      {children}
    </div>
  )
}
