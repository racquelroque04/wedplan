import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Store,
  Wallet,
  CalendarCheck,
  Settings,
  Heart,
  Crown,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useWedding } from '@/hooks/useWedding'
import { getPlanType } from '@/lib/plan-limits'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/guests', label: 'Guests', icon: Users },
  { to: '/suppliers', label: 'Suppliers', icon: Store },
  { to: '/budget', label: 'Budget', icon: Wallet },
  { to: '/timeline', label: 'Timeline', icon: CalendarCheck },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/pricing', label: 'Pricing', icon: Crown },
]

export default function Sidebar() {
  const { wedding } = useWedding()
  const planType = getPlanType(wedding?.is_premium ?? false)

  return (
    <aside className="hidden w-60 shrink-0 border-r border-warm-200 bg-warm-50 md:flex md:flex-col">
      <div className="flex items-center gap-2 border-b border-warm-200 px-5 py-4">
        <Heart className="h-5 w-5 text-accent-500" fill="currentColor" />
        <span className="font-serif text-lg font-semibold text-warm-900">
          {wedding?.name ?? 'WedPlan'}
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-warm-700 hover:bg-warm-100 hover:text-warm-900'
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-warm-200 px-5 py-3">
        {planType === 'premium' ? (
          <div className="flex items-center gap-2">
            <Crown className="h-4 w-4 text-gold-500" />
            <span className="text-xs font-medium text-warm-700">Premium Plan</span>
          </div>
        ) : (
          <NavLink
            to="/pricing"
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-warm-600 transition-colors hover:bg-warm-100"
          >
            <Crown className="h-4 w-4 text-gold-500" />
            <span>Free Plan — <span className="text-primary-600">Upgrade</span></span>
          </NavLink>
        )}
      </div>
    </aside>
  )
}
