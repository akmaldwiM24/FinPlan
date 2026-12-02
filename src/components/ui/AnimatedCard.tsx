
import { motion } from 'motion/react'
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
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay,
        ease: 'easeOut',
      }}
      whileHover={
        hover
          ? {
              y: -4,
              transition: { duration: 0.2, delay: 0 },
            }
          : undefined
      }
      className={`rounded-2xl border border-ice bg-surface p-6 shadow-sm ${className}`}
    >
      {children}
    </motion.div>
  )
}
