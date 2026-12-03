
import { useRef } from 'react'
import type { ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'

import { gsap, useGSAP } from '../../utils/gsap'

interface ScrollRevealProps {
  children: ReactNode
  className?: string
  delay?: number
}

export default function ScrollReveal({
  children,
  className = '',
  delay = 0,
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  useGSAP(
    () => {
      const element = containerRef.current

      if (!element || reduceMotion) return

      gsap.fromTo(
        element,
        {
          opacity: 0,
          y: 30,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          delay,
          ease: 'power2.out',
          clearProps: 'opacity,transform',

          scrollTrigger: {
            trigger: element,
            start: 'top 95%',
            once: true,
          },
        }
      )
    },
    {
      scope: containerRef,
      dependencies: [delay, reduceMotion],
      revertOnUpdate: true,
    }
  )

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  )
}
