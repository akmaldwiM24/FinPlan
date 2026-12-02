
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
    path: '/',
    icon: LayoutDashboard,
  },
  {
    label: 'Salary Planner',
    path: '/salary-planner',
    icon: Wallet,
  },
  {
    label: 'Budget Planner',
    path: '/budget-planner',
    icon: ChartPie,
  },
  {
    label: 'Goals',
    path: '/goals',
    icon: Target,
  },
  {
    label: 'Projection',
    path: '/projection',
    icon: TrendingUp,
  },
]

export const settingsItem = {
  label: 'Settings',
  path: '/settings',
  icon: Settings,
}
