
import { useEffect } from 'react'
import { useReducedMotion } from 'motion/react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '../utils/gsap'

import 'lenis/dist/lenis.css'

let lenisInstance: Lenis | null = null

export function scrollToElement(
  element: HTMLElement,
  offset = -100
) {
  if (lenisInstance) {
    lenisInstance.resize()

    lenisInstance.scrollTo(element, {
      offset,
      duration: 1.5,
      easing: (t) =>
        t < 0.5
        ? 4 * t * t * t
        : 1 - Math.pow(-2 * t + 2, 3) / 2,
    })
  } else {
    window.scrollTo({
      top: element.getBoundingClientRect().top
        + window.scrollY
        + offset,
      behavior: 'instant',
    })
  }
}

export default function useSmoothScroll() {
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (reduceMotion) return

    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
      autoRaf: false,
    })

    lenisInstance = lenis

    lenis.on('scroll', ScrollTrigger.update)

    const update = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(update)

    return () => {
      gsap.ticker.remove(update)
      lenis.destroy()
      lenisInstance = null
    }
  }, [reduceMotion])
}
