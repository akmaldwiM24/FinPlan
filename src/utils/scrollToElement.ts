import { useSettingsStore } from '../stores/useSettingsStore'

export function scrollToElement(element: HTMLElement, offset: number) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({
    top: element.getBoundingClientRect().top + window.scrollY + offset,
    behavior: reduceMotion || !useSettingsStore.getState().smoothScroll ? 'instant' : 'smooth',
  })
}
