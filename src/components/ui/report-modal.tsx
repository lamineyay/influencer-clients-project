'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Flag } from 'lucide-react';
import { reportsApi } from '@/lib/api';

interface ReportModalProps {
  targetId: string;
  targetType: 'profile' | 'campaign' | 'message';
  targetName: string;
  campaignId?: string;  // Optional: for campaign reports
  children?: React.ReactNode;
}

const reportReasons = [
  'Contenu inapproprié',
  'Spam ou publicité non sollicitée',
  'Faux profil ou arnaque',
  'Harcèlement',
  'Violation des droits d\'auteur',
  'Autre'
];

export function ReportModal({ targetId, targetType, targetName, campaignId, children }: ReportModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) return;

    setIsSubmitting(true);
    
    try {
      const payload: any = {
        type: targetType,
        reason,
        description
      };

      // For campaign reports, send campaignId; for profile/message, send reportedId
      if (targetType === 'campaign') {
        payload.campaignId = campaignId || targetId;
      } else {
        payload.reportedId = targetId;
      }

      const response = await reportsApi.createReport(payload);

      if (response.success) {
        alert('Signalement envoyé avec succès. Notre équipe examinera votre demande.');
        setIsOpen(false);
        setReason('');
        setDescription('');
      } else {
        alert(response.message || 'Erreur lors de l\'envoi du signalement');
      }
    } catch (error) {
      console.error('Error submitting report:', error);
      alert('Erreur lors de l\'envoi du signalement');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm">
            <Flag className="w-4 h-4 mr-2" />
            Signaler
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Signaler {targetName}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reason">Raison du signalement *</Label>
            <Select value={reason} onValueChange={setReason} required>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez une raison" />
              </SelectTrigger>
              <SelectContent>
                {reportReasons.map((reasonOption) => (
                  <SelectItem key={reasonOption} value={reasonOption}>
                    {reasonOption}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description (optionnel)</Label>
            <Textarea
              id="description"
              placeholder="Décrivez le problème en détail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={!reason || isSubmitting}
            >
              {isSubmitting ? 'Envoi...' : 'Envoyer le signalement'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
