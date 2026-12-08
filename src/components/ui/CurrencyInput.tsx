import { useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

interface Props {
  value: number | string
  onValueChange: (digits: string) => void
  min?: number
  max?: number
  required?: boolean
  readOnly?: boolean
  placeholder?: string
  className?: string
}

export function CurrencyInput({ value, onValueChange, min = 0, max, ...props }: Props) {
  const { i18n } = useTranslation()
  const english = i18n.language.startsWith('en')
  const separator = english ? ',' : '.'
  const format = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, separator)
  const ref = useRef<HTMLInputElement>(null)
  const display = format(String(value))

  useLayoutEffect(() => {
    const outside = value !== '' && (Number(value) < min || (max !== undefined && Number(value) > max))
    ref.current?.setCustomValidity(outside
      ? english ? 'Enter an amount within the allowed range.' : 'Masukkan nominal dalam batas yang diizinkan.'
      : '')
  }, [value, min, max, english])

  return <input {...props} ref={ref} type="text" inputMode="numeric" value={display}
    placeholder={props.placeholder?.replace(/\d+/g, format)}
    onChange={({ currentTarget: input }) => {
      const text = input.value
      if (![...text].every(char => /\d/.test(char) || char === separator)) return
      const digits = text.split(separator).join('')
      if (digits && !Number.isSafeInteger(Number(digits))) return
      const digitsAfter = text.slice(input.selectionStart ?? text.length).replace(/\D/g, '').length
      onValueChange(digits.replace(/^0+(?=\d)/, ''))
      queueMicrotask(() => {
        if (document.activeElement !== input) return
        let caret = input.value.length
        let remaining = digitsAfter
        while (caret > 0 && remaining > 0) {
          if (/\d/.test(input.value[--caret])) remaining--
        }
        input.setSelectionRange(caret, caret)
      })
    }}
  />
}
