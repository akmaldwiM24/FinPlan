
import { Routes, Route, Navigate } from 'react-router-dom'

import MainLayout from '../layouts/MainLayout'

import OverviewPage from '../features/overview/OverviewPage'
import SalaryPlannerPage from '../features/salary-planner/SalaryPlannerPage'
import BudgetPlannerPage from '../features/budget-planner/BudgetPlannerPage'
import GoalsPage from '../features/goals/GoalsPage'
import ProjectionPage from '../features/projection/ProjectionPage'
import SettingsPage from '../features/settings/SettingsPage'
import OnboardingPage from '../features/onboarding/OnboardingPage'
import { useSettingsStore } from '../stores/useSettingsStore'

export default function AppRoutes() {
    const hasCompletedOnboarding = useSettingsStore(
  (state) => state.hasCompletedOnboarding
)

if (!hasCompletedOnboarding) {
  return (
    <Routes>
      <Route
        path="/onboarding"
        element={<OnboardingPage />}
      />

      <Route
        path="*"
        element={
          <Navigate to="/onboarding" replace />
        }
      />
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
