import { NavLink } from 'react-router-dom'
import { LayoutGroup, motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'

import Brand from './Brand'
import { navigationItems, settingsItem } from '../../constants/navigation'
import { getProfileInitials, useSettingsStore } from '../../stores/useSettingsStore'

export default function Header() {
  const { t } = useTranslation()
  const profile = useSettingsStore(state => state.profile)
  const reduceMotion = useReducedMotion()
  const SettingsIcon = settingsItem.icon

  return (
    <header className="sticky top-0 z-30 border-b border-ice bg-surface pt-[env(safe-area-inset-top)]">
      <div className="app-gutters mx-auto grid min-h-16 max-w-[80rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 lg:grid-cols-[auto_1fr_auto] lg:gap-6">
        <NavLink to="/" end className="w-fit rounded-xl"><Brand /></NavLink>
        <nav aria-label={t('Main navigation')}
          className="fixed inset-x-0 bottom-0 grid grid-cols-5 border-t border-ice bg-surface pt-1.5 pr-[max(0.25rem,env(safe-area-inset-right))] pl-[max(0.25rem,env(safe-area-inset-left))] pb-[max(0.375rem,env(safe-area-inset-bottom))] lg:static lg:flex lg:justify-center lg:gap-1 lg:border-0 lg:p-0">
          <LayoutGroup id="finplan-navigation">
            {navigationItems.map(({ label, shortLabel, path, icon: Icon }) => (
              <NavLink key={path} to={path} end={path === '/'} aria-label={t(label)}
                className={({ isActive }) =>
                  `relative isolate flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1.5 text-center text-[10px] leading-tight font-semibold lg:flex-row lg:gap-2 lg:px-3 lg:text-sm ${
                    isActive ? 'text-primary' : 'text-muted hover:bg-background hover:text-primary'
                  }`
                }>
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId={reduceMotion ? undefined : 'active-tab'}
                      transition={{ type: 'spring', duration: 0.28, bounce: 0 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-ice" />}
                    <Icon aria-hidden="true" size={18} strokeWidth={1.75} className="shrink-0" />
                    <span className="max-w-full [overflow-wrap:anywhere] lg:whitespace-nowrap">{t(shortLabel)}</span>
                  </>
                )}
              </NavLink>
            ))}
          </LayoutGroup>
        </nav>

        <div className="flex items-center justify-end gap-2">
          {profile.displayName && <div className="hidden items-center gap-2 sm:flex">
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-ice text-xs font-bold text-primary">
              {getProfileInitials(profile)}
            </span>
            <span className="hidden max-w-24 truncate text-xs font-semibold xl:block text-navy">{profile.displayName}</span>
          </div>}
          <NavLink to={settingsItem.path} aria-label={t(settingsItem.label)}
            className={({ isActive }) => `grid size-11 shrink-0 place-items-center rounded-xl text-primary ${isActive ? 'bg-ice' : 'hover:bg-background'}`}>
            <SettingsIcon size={19} strokeWidth={1.75} aria-hidden="true" />
          </NavLink>
        </div>
      </div>
    </header>
  )
}
