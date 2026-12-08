import { ChartNoAxesColumnIncreasing } from 'lucide-react'

export default function Brand() {
  return (
    <span className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-navy">
      <span className="grid size-9 place-items-center rounded-xl bg-navy text-white">
        <ChartNoAxesColumnIncreasing size={19} strokeWidth={2.25} aria-hidden="true" />
      </span>
      FinPlan
    </span>
  )
}
