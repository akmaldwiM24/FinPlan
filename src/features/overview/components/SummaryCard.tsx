
import { useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import type { LucideIcon } from 'lucide-react'

import AnimatedCard from '../../../components/ui/AnimatedCard'
import { formatCurrency } from '../../../utils/formatCurrency'
import { gsap, useGSAP } from '../../../utils/gsap'

interface SummaryCardProps {
  title: string
  amount: number
  description: string
  icon: LucideIcon
  delay?: number
}

export default function SummaryCard({
  title,
  amount,
  description,
  icon: Icon,
  delay = 0,
}: SummaryCardProps) {
  const amountRef = useRef<HTMLSpanElement>(null)
  const reduceMotion = useReducedMotion()

  useGSAP(
    () => {
      const element = amountRef.current

      if (!element) return

      if (reduceMotion) {
        element.textContent = formatCurrency(amount)
        return
      }

      const counter = { value: 0 }

      element.textContent = formatCurrency(0)

      gsap.to(counter, {
        value: amount,
        duration: 1.2,
        delay,
        ease: 'power2.out',
        onUpdate: () => {
          element.textContent = formatCurrency(
            Math.round(counter.value)
          )
        },
      })
    },
    {
      dependencies: [amount, delay, reduceMotion],
      revertOnUpdate: true,
    }
  )

  return (
    <AnimatedCard delay={delay}>

      {/* Icon */}
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ice text-secondary">
        <Icon size={24} strokeWidth={1.8} />
      </div>

      {/* Title */}
      <p className="mt-5 text-sm font-medium text-muted">
        {title}
      </p>

      {/* Animated Amount */}
      <h3 className="mt-2 text-xl font-extrabold tracking-tight text-navy tabular-nums xl:text-2xl">
        <span ref={amountRef} aria-hidden="true">
          {formatCurrency(amount)}
        </span>

        <span className="sr-only">
          {formatCurrency(amount)}
        </span>
      </h3>

      {/* Description */}
      <p className="mt-3 text-xs leading-relaxed text-muted">
        {description}
      </p>

    </AnimatedCard>
  )
}
