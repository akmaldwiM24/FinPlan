import type { LucideIcon } from 'lucide-react'

import AnimatedCard from '../../../components/ui/AnimatedCard'
import AnimatedAmount from '../../../components/ui/AnimatedAmount'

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
        <AnimatedAmount amount={amount} delay={delay} />
      </h3>

      {/* Description */}
      <p className="mt-3 text-xs leading-relaxed text-muted">
        {description}
      </p>

    </AnimatedCard>
  )
}
