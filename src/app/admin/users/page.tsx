'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Search, 
  Filter, 
  Eye, 
  Ban, 
  CheckCircle,
  AlertTriangle,
  MoreVertical,
  Trash2
} from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { adminApi } from '@/lib/api';

export default function AdminUsersPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    if (!authLoading) {
      loadUsers();
    }
  }, [authLoading, filterRole, filterStatus, searchTerm]);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const params: any = { page: 1, limit: 50 };
      if (filterRole && filterRole !== 'all') params.role = filterRole;
      if (filterStatus && filterStatus !== 'all') params.status = filterStatus;
      if (searchTerm) params.search = searchTerm;

      const response = await adminApi.getUsers(params);
      if (response.success && response.data) {
        setUsers(response.data.users || []);
      }
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (userId: string, userName: string, isActive: boolean) => {
    const action = isActive ? 'désactiver' : 'activer';
    const confirmation = confirm(`Êtes-vous sûr de vouloir ${action} ${userName} ?`);
    if (confirmation) {
      try {
        const response = await adminApi.updateUser(userId, { isActive: !isActive });
        if (response.success) {
          alert(`Utilisateur ${isActive ? 'désactivé' : 'activé'} avec succès`);
          loadUsers();
        } else {
          alert('Erreur lors de la modification du statut');
        }
      } catch (error) {
        console.error('Error toggling user status:', error);
        alert('Erreur lors de la modification du statut');
      }
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    const confirmation = confirm(`⚠️ Êtes-vous sûr de vouloir SUPPRIMER ${userName} ? Cette action est IRRÉVERSIBLE !`);
    if (confirmation) {
      try {
        const response = await adminApi.deleteUser(userId);
        if (response.success) {
          alert('Utilisateur supprimé avec succès');
          loadUsers();
        } else {
          alert(response.message || 'Erreur lors de la suppression');
        }
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Erreur lors de la suppression de l\'utilisateur');
      }
    }
  };

  const currentUser = user || {
    name: 'Admin InfluMarket',
    role: 'admin' as const,
    avatar: '/avatars/admin.jpg'
  };

  const stats = {
    total: users.length,
    active: users.filter((u: any) => u.is_active).length,
    inactive: users.filter((u: any) => !u.is_active).length,
    clients: users.filter((u: any) => u.role === 'client').length,
    influencers: users.filter((u: any) => u.role === 'influencer').length,
  };

  if (isLoading && users.length === 0) {
    return (
      <DashboardLayout user={currentUser}>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-400">Chargement des utilisateurs...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={currentUser}>
      <div className="space-y-8">
        {/* En-tête */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Gestion des utilisateurs
          </h1>
          <p className="text-gray-600">
            Gérez les comptes clients et influenceurs de la plateforme
          </p>
        </div>

        {/* Statistiques rapides */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-sm text-gray-700">Total</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-green-500">{stats.active}</div>
              <p className="text-sm text-gray-700">Actifs</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-red-500">{stats.inactive}</div>
              <p className="text-sm text-gray-700">Suspendus</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-blue-500">{stats.clients}</div>
              <p className="text-sm text-gray-700">Clients</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-purple-500">{stats.influencers}</div>
              <p className="text-sm text-gray-700">Influenceurs</p>
            </CardContent>
          </Card>
        </div>

        {/* Filtres et recherche */}
        <Card>
          <CardHeader>
            <CardTitle>Rechercher et filtrer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-900 h-4 w-4" />
                  <Input
                    placeholder="Rechercher par nom ou email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white text-gray-900"
                  />
                </div>
              </div>
              
              <div className="flex gap-2">
                <Select value={filterRole} onValueChange={setFilterRole}>
                  <SelectTrigger className="w-40 bg-white text-gray-900 hover:bg-gray-900 hover:text-white">
                    <SelectValue placeholder="Tous les rôles" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les rôles</SelectItem>
                    <SelectItem value="client">Clients</SelectItem>
                    <SelectItem value="influencer">Influenceurs</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-40 bg-white text-gray-900 hover:bg-gray-900 hover:text-white">
                    <SelectValue placeholder="Tous les statuts" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="active">Actifs</SelectItem>
                    <SelectItem value="inactive">Suspendus</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" onClick={loadUsers} className="bg-gray-900 text-white border-gray-900 hover:bg-white hover:text-gray-900">
                  Actualiser
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Liste des utilisateurs */}
        <Card>
          <CardHeader>
            <CardTitle>
              Utilisateurs ({users.length})
            </CardTitle>
            <CardDescription>
              Liste de tous les utilisateurs de la plateforme
            </CardDescription>
          </CardHeader>
          <CardContent>
            {users.length > 0 ? (
              <div className="space-y-4">
                {users.map((user: any) => (
                  <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback>
                          {user.name.split(' ').map((n: string) => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-900">{user.name}</h3>
                          <Badge variant={user.role === 'client' ? 'default' : 'secondary'}>
                            {user.role === 'client' ? 'Client' : user.role === 'influencer' ? 'Influenceur' : 'Admin'}
                          </Badge>
                          <Badge variant={user.is_active ? 'default' : 'destructive'}>
                            {user.is_active ? 'Actif' : 'Suspendu'}
                          </Badge>
                          {user.email_verified && (
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                              ✓ Vérifié
                            </Badge>
                          )}
                        </div>
                        
                        <p className="text-sm text-gray-600">{user.email}</p>
                        
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>Inscrit le {new Date(user.created_at).toLocaleDateString('fr-FR')}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {user.is_active ? (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleToggleStatus(user.id, user.name, user.is_active)}
                        >
                          <Ban className="h-4 w-4 mr-2" />
                          Suspendre
                        </Button>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleToggleStatus(user.id, user.name, user.is_active)}
                          className="border-green-600 text-green-600 hover:bg-green-50"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Activer
                        </Button>
                      )}
                      
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDeleteUser(user.id, user.name)}
                        className="bg-white border-red-600 text-red-600 hover:bg-red-600 "
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Supprimer
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Aucun utilisateur trouvé
                </h3>
                <p className="text-gray-600">
                  Essayez de modifier vos critères de recherche ou de filtrage.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
