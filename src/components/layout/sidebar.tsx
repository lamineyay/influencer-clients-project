'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Briefcase, 
  Search, 
  User, 
  Settings,
  Users,
  Flag,
  BarChart3,
  Heart,
  Calendar
} from 'lucide-react';

interface SidebarProps {
  userRole: 'client' | 'influencer' | 'admin';
  isOpen?: boolean;
  onClose?: () => void;
}

const menuItems = {
  client: [
    {
      title: 'Tableau de bord',
      href: '/dashboard/client',
      icon: LayoutDashboard
    },
    {
      title: 'Mes campagnes',
      href: '/campaigns',
      icon: Briefcase
    },
    {
      title: 'Trouver des influenceurs',
      href: '/influencers',
      icon: Search
    },
    {
      title: 'Mes collaborations',
      href: '/collaborations',
      icon: Calendar
    },
    {
      title: 'Avis',
      href: '/reviews',
      icon: Heart
    },
    {
      title: 'Analytiques',
      href: '/analytics',
      icon: BarChart3
    },
    {
      title: 'Mon profil',
      href: '/profile/client',
      icon: User
    },
    {
      title: 'Paramètres',
      href: '/settings',
      icon: Settings
    }
  ],
  influencer: [
    {
      title: 'Tableau de bord',
      href: '/dashboard/influencer',
      icon: LayoutDashboard
    },
    {
      title: 'Opportunités',
      href: '/feed',
      icon: Search
    },
    {
      title: 'Mes collaborations',
      href: '/collaborations',
      icon: Calendar
    },
    {
      title: 'Avis',
      href: '/reviews',
      icon: Heart
    },
    {
      title: 'Mon profil',
      href: '/profile/influencer',
      icon: User
    },
    {
      title: 'Paramètres',
      href: '/settings',
      icon: Settings
    }
  ],
  admin: [
    {
      title: 'Vue d\'ensemble',
      href: '/admin',
      icon: LayoutDashboard
    },
    {
      title: 'Utilisateurs',
      href: '/admin/users',
      icon: Users
    },
    {
      title: 'Campagnes',
      href: '/admin/campaigns',
      icon: Briefcase
    },
    {
      title: 'Signalements',
      href: '/admin/reports',
      icon: Flag
    },
    {
      title: 'Statistiques',
      href: '/admin/analytics',
      icon: BarChart3
    },
    {
      title: 'Paramètres',
      href: '/settings',
      icon: Settings
    }
  ]
};

export function Sidebar({ userRole, isOpen = true, onClose }: SidebarProps) {
  const pathname = usePathname();
  const items = menuItems[userRole];

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside className={cn(
        'fixed left-0 top-16 z-50 h-[calc(100vh-4rem)] w-64 bg-white border-r border-gray-200 transition-transform duration-300 ease-in-out',
        isOpen ? 'translate-x-0' : '-translate-x-full' // Toggle based on isOpen for all screen sizes
      )}>
        <div className="flex flex-col h-full">
          <div className="flex-1 overflow-y-auto py-4">
            <nav className="space-y-1 px-3">
              {items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive 
                        ? 'bg-blue-600 text-white border-r-2 border-blue-400' 
                        : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {item.title}
                  </Link>
                );
              })}
            </nav>
          </div>
          
          {/* Footer de la sidebar */}
          <div className="border-t border-gray-200 p-4">
            <div className="text-xs text-gray-500 text-center">
              InfluMarket v1.0
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
