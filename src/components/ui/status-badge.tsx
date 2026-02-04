'use client';

import { Badge } from '@/components/ui/badge';
import { CampaignStatus, CollaborationStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: CampaignStatus | CollaborationStatus | string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const getStatusConfig = (status: string) => {
    const configs = {
      // Campaign statuses
      draft: { label: 'Brouillon', variant: 'secondary' as const },
      active: { label: 'Active', variant: 'default' as const },
      completed: { label: 'Terminée', variant: 'outline' as const },
      cancelled: { label: 'Annulée', variant: 'destructive' as const },
      
      // Collaboration statuses
      pending: { label: 'En attente', variant: 'secondary' as const },
      accepted: { label: 'Acceptée', variant: 'default' as const },
      rejected: { label: 'Refusée', variant: 'destructive' as const },
      
      // Report statuses
      reviewed: { label: 'Examiné', variant: 'secondary' as const },
      resolved: { label: 'Résolu', variant: 'default' as const },
      dismissed: { label: 'Rejeté', variant: 'outline' as const }
    };

    return configs[status as keyof typeof configs] || { label: status, variant: 'secondary' as const };
  };

  const config = getStatusConfig(status);

  return (
    <Badge variant={config.variant} className={cn(className)}>
      {config.label}
    </Badge>
  );
}
