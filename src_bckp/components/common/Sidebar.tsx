
import { NavLink } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import {
  navigationItems,
  settingsItem,
} from '../../constants/navigation'

export default function Sidebar() {
  const { t } = useTranslation()
  const SettingsIcon = settingsItem.icon

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto bg-navy px-5 py-6 text-white lg:flex">

      {/* Logo */}
      <NavLink to="/" className="flex items-center gap-3 px-2">
        <div className="flex h-9 items-end gap-1">
          <div className="h-4 w-2 rounded-full bg-secondary" />
          <div className="h-6 w-2 rounded-full bg-accent" />
          <div className="h-9 w-2 rounded-full bg-sky" />
        </div>

        <span className="text-2xl font-extrabold tracking-tight">
          FinPlan
        </span>
      </NavLink>

      {/* Navigation */}
      <div className="mt-12">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-light-blue">
          {t('common.workspace')}
        </p>

        <nav
          aria-label={t('common.mainNavigation')}
          className="space-y-2"
        >
          {navigationItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3
                  text-sm font-medium transition-colors duration-200
                  ${isActive
                    ? 'bg-secondary text-white'
                    : 'text-ice hover:bg-primary hover:text-white'
                  }`
                }
              >
                <Icon
                  size={20}
                  strokeWidth={1.8}
                  className="shrink-0"
                />

                <span>
                  {t(`navigation.${item.label}`)}
                </span>
              </NavLink>
            )
          })}
        </nav>
      </div>

      {/* Settings */}
      <div className="mt-8 border-t border-primary pt-5">
        <NavLink
          to={settingsItem.path}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-4 py-3
            text-sm font-medium transition-colors
            ${isActive
              ? 'bg-secondary text-white'
              : 'text-ice hover:bg-primary hover:text-white'
            }`
          }
        >
          <SettingsIcon
            size={20}
            strokeWidth={1.8}
            className="shrink-0"
          />

          <span>
            {t(`navigation.${settingsItem.label}`)}
          </span>
        </NavLink>
      </div>

      {/* Bottom Section */}
      <div className="mt-auto pt-8">
        <div className="rounded-2xl bg-primary p-5">
          <Sparkles size={24} className="text-sky" />

          <h3 className="mt-3 font-bold">
            {t('sidebar.tagline')}
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-light-blue">
            {t('sidebar.description')}
          </p>
        </div>

        <p className="mt-5 text-center text-xs text-light-blue">
          FinPlan v1.0
        </p>
      </div>

    </aside>
  )
}
