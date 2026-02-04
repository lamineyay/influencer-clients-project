'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Search, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Ban,
  MessageSquare,
  Flag
} from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { reportsApi, adminApi } from '@/lib/api';

export default function AdminReportsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');

  useEffect(() => {
    if (!authLoading) {
      loadReports();
    }
  }, [authLoading, statusFilter, typeFilter]);

  const loadReports = async () => {
    try {
      setIsLoading(true);
      const params: any = { limit: 100 };
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.type = typeFilter;

      const response = await reportsApi.getReports(params);
      if (response.success && response.data) {
        setReports(response.data.reports || response.data || []);
      }
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (reportId: string, newStatus: string) => {
    try {
      const response = await reportsApi.updateStatus(reportId, newStatus);
      if (response.success) {
        alert(`Signalement ${newStatus === 'resolved' ? 'résolu' : newStatus === 'dismissed' ? 'rejeté' : 'mis à jour'} avec succès`);
        loadReports();
      } else {
        alert('Erreur lors de la mise à jour');
      }
    } catch (error) {
      console.error('Error updating report status:', error);
      alert('Erreur lors de la mise à jour du signalement');
    }
  };

  const currentUser = user || {
    name: 'Admin',
    role: 'admin' as const,
    avatar: '/avatars/admin.jpg'
  };

  // Filter reports
  const filteredReports = reports.filter(report => {
    const reporterName = report.reporter_name || report.reporter?.name || '';
    const reportedName = report.reported_name || report.reported?.name || '';
    const matchesSearch = reporterName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         reportedName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.reason.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Stats
  const stats = {
    total: reports.length,
    pending: reports.filter(r => r.status === 'pending').length,
    reviewed: reports.filter(r => r.status === 'reviewed').length,
    resolved: reports.filter(r => r.status === 'resolved').length
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="h-3 w-3 mr-1" />En attente</Badge>;
      case 'reviewed':
        return <Badge className="bg-blue-100 text-blue-800"><Eye className="h-3 w-3 mr-1" />Examiné</Badge>;
      case 'resolved':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Résolu</Badge>;
      case 'dismissed':
        return <Badge className="bg-gray-100 text-gray-800"><XCircle className="h-3 w-3 mr-1" />Rejeté</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'profile':
        return <Badge variant="outline">Profil</Badge>;
      case 'campaign':
        return <Badge variant="outline">Campagne</Badge>;
      case 'message':
        return <Badge variant="outline">Message</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  return (
    <DashboardLayout user={currentUser}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Signalements</h1>
          <p className="text-gray-600">Gérez les signalements des utilisateurs</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-full">
                  <Flag className="h-5 w-5 text-gray-900" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.total}</div>
                  <p className="text-sm text-gray-900">Total</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-full">
                  <Clock className="h-5 w-5 text-yellow-500" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
                  <p className="text-sm text-gray-900">En attente</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-full">
                  <Eye className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-600">{stats.reviewed}</div>
                  <p className="text-sm text-gray-900">Examinés</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-full">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{stats.resolved}</div>
                  <p className="text-sm text-gray-900">Résolus</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="relative">
              <Search className="bg-white absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-900" />
              <Input
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white text-gray-900"
              />
            </div>
            <div className="flex flex-wrap gap-4">
              <div>
                <p className="text-sm font-medium mb-2">Statut</p>
                <div className="flex gap-2">
                  {['all', 'pending', 'reviewed', 'resolved', 'dismissed'].map((status) => (
                    <Button
                      key={status}
                      variant={statusFilter === status ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setStatusFilter(status)}
                    >
                      {status === 'all' ? 'Tous' : 
                       status === 'pending' ? 'En attente' :
                       status === 'reviewed' ? 'Examinés' :
                       status === 'resolved' ? 'Résolus' : 'Rejetés'}
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Type</p>
                <div className="flex gap-2">
                  {['all', 'profile', 'campaign', 'message'].map((type) => (
                    <Button
                      key={type}
                      variant={typeFilter === type ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTypeFilter(type)}
                    >
                      {type === 'all' ? 'Tous' : 
                       type === 'profile' ? 'Profil' :
                       type === 'campaign' ? 'Campagne' : 'Message'}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reports List */}
        <div className="space-y-4">
          {filteredReports.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <AlertTriangle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Aucun signalement trouvé</p>
              </CardContent>
            </Card>
          ) : (
            filteredReports.map((report) => (
              <Card key={report.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Report Info */}
                    <div className="flex-1 space-y-4">
                      <div className="flex items-center gap-3">
                        <AlertTriangle className="h-5 w-5 text-orange-500" />
                        <h3 className="font-semibold text-lg">{report.reason}</h3>
                        {getStatusBadge(report.status)}
                        {getTypeBadge(report.type)}
                      </div>
                      
                      <p className="text-gray-600">{report.description}</p>

                      <div className="grid md:grid-cols-2 gap-4">
                        {/* Reporter */}
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-xs text-gray-300 mb-2">Signalé par</p>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={report.reporter_avatar || report.reporter?.avatar} />
                              <AvatarFallback>
                                {(report.reporter_name || report.reporter?.name || '?').split(' ').map((n: string) => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{report.reporter_name || report.reporter?.name || 'Inconnu'}</span>
                          </div>
                        </div>

                        {/* Reported */}
                        <div className="p-3 bg-red-50 rounded-lg">
                          <p className="text-xs text-gray-300 mb-2">Utilisateur signalé</p>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={report.reported_avatar || report.reported?.avatar} />
                              <AvatarFallback>
                                {(report.reported_name || report.reported?.name || '?').split(' ').map((n: string) => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <span className="font-medium">{report.reported_name || report.reported?.name || 'Inconnu'}</span>
                              <Badge variant="outline" className="ml-2 text-xs capitalize">
                                {report.reported_role || report.reported?.role || 'user'}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-sm text-gray-300">
                        Signalé le {new Date(report.created_at).toLocaleDateString('fr-FR')} à {new Date(report.created_at).toLocaleTimeString('fr-FR')}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 lg:items-end">
                      {report.status === 'pending' && (
                        <>
                          <Button 
                            size="sm" 
                            className="bg-blue-600 hover:bg-blue-700"
                            onClick={() => handleUpdateStatus(report.id, 'reviewed')}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Examiner
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="text-green-600"
                            onClick={() => handleUpdateStatus(report.id, 'resolved')}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Résoudre
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="text-gray-600"
                            onClick={() => handleUpdateStatus(report.id, 'dismissed')}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Rejeter
                          </Button>
                        </>
                      )}
                      {report.status !== 'pending' && (
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-1" />
                          Voir détails
                        </Button>
                      )}
                      <Button size="sm" variant="outline" className="text-red-600">
                        <Ban className="h-4 w-4 mr-1" />
                        Bannir l&apos;utilisateur
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
