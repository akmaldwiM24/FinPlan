import type { ReactNode } from 'react'

interface Props {
  title: string
  description: string
  action?: ReactNode
}

export default function PageIntro({ title, description, action }: Props) {
  return (
    <section className="flex flex-wrap items-end justify-between gap-4 border-b border-ice pb-5 sm:pb-6">
      <div className="min-w-0 max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{description}</p>
      </div>
      {action}
    </section>
  )
}
