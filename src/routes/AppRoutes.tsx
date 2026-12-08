import { lazy } from 'react'

import { Routes, Route, Navigate } from 'react-router-dom'

import MainLayout from '../layouts/MainLayout'

import OverviewPage from '../features/overview/OverviewPage'
import OnboardingPage from '../features/onboarding/OnboardingPage'
import { useSettingsStore } from '../stores/useSettingsStore'

const SalaryPlannerPage = lazy(() => import('../features/salary-planner/SalaryPlannerPage'))
const BudgetPlannerPage = lazy(() => import('../features/budget-planner/BudgetPlannerPage'))
const GoalsPage = lazy(() => import('../features/goals/GoalsPage'))
const ProjectionPage = lazy(() => import('../features/projection/ProjectionPage'))
const SettingsPage = lazy(() => import('../features/settings/SettingsPage'))

export default function AppRoutes() {
  const hasCompletedOnboarding = useSettingsStore(state => state.hasCompletedOnboarding)

  if (!hasCompletedOnboarding) {
    return (
      <Routes>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<OverviewPage />} />
        <Route path="salary-planner" element={<SalaryPlannerPage />} />
        <Route path="budget-planner" element={<BudgetPlannerPage />} />
        <Route path="goals" element={<GoalsPage />} />
        <Route path="projection" element={<ProjectionPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
