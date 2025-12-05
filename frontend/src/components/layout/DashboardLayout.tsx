'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  Home,
  MapPin,
  Calendar,
  Star,
  DollarSign,
  Settings,
  Bell,
  LogOut,
  Users,
  Shield,
  BarChart3,
  FileText,
  Heart,
  CreditCard,
  User,
  Wallet,
  ClipboardList,
  CheckCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { useLogout } from '@/hooks/api/useAuth';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';

interface NavItem {
  name: string;
  href: string;
  icon: typeof Home;
  badge?: number;
}

const touristNav: NavItem[] = [
  { name: 'Dashboard', href: '/tourist/dashboard', icon: Home },
  { name: 'My Bookings', href: '/tourist/bookings', icon: Calendar },
  { name: 'Wishlist', href: '/tourist/wishlist', icon: Heart },
  { name: 'My Reviews', href: '/tourist/reviews', icon: Star },
  { name: 'Payment Methods', href: '/tourist/payment-methods', icon: CreditCard },
  { name: 'Notifications', href: '/tourist/notifications', icon: Bell },
  { name: 'Settings', href: '/tourist/settings', icon: Settings },
];

const guideNav: NavItem[] = [
  { name: 'Dashboard', href: '/guide/dashboard', icon: Home },
  { name: 'My Trips', href: '/guide/trips', icon: MapPin },
  { name: 'Bookings', href: '/guide/bookings', icon: Calendar },
  { name: 'Availability', href: '/guide/availability', icon: Calendar },
  { name: 'Reviews', href: '/guide/reviews', icon: Star },
  { name: 'Earnings', href: '/guide/earnings', icon: DollarSign },
  { name: 'Withdrawals', href: '/guide/withdrawals', icon: Wallet },
  { name: 'Bank Accounts', href: '/guide/bank-accounts', icon: CreditCard },
  { name: 'Profile', href: '/guide/profile', icon: User },
  { name: 'Notifications', href: '/guide/notifications', icon: Bell },
  { name: 'Settings', href: '/guide/settings', icon: Settings },
];

const adminNav: NavItem[] = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: Home },
  { name: 'Tourists', href: '/admin/tourists', icon: Users },
  { name: 'Guides', href: '/admin/guides', icon: Shield },
  { name: 'Pending Approvals', href: '/admin/pending-guides', icon: ClipboardList },
  { name: 'Trips', href: '/admin/trips', icon: MapPin },
  { name: 'Bookings', href: '/admin/bookings', icon: Calendar },
  { name: 'Withdrawals', href: '/admin/withdrawals', icon: Wallet },
  { name: 'Reviews', href: '/admin/reviews', icon: Star },
  { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { name: 'Audit Logs', href: '/admin/audit-logs', icon: FileText },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuthStore();
  const logout = useLogout();

  // Determine nav items based on role
  const getNavItems = (): NavItem[] => {
    if (!user) return [];
    switch (user.role) {
      case 'tourist':
        return touristNav;
      case 'guide':
        return guideNav;
      case 'admin':
        return adminNav;
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  const getRoleLabel = () => {
    if (!user) return '';
    switch (user.role) {
      case 'tourist':
        return 'Tourist Portal';
      case 'guide':
        return 'Guide Portal';
      case 'admin':
        return 'Admin Portal';
      default:
        return '';
    }
  };

  const getRoleColor = () => {
    if (!user) return 'bg-gray-600';
    switch (user.role) {
      case 'tourist':
        return 'bg-blue-600';
      case 'guide':
        return 'bg-primary-600';
      case 'admin':
        return 'bg-red-600';
      default:
        return 'bg-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200 transition-transform lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-gray-100">
          <Link href="/" className="flex items-center gap-2">
            <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center', getRoleColor())}>
              <span className="text-white font-bold text-lg">و</span>
            </div>
            <div>
              <span className="text-lg font-display font-bold text-gray-900">
                Wujha
              </span>
              <p className="text-xs text-gray-500">{getRoleLabel()}</p>
            </div>
          </Link>
          <button
            className="lg:hidden p-2 text-gray-600"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    )}
                  >
                    <item.icon className={cn('h-5 w-5', isActive && 'text-primary-600')} />
                    {item.name}
                    {item.badge && (
                      <Badge variant="danger" className="ml-auto">
                        {item.badge}
                      </Badge>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Section */}
        <div className="border-t border-gray-100 p-4">
          <div className="flex items-center gap-3 mb-4">
            <Avatar
              firstName={user?.firstName}
              lastName={user?.lastName}
              size="md"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => logout.mutate()}
            className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 bg-white border-b border-gray-100 px-4 lg:px-6">
          <button
            className="lg:hidden p-2 text-gray-600"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex-1" />

          {/* Notifications */}
          <button className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500" />
          </button>

          {/* Quick Profile */}
          <Link
            href={`/${user?.role}/settings`}
            className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Avatar
              firstName={user?.firstName}
              lastName={user?.lastName}
              size="sm"
            />
          </Link>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

