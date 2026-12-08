import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface Props {
  label: string
  children: ReactNode
  className?: string
  stickyFirst?: boolean
}

export default function ScrollableTable({ label, children, className = '', stickyFirst = false }: Props) {
  const { t } = useTranslation()
  const viewport = useRef<HTMLDivElement>(null)
  const [overflow, setOverflow] = useState(false)

  useEffect(() => {
    const element = viewport.current
    const table = element?.querySelector('table')
    if (!element || !table) return
    function update() {
      if (element) setOverflow(element.scrollWidth > element.clientWidth + 1)
    }

    const observer = new ResizeObserver(update)
    observer.observe(element)
    observer.observe(table)
    update()
    return () => observer.disconnect()
  }, [])

  return (
    <div className={`min-w-0 max-w-full ${className}`}>
      <div ref={viewport} data-scroll-table role="region" aria-label={label} tabIndex={overflow ? 0 : undefined}
        className={`relative isolate min-w-0 max-w-full overflow-x-auto overscroll-x-contain rounded-xl focus-visible:outline-2 focus-visible:outline-accent ${
          stickyFirst ? 'responsive-table-columns' : ''
        } ${stickyFirst && overflow ? 'sticky-table-column' : ''
        }`}>
        {children}
      </div>
      {overflow && <p className="mt-2 flex items-center gap-2 text-xs text-muted">
        <ArrowLeftRight size={15} aria-hidden="true" className="shrink-0" />
        {t('Scroll sideways to see all columns.')}
      </p>}
    </div>
  )
}
