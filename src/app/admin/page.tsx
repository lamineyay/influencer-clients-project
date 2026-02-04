'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Briefcase, 
  Flag, 
  TrendingUp,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { adminApi } from '@/lib/api';

export default function AdminDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      loadDashboard();
    }
  }, [authLoading]);

  const loadDashboard = async () => {
    try {
      setIsLoading(true);
      const response = await adminApi.getDashboard();
      if (response.success && response.data) {
        setDashboardData(response.data);
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const currentUser = user || {
    name: 'Admin InfluMarket',
    role: 'admin' as const,
    avatar: '/avatars/admin.jpg'
  };

  if (isLoading || authLoading) {
    return (
      <DashboardLayout user={currentUser}>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-400">Chargement...</div>
        </div>
      </DashboardLayout>
    );
  }

  const stats = dashboardData || {
    users: { total: 0, clients: 0, influencers: 0 },
    campaigns: { total: 0, active: 0 },
    reports: { pending: 0 },
    collaborations: { total: 0 }
  };
  return (
    <DashboardLayout user={currentUser}>
      <div className="space-y-8">
        {/* En-tête */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Tableau de bord administrateur
          </h1>
          <p className="text-gray-600">
            Vue d&apos;ensemble de la plateforme InfluMarket
          </p>
        </div>

        {/* Statistiques principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">
                Utilisateurs totaux
              </CardTitle>
              <Users className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats.users.total || 0}</div>
              <p className="text-xs text-gray-600">
                {stats.users.clients || 0} clients • {stats.users.influencers || 0} influenceurs
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">
                Campagnes actives
              </CardTitle>
              <Briefcase className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats.campaigns.active || 0}</div>
              <p className="text-xs text-gray-600">
                {stats.campaigns.total || 0} au total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">
                Revenus mensuels
              </CardTitle>
              <DollarSign className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats.collaborations.total || 0}</div>
              <p className="text-xs text-gray-600">
                Collaborations actives
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700">
                Signalements en attente
              </CardTitle>
              <Flag className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.reports.pending || 0}</div>
              <p className="text-xs text-gray-600">
                {stats.reports.total || 0} signalements au total
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Répartition des utilisateurs */}
          <Card>
            <CardHeader>
              <CardTitle>Répartition des utilisateurs</CardTitle>
              <CardDescription>
                Distribution entre clients et influenceurs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700">Clients</span>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900">{stats.users.clients || 0}</div>
                    <div className="text-xs text-gray-600">
                      {stats.users.total ? Math.round(((stats.users.clients || 0) / stats.users.total) * 100) : 0}%
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-purple-600 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700">Influenceurs</span>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900">{stats.users.influencers || 0}</div>
                    <div className="text-xs text-gray-600">
                      {stats.users.total ? Math.round(((stats.users.influencers || 0) / stats.users.total) * 100) : 0}%
                    </div>
                  </div>
                </div>

                {/* Barre de progression visuelle */}
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-l-full" 
                    style={{ width: `${stats.users.total ? ((stats.users.clients || 0) / stats.users.total) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Activité récente */}
          <Card>
            <CardHeader>
              <CardTitle>Activité récente</CardTitle>
              <CardDescription>
                Dernières actions sur la plateforme
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Nouvelle inscription</p>
                    <p className="text-xs text-gray-600">Un influenceur s&apos;est inscrit</p>
                    <p className="text-xs text-gray-500">Il y a 2 heures</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <Briefcase className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Nouvelle campagne</p>
                    <p className="text-xs text-gray-600">Beauty Brand Co a publié une campagne</p>
                    <p className="text-xs text-gray-500">Il y a 4 heures</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <Flag className="h-4 w-4 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Nouveau signalement</p>
                    <p className="text-xs text-gray-600">Profil suspect signalé</p>
                    <p className="text-xs text-gray-500">Il y a 6 heures</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <TrendingUp className="h-4 w-4 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Collaboration terminée</p>
                    <p className="text-xs text-gray-600">Campagne rouge à lèvres finalisée</p>
                    <p className="text-xs text-gray-500">Il y a 1 jour</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Statut des campagnes */}
        <Card>
          <CardHeader>
            <CardTitle>État des campagnes</CardTitle>
            <CardDescription>
              Répartition des campagnes par statut
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 border border-gray-200 rounded-lg bg-gray-50">
                <div className="text-2xl font-bold text-green-600">
                  {stats?.campaigns?.active || 0}
                </div>
                <div className="text-sm text-gray-700">Actives</div>
                <Badge variant="default" className="mt-2 bg-green-600">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  En cours
                </Badge>
              </div>

              <div className="text-center p-4 border border-gray-200 rounded-lg bg-gray-50">
                <div className="text-2xl font-bold text-blue-600">
                  {stats?.campaigns?.draft || 0}
                </div>
                <div className="text-sm text-gray-700">Brouillons</div>
                <Badge variant="secondary" className="mt-2 bg-gray-600">
                  <Clock className="w-3 h-3 mr-1" />
                  En préparation
                </Badge>
              </div>

              <div className="text-center p-4 border border-gray-200 rounded-lg bg-gray-50">
                <div className="text-2xl font-bold text-gray-600">
                  {stats?.campaigns?.completed || 0}
                </div>
                <div className="text-sm text-gray-700">Terminées</div>
                <Badge variant="outline" className="mt-2 border-gray-500 text-gray-900">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Finalisées
                </Badge>
              </div>

              <div className="text-center p-4 border border-gray-200 rounded-lg bg-gray-50">
                <div className="text-2xl font-bold text-red-600">
                  {stats?.campaigns?.cancelled || 0}
                </div>
                <div className="text-sm text-gray-700">Annulées</div>
                <Badge variant="destructive" className="mt-2 bg-red-600">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Arrêtées
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Signalements récents */}
        {(stats?.reports?.pending || 0) > 0 && (
          <Card className="border-orange-600 bg-orange-900/20">
            <CardHeader>
              <CardTitle className="text-orange-400">Signalements nécessitant une attention</CardTitle>
              <CardDescription className="text-orange-300">
                {stats?.reports?.pending || 0} signalement{(stats?.reports?.pending || 0) > 1 ? 's' : ''} en attente de traitement
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockReports.filter(r => r.status === 'pending').map((report) => (
                  <div key={report.id} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg border border-gray-600">
                    <div className="flex items-center gap-3">
                      <Flag className="h-4 w-4 text-orange-400" />
                      <div>
                        <p className="font-medium text-gray-200">{report.reason}</p>
                        <p className="text-sm text-gray-400">
                          {report.reporter.name} signale {report.reported.name}
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-gray-600 text-gray-200">
                      {report.type}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
