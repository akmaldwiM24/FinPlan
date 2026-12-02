import { create } from 'zustand'

import {
  persist,
  createJSONStorage,
} from 'zustand/middleware'

import type {
  SettingsState,
  UserProfile,
} from '../types/settings'

export function getProfileInitials(
  profile: UserProfile
) {
  if (profile.avatarInitials.trim()) {
    return profile.avatarInitials
      .trim()
      .toUpperCase()
      .slice(0, 3)
  }

  const initials = profile.displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join('')
    .toUpperCase()

  return initials || 'FP'
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      profile: {
        displayName: '',
        workspaceName: 'Personal Workspace',
        avatarInitials: '',
      },

      smoothScroll: true,
      hasCompletedOnboarding: false,

      // Update Personal Profile
      updateProfile: (profile) =>
        set({
          profile: {
            displayName: profile.displayName
              .trim()
              .slice(0, 50),

            workspaceName:
              profile.workspaceName
                .trim()
                .slice(0, 50) ||
              'Personal Workspace',

            avatarInitials: profile.avatarInitials
              .trim()
              .toUpperCase()
              .slice(0, 3),
          },
        }),

      // Update Animation Preferences
      setSmoothScroll: (enabled) =>
        set({
          smoothScroll: enabled,
        }),
        completeOnboarding: () =>
            set({
                hasCompletedOnboarding: true,
            }),
    }),

    {
      name: 'finplan-settings-storage',

      version: 1,

      storage: createJSONStorage(
        () => localStorage
      ),

        partialize: (state) => ({
            profile: state.profile,
            smoothScroll: state.smoothScroll,
            hasCompletedOnboarding: state.hasCompletedOnboarding,
        }),
    }
  )
)
