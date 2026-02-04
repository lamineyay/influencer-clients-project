'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/auth-context';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, 
  User, 
  BarChart3, 
  Settings, 
  LogOut,
  Users,
  Target,
  Calendar,
  DollarSign,
  Heart,
  Bell,
  Shield,
  X
} from 'lucide-react';

interface DashboardSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DashboardSidebar({ isOpen, onClose }: DashboardSidebarProps) {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    onClose();
  };

  const getMenuItems = () => {
    if (!user) return [];

    // Define menu items based on user role
    if (user.role === 'client') {
      return [
        { href: '/dashboard/client', icon: Home, label: 'Tableau de bord', badge: null },
        { href: '/campaigns', icon: Target, label: 'Mes campagnes', badge: null },
        { href: '/influencers', icon: Users, label: 'Influenceurs', badge: null },
        { href: '/collaborations', icon: Calendar, label: 'Mes collaborations', badge: null },
        { href: '/reviews', icon: Heart, label: 'Avis', badge: null },
        { href: '/analytics', icon: BarChart3, label: 'Analytiques', badge: null },
        { href: '/notifications', icon: Bell, label: 'Notifications', badge: null },
        { href: '/profile/client', icon: User, label: 'Mon profil', badge: null },
        { href: '/settings', icon: Settings, label: 'Paramètres', badge: null }
      ];
    } else if (user.role === 'influencer') {
      return [
        { href: '/dashboard/influencer', icon: Home, label: 'Tableau de bord', badge: null },
        { href: '/feed', icon: Target, label: 'Opportunités', badge: null },
        { href: '/collaborations', icon: Calendar, label: 'Collaborations', badge: null },
        { href: '/reviews', icon: Heart, label: 'Avis', badge: null },
        { href: '/notifications', icon: Bell, label: 'Notifications', badge: null },
        { href: '/profile/influencer', icon: User, label: 'Mon profil', badge: null },
        { href: '/settings', icon: Settings, label: 'Paramètres', badge: null }
      ];
    } else if (user.role === 'admin') {
      return [
        { href: '/admin', icon: Home, label: 'Tableau de bord', badge: null },
        { href: '/admin/users', icon: Users, label: 'Utilisateurs', badge: null },
        { href: '/admin/campaigns', icon: Target, label: 'Campagnes', badge: null },
        { href: '/admin/reports', icon: Shield, label: 'Signalements', badge: null },
        { href: '/admin/analytics', icon: BarChart3, label: 'Statistiques', badge: null },
        { href: '/notifications', icon: Bell, label: 'Notifications', badge: null },
        { href: '/settings', icon: Settings, label: 'Paramètres', badge: null }
      ];
    }

    return [];
  };

  const menuItems = getMenuItems();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          {/* Sidebar */}
          <motion.aside
            className="fixed left-0 top-0 z-50 h-full w-80 bg-white border-r border-gray-200 shadow-lg"
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">IM</span>
                  </div>
                  <span className="font-bold text-xl text-gray-900">InfluMarket</span>
                </div>
                <Button variant="ghost" size="sm" onClick={onClose} className="lg:hidden">
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* User Info */}
              {user && (
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center space-x-3">
                    <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-bold">
                        {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{user.name}</p>
                      <p className="text-sm text-gray-500">
                        {user.role === 'client' ? 'Client' : user.role === 'influencer' ? 'Influenceur' : 'Admin'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {menuItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link key={item.href} href={item.href} onClick={onClose}>
                      <motion.div
                        className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                          isActive 
                            ? 'bg-blue-50 text-blue-600' 
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="flex items-center space-x-3">
                          <item.icon className="h-5 w-5" />
                          <span className="font-medium">{item.label}</span>
                        </div>
                        {item.badge && (
                          <Badge variant="secondary" className="bg-red-100 text-red-600">
                            {item.badge}
                          </Badge>
                        )}
                      </motion.div>
                    </Link>
                  );
                })}
              </nav>

              {/* Footer */}
              <div className="p-4 border-t border-gray-200 space-y-2">
                {/* Logout */}
                <Button
                  variant="ghost"
                  className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={handleLogout}
                >
                  <LogOut className="h-5 w-5 mr-3" />
                  Se déconnecter
                </Button>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
