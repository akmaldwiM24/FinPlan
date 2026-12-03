
export interface UserProfile {
  displayName: string
  workspaceName: string
  avatarInitials: string
}

export interface SettingsState {
  profile: UserProfile
  smoothScroll: boolean
  hasCompletedOnboarding: boolean

  updateProfile: (profile: UserProfile) => void

  setSmoothScroll: (enabled: boolean) => void

  completeOnboarding: () => void
}
