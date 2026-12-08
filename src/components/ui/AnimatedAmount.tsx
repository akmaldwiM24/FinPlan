import { useLayoutEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { animate } from 'animejs/animation'
import { formatCurrency } from '../../utils/formatCurrency'

export default function AnimatedAmount({ amount, delay = 0 }: { amount: number; delay?: number }) {
  const elementRef = useRef<HTMLSpanElement>(null)
  const displayed = useRef(amount)
  const reduceMotion = useReducedMotion()

  useLayoutEffect(() => {
    const element = elementRef.current
    if (!element) return

    const render = (value: number) => {
      displayed.current = value
      element.textContent = formatCurrency(Math.round(value))
    }

    if (reduceMotion || displayed.current === amount) {
      render(amount)
      return
    }

    const counter = { value: displayed.current }
    render(counter.value)
    const animation = animate(counter, {
      value: amount,
      duration: 420,
      delay: delay * 1000,
      ease: 'outQuad',
      onRender: () => render(counter.value),
      onComplete: () => render(amount),
    })
    return () => { animation.cancel() }
  }, [amount, delay, reduceMotion])

  return <>
    <span ref={elementRef} aria-hidden="true">{formatCurrency(amount)}</span>
    <span className="sr-only">{formatCurrency(amount)}</span>
  </>
}
