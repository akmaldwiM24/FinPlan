import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

interface ScrollRevealProps {
  children: ReactNode
  className?: string
  delay?: number
}

export default function ScrollReveal({ children, className = '', delay = 0 }: ScrollRevealProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div className={className}
      initial={reduceMotion ? false : { opacity: 0.85, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: reduceMotion ? 0 : 0.3, delay: reduceMotion ? 0 : delay, ease: 'easeOut' }}>
      {children}
    </motion.div>
  )
}
