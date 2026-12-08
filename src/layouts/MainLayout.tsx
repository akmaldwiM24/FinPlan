import { Suspense, useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'

import Header from '../components/common/Header'

export default function MainLayout() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const reduceMotion = useReducedMotion()
  const mainRef = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)

  useLayoutEffect(() => {
    if (pathname === previousPath.current) return
    previousPath.current = pathname
    window.scrollTo({ top: 0, behavior: 'instant' })
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <>
      <button type="button" onClick={() => mainRef.current?.focus()}
        className="sr-only z-50 rounded-lg bg-surface px-4 py-2 text-sm font-bold text-primary focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        {t('Skip to content')}
      </button>
      <Header />
      <motion.main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        key={pathname}
        initial={reduceMotion ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="mx-auto min-w-0 max-w-[80rem] px-4 pt-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] outline-none sm:px-7 sm:pt-9 lg:pb-12"
      >
        <Suspense fallback={<p className="p-4 text-sm text-muted" role="status">{t('Loading page')}</p>}>
          <Outlet />
        </Suspense>
      </motion.main>
    </>
  )
}
