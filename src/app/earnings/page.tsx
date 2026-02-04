'use client';

import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Download,
  ArrowUpRight,
  Wallet,
  CreditCard,
  Building2
} from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { mockCollaborations } from '@/lib/mock-data';

export default function EarningsPage() {
  const { user } = useAuth();

  const currentUser = user || {
    name: 'Sophie Martin',
    role: 'influencer' as const,
    avatar: '/avatars/sophie.jpg'
  };

  // Mock earnings data
  const earningsData = {
    totalEarnings: 12500,
    monthlyEarnings: 3200,
    pendingPayments: 1800,
    completedPayments: 10700,
    monthlyChange: 15.3,
    monthlyData: [
      { month: 'Jan', amount: 2100 },
      { month: 'Fév', amount: 2450 },
      { month: 'Mar', amount: 2800 },
      { month: 'Avr', amount: 3200 }
    ],
    recentTransactions: [
      { id: 1, client: 'Beauté & Co', amount: 800, date: '2024-04-15', status: 'completed' },
      { id: 2, client: 'TechStart', amount: 1200, date: '2024-04-10', status: 'completed' },
      { id: 3, client: 'FashionBrand', amount: 600, date: '2024-04-05', status: 'pending' },
      { id: 4, client: 'FoodieApp', amount: 450, date: '2024-03-28', status: 'completed' },
      { id: 5, client: 'SportWear', amount: 950, date: '2024-03-20', status: 'completed' }
    ],
    topClients: [
      { name: 'Beauté & Co', total: 3200, collaborations: 4 },
      { name: 'TechStart', total: 2800, collaborations: 3 },
      { name: 'FashionBrand', total: 2100, collaborations: 3 }
    ]
  };

  const completedCollaborations = mockCollaborations.filter(c => c.status === 'completed');

  return (
    <DashboardLayout user={currentUser}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mes Revenus</h1>
            <p className="text-gray-600">Suivez vos gains et paiements</p>
          </div>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenus totaux</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{earningsData.totalEarnings.toLocaleString()} DZD</div>
              <p className="text-xs text-muted-foreground">Depuis le début</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ce mois</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{earningsData.monthlyEarnings.toLocaleString()} DZD</div>
              <div className="flex items-center text-xs text-green-600">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                +{earningsData.monthlyChange}% vs mois dernier
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En attente</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{earningsData.pendingPayments.toLocaleString()} DZD</div>
              <p className="text-xs text-muted-foreground">À recevoir</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Reçus</CardTitle>
              <CreditCard className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{earningsData.completedPayments.toLocaleString()} DZD</div>
              <p className="text-xs text-muted-foreground">Paiements effectués</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Monthly Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Évolution des revenus</CardTitle>
              <CardDescription>Vos gains des derniers mois</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between h-48 gap-4">
                {earningsData.monthlyData.map((data, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <div 
                      className="w-full bg-gradient-to-t from-green-500 to-green-400 rounded-t"
                      style={{ height: `${(data.amount / 4000) * 150}px` }}
                    />
                    <span className="text-sm font-medium">{data.amount} DZD</span>
                    <span className="text-xs text-gray-500">{data.month}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top Clients */}
          <Card>
            <CardHeader>
              <CardTitle>Meilleurs clients</CardTitle>
              <CardDescription>Vos partenaires les plus actifs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {earningsData.topClients.map((client, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{client.name}</p>
                        <p className="text-sm text-gray-500">{client.collaborations} collaborations</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">{client.total.toLocaleString()} DZD</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Transactions récentes</CardTitle>
            <CardDescription>Historique de vos paiements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium">Client</th>
                    <th className="text-left py-3 px-4 font-medium">Date</th>
                    <th className="text-left py-3 px-4 font-medium">Statut</th>
                    <th className="text-right py-3 px-4 font-medium">Montant</th>
                  </tr>
                </thead>
                <tbody>
                  {earningsData.recentTransactions.map((transaction) => (
                    <tr key={transaction.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-gray-400" />
                          {transaction.client}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(transaction.date).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <Badge 
                          variant={transaction.status === 'completed' ? 'default' : 'secondary'}
                          className={transaction.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                        >
                          {transaction.status === 'completed' ? 'Reçu' : 'En attente'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right font-medium">
                        {transaction.amount} DZD
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Completed Collaborations */}
        <Card>
          <CardHeader>
            <CardTitle>Collaborations terminées</CardTitle>
            <CardDescription>Détails de vos collaborations payées</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {completedCollaborations.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Aucune collaboration terminée</p>
              ) : (
                completedCollaborations.map((collab) => (
                  <div key={collab.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarImage src={collab.client?.avatar} />
                        <AvatarFallback>
                          {collab.client?.name?.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{collab.campaign?.title}</p>
                        <p className="text-sm text-gray-500">{collab.client?.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">{collab.proposedPrice} DZD</p>
                      <p className="text-xs text-gray-500">
                        {new Date(collab.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

function Clock(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
