'use client';

import { Instagram, Youtube, Twitter, Linkedin } from 'lucide-react';
import { SocialPlatform } from '@/lib/types';
import { cn } from '@/lib/utils';

interface SocialPlatformIconProps {
  platform: SocialPlatform;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function SocialPlatformIcon({ platform, size = 'md', className }: SocialPlatformIconProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const platformConfig = {
    instagram: {
      icon: Instagram,
      color: 'text-pink-600',
      name: 'Instagram'
    },
    tiktok: {
      icon: () => (
        <svg viewBox="0 0 24 24" className={cn(sizeClasses[size], 'fill-current')}>
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-.88-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43V7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.43z"/>
        </svg>
      ),
      color: 'text-black',
      name: 'TikTok'
    },
    youtube: {
      icon: Youtube,
      color: 'text-red-600',
      name: 'YouTube'
    },
    twitter: {
      icon: Twitter,
      color: 'text-blue-500',
      name: 'Twitter'
    },
    linkedin: {
      icon: Linkedin,
      color: 'text-blue-700',
      name: 'LinkedIn'
    }
  };

  const config = platformConfig[platform];
  const IconComponent = config.icon;

  return (
    <div className={cn('flex items-center', className)}>
      <IconComponent className={cn(sizeClasses[size], config.color)} />
    </div>
  );
}
