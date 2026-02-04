'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/auth-context';
import { 
  Save,
  Eye,
  EyeOff,
  Bell,
  Shield,
  User,
  Trash2
} from 'lucide-react';

export default function SettingsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      router.push('/login');
      return;
    }
  }, [user, authLoading, router]);

  // États pour les paramètres de compte
  const [accountSettings, setAccountSettings] = useState({
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // États pour les notifications
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    newMessages: true,
    campaignUpdates: true,
    collaborationRequests: true,
    marketingEmails: false,
    weeklyDigest: true
  });

  // États pour la confidentialité
  const [privacySettings, setPrivacySettings] = useState({
    profileVisible: true,
    showEmail: false,
    showPhone: false,
    allowDirectMessages: true,
    showOnlineStatus: true
  });

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleAccountUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (accountSettings.newPassword && accountSettings.newPassword !== accountSettings.confirmPassword) {
      alert('Les nouveaux mots de passe ne correspondent pas');
      return;
    }

    setIsLoading(true);

    // TODO: Intégrer avec l'API backend
    console.log('Mise à jour du compte:', accountSettings);
    
    // Simuler un délai
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsLoading(false);
    alert('Paramètres du compte mis à jour !');
    
    // Réinitialiser les champs de mot de passe
    setAccountSettings(prev => ({
      ...prev,
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }));
  };

  const handleNotificationUpdate = async () => {
    setIsLoading(true);

    // TODO: Intégrer avec l'API backend
    console.log('Mise à jour des notifications:', notificationSettings);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsLoading(false);
    alert('Préférences de notification mises à jour !');
  };

  const handlePrivacyUpdate = async () => {
    setIsLoading(true);

    // TODO: Intégrer avec l'API backend
    console.log('Mise à jour de la confidentialité:', privacySettings);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsLoading(false);
    alert('Paramètres de confidentialité mis à jour !');
  };

  const handleDeleteAccount = () => {
    const confirmation = confirm(
      'Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.'
    );
    
    if (confirmation) {
      // TODO: Intégrer avec l'API backend
      console.log('Suppression du compte demandée');
      alert('Demande de suppression de compte enregistrée. Vous recevrez un email de confirmation.');
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <DashboardLayout user={user}>
      <div className="space-y-8">
        {/* En-tête */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Paramètres
          </h1>
          <p className="text-gray-600">
            Gérez vos préférences de compte, notifications et confidentialité
          </p>
        </div>

        {/* Onglets de paramètres */}
        <Tabs defaultValue="account" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="account" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Compte
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="privacy" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Confidentialité
            </TabsTrigger>
          </TabsList>

          {/* Onglet Compte */}
          <TabsContent value="account" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Informations du compte</CardTitle>
                <CardDescription>
                  Modifiez votre email et votre mot de passe
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAccountUpdate} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email" className='text-sm font-medium text-gray-700'>Adresse email</Label>
                    <Input
                      id="email"
                      type="email"
                      className='bg-white text-gray-900'
                      value={accountSettings.email}
                      onChange={(e) => setAccountSettings(prev => ({
                        ...prev,
                        email: e.target.value
                      }))}
                    />
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-600">Changer le mot de passe</h4>
                    
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword" className='text-sm font-medium text-gray-700'>Mot de passe actuel</Label>
                      <div className="relative">
                        <Input
                          id="currentPassword"
                          type={showCurrentPassword ? 'text' : 'password'}
                          className='bg-white text-gray-900'
                          value={accountSettings.currentPassword}
                          onChange={(e) => setAccountSettings(prev => ({
                            ...prev,
                            currentPassword: e.target.value
                          }))}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 text-black"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        >
                          {showCurrentPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="newPassword" className='text-sm font-medium text-gray-700'>Nouveau mot de passe</Label>
                      <div className="relative">
                        <Input
                          id="newPassword"
                          type={showNewPassword ? 'text' : 'password'}
                          className='bg-white text-gray-900'
                          value={accountSettings.newPassword}
                          onChange={(e) => setAccountSettings(prev => ({
                            ...prev,
                            newPassword: e.target.value
                          }))}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 text-black"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                        >
                          {showNewPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword" className='text-sm font-medium text-gray-700'>Confirmer le nouveau mot de passe</Label>
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? 'text' : 'password'}
                          className='bg-white text-gray-900'
                          value={accountSettings.confirmPassword}
                          onChange={(e) => setAccountSettings(prev => ({
                            ...prev,
                            confirmPassword: e.target.value
                          }))}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 text-black"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Mise à jour...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Sauvegarder les modifications
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Zone dangereuse */}
            <Card className="border-red-200">
              <CardHeader>
                <CardTitle className="text-red-600">Zone dangereuse</CardTitle>
                <CardDescription>
                  Actions irréversibles concernant votre compte
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 border border-red-600 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">Supprimer le compte</h4>
                    <p className="text-sm text-gray-600">
                      Supprime définitivement votre compte et toutes vos données
                    </p>
                  </div>
                  <Button variant="destructive" onClick={handleDeleteAccount}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Supprimer
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Notifications */}
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Préférences de notification</CardTitle>
                <CardDescription>
                  Choisissez comment vous souhaitez être notifié
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Méthodes de notification</h4>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="emailNotifications" className='text-gray-700'>Notifications par email</Label>
                      <p className="text-sm text-gray-600">Recevez des notifications par email</p>
                    </div>
                    <Switch
                      id="emailNotifications"
                      checked={notificationSettings.emailNotifications}
                      onCheckedChange={(checked) => setNotificationSettings(prev => ({
                        ...prev,
                        emailNotifications: checked
                      }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="pushNotifications" className='text-gray-700'>Notifications push</Label>
                      <p className="text-sm text-gray-600">Recevez des notifications dans votre navigateur</p>
                    </div>
                    <Switch
                      id="pushNotifications"
                      checked={notificationSettings.pushNotifications}
                      onCheckedChange={(checked) => setNotificationSettings(prev => ({
                        ...prev,
                        pushNotifications: checked
                      }))}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Types de notifications</h4>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="newMessages" className='text-gray-700' >Nouveaux messages</Label>
                      <p className="text-sm text-gray-600">Quand vous recevez un nouveau message</p>
                    </div>
                    <Switch
                      id="newMessages"
                      checked={notificationSettings.newMessages}
                      onCheckedChange={(checked) => setNotificationSettings(prev => ({
                        ...prev,
                        newMessages: checked
                      }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="campaignUpdates" className='text-gray-700' >Mises à jour de campagnes</Label>
                      <p className="text-sm text-gray-600">Changements sur vos campagnes actives</p>
                    </div>
                    <Switch
                      id="campaignUpdates"
                      checked={notificationSettings.campaignUpdates}
                      onCheckedChange={(checked) => setNotificationSettings(prev => ({
                        ...prev,
                        campaignUpdates: checked
                      }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="collaborationRequests" className='text-gray-700' >Demandes de collaboration</Label>
                      <p className="text-sm text-gray-600">Nouvelles propositions de collaboration</p>
                    </div>
                    <Switch
                      id="collaborationRequests"
                      checked={notificationSettings.collaborationRequests}
                      onCheckedChange={(checked) => setNotificationSettings(prev => ({
                        ...prev,
                        collaborationRequests: checked
                      }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="marketingEmails" className='text-gray-700' >Emails marketing</Label>
                      <p className="text-sm text-gray-600">Conseils, actualités et offres spéciales</p>
                    </div>
                    <Switch
                      id="marketingEmails"
                      checked={notificationSettings.marketingEmails}
                      onCheckedChange={(checked) => setNotificationSettings(prev => ({
                        ...prev,
                        marketingEmails: checked
                      }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="weeklyDigest" className='text-gray-700' >Résumé hebdomadaire</Label>
                      <p className="text-sm text-gray-600">Résumé de votre activité chaque semaine</p>
                    </div>
                    <Switch
                      id="weeklyDigest"
                      checked={notificationSettings.weeklyDigest}
                      onCheckedChange={(checked) => setNotificationSettings(prev => ({
                        ...prev,
                        weeklyDigest: checked
                      }))}
                    />
                  </div>
                </div>

                <Button onClick={handleNotificationUpdate} disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Mise à jour...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Sauvegarder les préférences
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Confidentialité */}
          <TabsContent value="privacy" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres de confidentialité</CardTitle>
                <CardDescription>
                  Contrôlez qui peut voir vos informations et vous contacter
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Visibilité du profil</h4>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="profileVisible" className='text-gray-700' >Profil visible dans la recherche</Label>
                      <p className="text-sm text-gray-600">Votre profil apparaît dans les résultats de recherche</p>
                    </div>
                    <Switch
                      id="profileVisible"
                      checked={privacySettings.profileVisible}
                      onCheckedChange={(checked) => setPrivacySettings(prev => ({
                        ...prev,
                        profileVisible: checked
                      }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="showEmail" className='text-gray-700' >Afficher l&apos;email</Label>
                      <p className="text-sm text-gray-600">Votre email est visible sur votre profil public</p>
                    </div>
                    <Switch
                      id="showEmail"
                      checked={privacySettings.showEmail}
                      onCheckedChange={(checked) => setPrivacySettings(prev => ({
                        ...prev,
                        showEmail: checked
                      }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="showPhone" className='text-gray-700' >Afficher le téléphone</Label>
                      <p className="text-sm text-gray-600">Votre numéro est visible sur votre profil public</p>
                    </div>
                    <Switch
                      id="showPhone"
                      checked={privacySettings.showPhone}
                      onCheckedChange={(checked) => setPrivacySettings(prev => ({
                        ...prev,
                        showPhone: checked
                      }))}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Communication</h4>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="allowDirectMessages" className='text-gray-700' >Autoriser les messages directs</Label>
                      <p className="text-sm text-gray-600">Les autres utilisateurs peuvent vous envoyer des messages</p>
                    </div>
                    <Switch
                      id="allowDirectMessages"
                      checked={privacySettings.allowDirectMessages}
                      onCheckedChange={(checked) => setPrivacySettings(prev => ({
                        ...prev,
                        allowDirectMessages: checked
                      }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="showOnlineStatus" className='text-gray-700' >Afficher le statut en ligne</Label>
                      <p className="text-sm text-gray-600">Les autres voient quand vous êtes connecté</p>
                    </div>
                    <Switch
                      id="showOnlineStatus"
                      checked={privacySettings.showOnlineStatus}
                      onCheckedChange={(checked) => setPrivacySettings(prev => ({
                        ...prev,
                        showOnlineStatus: checked
                      }))}
                    />
                  </div>
                </div>

                <Button onClick={handlePrivacyUpdate} disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Mise à jour...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Sauvegarder les paramètres
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
