
import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

interface AnimatedCardProps {
  children: ReactNode
  className?: string
  delay?: number
  hover?: boolean
}

export default function AnimatedCard({
  children,
  className = '',
  delay = 0,
  hover = true,
}: AnimatedCardProps) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0.88, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.28,
        delay: reduceMotion ? 0 : delay,
        ease: 'easeOut',
      }}
      whileHover={
        hover && !reduceMotion
          ? {
              y: -2,
              transition: { duration: 0.2, delay: 0 },
            }
          : undefined
      }
      className={`min-w-0 rounded-2xl border border-ice bg-surface p-4 shadow-sm sm:p-6 ${className}`}
    >
      {children}
    </motion.div>
  )
}
