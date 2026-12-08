import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'

interface Props {
  title: string
  children: ReactNode
}

export default function FeatureDetails({ title, children }: Props) {
  const id = useId()
  const reduceMotion = useReducedMotion()
  const [isOpen, setIsOpen] = useState(false)
  const [hasOpened, setHasOpened] = useState(false)

  return (
    <div className="min-w-0 rounded-2xl border border-ice bg-surface">
      <button type="button" aria-expanded={isOpen} aria-controls={id}
        className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-4 text-left text-sm font-semibold text-primary hover:bg-background focus-visible:outline-2 focus-visible:outline-accent"
        onClick={() => {
          setHasOpened(true)
          setIsOpen(!isOpen)
        }}>
        {title}
        <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: reduceMotion ? 0 : 0.2 }} className="shrink-0">
          <ChevronDown size={18} aria-hidden="true" />
        </motion.span>
      </button>
      <motion.div id={id} initial={false} inert={!isOpen} aria-hidden={!isOpen}
        animate={{ height: isOpen ? 'auto' : 0, overflow: 'hidden', transitionEnd: { overflow: isOpen ? 'visible' : 'hidden' } }}
        transition={{ duration: reduceMotion ? 0 : 0.24, ease: 'easeOut' }}
        >
        {hasOpened && <div className="min-w-0 space-y-5 px-3 pb-4 sm:px-4">{children}</div>}
      </motion.div>
    </div>
  )
}
