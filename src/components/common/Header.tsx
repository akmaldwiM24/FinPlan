import { useTranslation } from 'react-i18next'

import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ChevronRight, Menu, X } from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'
import {
  useSettingsStore,
  getProfileInitials,
} from '../../stores/useSettingsStore'

import {
  navigationItems,
  settingsItem,
} from '../../constants/navigation'

const allNavigationItems = [
  ...navigationItems,
  settingsItem,
]

export default function Header() {
  const { t } = useTranslation()

    const profile = useSettingsStore(
  (state) => state.profile
)

const initials = getProfileInitials(profile)
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const currentPage =
    allNavigationItems.find(
      (item) => item.path === location.pathname
    )?.label ?? 'Overview'

  return (
    <header className="sticky top-0 z-30 border-b border-ice bg-surface/95 backdrop-blur-md">

      <div className="flex min-h-20 items-center justify-between gap-4 px-4 md:px-6 lg:px-8">

        {/* Left Section */}
        <div className="flex min-w-0 items-center gap-4">

          {/* Mobile Menu Button */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsMenuOpen((previous) => !previous)}
            aria-label={isMenuOpen ? t("Close menu") : t("Open menu")}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            className="shrink-0 rounded-xl bg-ice p-2.5 text-primary lg:hidden"
          >
            {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </motion.button>

          {/* Page Information */}
          <div className="min-w-0">

            <div className="hidden items-center gap-1 text-xs text-muted sm:flex">
              <span>{t("Workspace")}</span>
              <ChevronRight size={14} />
              <span>{t(currentPage)}</span>
            </div>

            <motion.h2
              key={t(currentPage)}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="truncate text-lg font-bold text-navy sm:mt-1 sm:text-xl"
            >
              {t(currentPage)}
            </motion.h2>

          </div>
        </div>

        {/* Right Section */}
        <div className="flex shrink-0 items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-ice font-bold text-primary">
            {initials}
          </div>

          <div className="hidden max-w-48 sm:block">
            <p className="truncate text-sm font-semibold text-navy">
              {profile.displayName || t("FinPlan User")}
            </p>

            <p className="mt-0.5 truncate text-xs text-muted">
              {!profile.workspaceName || profile.workspaceName === 'Personal Workspace' ? t('Personal Workspace') : profile.workspaceName}
            </p>
          </div>

        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label={t("Mobile navigation")}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-ice lg:hidden"
          >
            <div className="space-y-1 p-4">
              {allNavigationItems.map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={() => setIsMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-4 py-3
                      text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-primary text-white'
                          : 'text-primary hover:bg-ice'
                      }`
                    }
                  >
                    <Icon size={20} strokeWidth={1.8} className="shrink-0" />
                    <span>{t(item.label)}</span>
                  </NavLink>
                )
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

    </header>
  )
}
