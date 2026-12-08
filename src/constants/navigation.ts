
import {
  LayoutDashboard,
  Wallet,
  ChartPie,
  Target,
  TrendingUp,
  Settings,
} from 'lucide-react'

export const navigationItems = [
  {
    label: 'Overview',
    shortLabel: 'Home tab',
    path: '/',
    icon: LayoutDashboard,
  },
  {
    label: 'Salary Planner',
    shortLabel: 'Income tab',
    path: '/salary-planner',
    icon: Wallet,
  },
  {
    label: 'Budget Planner',
    shortLabel: 'Expenses tab',
    path: '/budget-planner',
    icon: ChartPie,
  },
  {
    label: 'Goals',
    shortLabel: 'Goals tab',
    path: '/goals',
    icon: Target,
  },
  {
    label: 'Projection',
    shortLabel: 'Projection tab',
    path: '/projection',
    icon: TrendingUp,
  },
]

export const settingsItem = {
  label: 'Settings',
  path: '/settings',
  icon: Settings,
}
