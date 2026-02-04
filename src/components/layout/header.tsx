'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Bell, Menu, User, Settings, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { notificationsApi } from '@/lib/api';
import Image from 'next/image';

interface HeaderProps {
  isAuthenticated?: boolean;
  user?: {
    name: string;
    role: 'client' | 'influencer' | 'admin';
    avatar?: string;
  };
  onMenuClick?: () => void;
  showMenuButton?: boolean;
}

export function Header({ isAuthenticated = false, user, onMenuClick, showMenuButton = false }: HeaderProps) {
  const { logout } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  
  useEffect(() => {
    if (isAuthenticated && user) {
      loadNotifications();
      // Poll for new notifications every 30 seconds
      const interval = setInterval(loadNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, user]);

  const loadNotifications = async () => {
    try {
      const response = await notificationsApi.getNotifications({ limit: 5 });
      if (response.success && response.data) {
        const notifs = response.data.notifications || response.data || [];
        setNotifications(notifs);
        const unread = notifs.filter((n: any) => !n.is_read && !n.isRead).length;
        setUnreadCount(unread);
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  const handleNotificationClick = async (notificationId: string) => {
    try {
      await notificationsApi.markAsRead(notificationId);
      loadNotifications();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };
  
  const handleLogout = () => {
    logout();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white border-gray-200 shadow-sm">
      <div className="px-6">
        <div className="flex h-16 items-center justify-between">
            {/* Logo à gauche */}
            <div className="flex items-center">
              {showMenuButton && (
                <Button variant="ghost" size="sm" onClick={onMenuClick} className="mr-4 text-gray-700 hover:bg-gray-900 hover:text-white">
                  <Menu className="h-5 w-5" />
                </Button>
              )}
            
              <Link href="/" className="flex items-center space-x-2">
                <Image src="/logo-light.png" alt="Logo" width={180} height={80} />
              </Link>
            </div>

            {/* Navigation centrée */}
            {!isAuthenticated && (
              <nav className="hidden lg:flex items-center space-x-8">
                <Link href="/" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
                  Accueil
                </Link>
                <Link href="/#how-it-works" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
                  Comment ça marche
                </Link>
                <Link href="/#for-clients" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
                  Pour les clients
                </Link>
                <Link href="/#for-influencers" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
                  Pour les influenceurs
                </Link>
                <Link href="/#contact" className="text-gray-700 hover:text-gray-900 font-medium transition-colors">
                  Contact
                </Link>
              </nav>
            )}

            {/* Actions utilisateur à droite */}
            <div className="flex items-center gap-3">
              {isAuthenticated && user ? (
                <>
                  {/* Notifications */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="relative text-gray-600 hover:text-gray-900 hover:bg-gray-100">
                        <Bell className="h-5 w-5" />
                        {unreadCount > 0 && (
                          <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-red-500">
                            {unreadCount > 99 ? '99+' : unreadCount}
                          </Badge>
                        )}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-80 bg-white border-gray-200" align="end">
                      <div className="flex items-center justify-between p-3 border-b border-gray-200">
                        <h3 className="font-semibold text-gray-900">Notifications</h3>
                        {unreadCount > 0 && (
                          <Badge className="bg-red-500 text-white">{unreadCount} nouvelles</Badge>
                        )}
                      </div>
                      <div className="max-h-[400px] overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-gray-500">
                            <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                            <p className="text-sm">Aucune notification</p>
                          </div>
                        ) : (
                          notifications.map((notification) => (
                            <DropdownMenuItem
                              key={notification.id}
                              className={`p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-200 last:border-0 ${
                                !notification.is_read && !notification.isRead ? 'bg-blue-50' : ''
                              }`}
                              onClick={() => handleNotificationClick(notification.id)}
                            >
                              <div className="flex flex-col gap-1 w-full">
                                <div className="flex items-center justify-between">
                                  <p className="font-medium text-gray-900 text-sm">{notification.title}</p>
                                  {!notification.is_read && !notification.isRead && (
                                    <span className="h-2 w-2 bg-blue-500 rounded-full"></span>
                                  )}
                                </div>
                                <p className="text-xs text-gray-600 line-clamp-2">{notification.message}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                  {new Date(notification.created_at || notification.createdAt).toLocaleString('fr-FR', {
                                    day: '2-digit',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              </div>
                            </DropdownMenuItem>
                          ))
                        )}
                      </div>
                      <DropdownMenuSeparator className="bg-gray-200" />
                      <DropdownMenuItem
                        className="p-3 text-center text-blue-600 hover:text-blue-700 hover:bg-gray-50 cursor-pointer"
                        onClick={() => router.push('/notifications')}
                      >
                        Voir toutes les notifications
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Menu utilisateur */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="relative h-10 w-10 rounded-full hover:bg-gray-100">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatar} alt={user.name} />
                          <AvatarFallback className="bg-blue-600 text-white">
                            {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56 bg-white border-gray-200" align="end" forceMount>
                      <div className="flex items-center justify-start gap-2 p-2">
                        <div className="flex flex-col space-y-1 leading-none">
                          <p className="font-medium text-gray-900">{user.name}</p>
                          <p className="w-[200px] truncate text-sm text-gray-600">
                            {user.role === 'client' ? 'Client' : user.role === 'influencer' ? 'Influenceur' : 'Admin'}
                          </p>
                        </div>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild className="text-gray-700 hover:bg-gray-50 hover:text-gray-900">
                        <Link href={`/profile/${user.role}`}>
                          <User className="mr-2 h-4 w-4" />
                          Mon profil
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="text-gray-700 hover:bg-gray-50 hover:text-gray-900">
                        <Link href="/settings">
                          <Settings className="mr-2 h-4 w-4" />
                          Paramètres
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout} className="text-red-600 hover:bg-red-50 hover:text-red-700">
                        <LogOut className="mr-2 h-4 w-4" />
                        Se déconnecter
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <>
                  <Button 
                    variant="ghost" 
                    className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 font-medium px-4 py-2 rounded-lg"
                    asChild
                  >
                    <Link href="/login">Se connecter</Link>
                  </Button>
                  <Button 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg shadow-sm"
                    asChild
                  >
                    <Link href="/register">S&apos;inscrire</Link>
                  </Button>
                </>
              )}
            </div>
        </div>
      </div>
    </header>
  );
}
