'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { PublicHeader } from '@/components/layout/public-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card-light';
import { Input } from '@/components/ui/input-light';
import { Label } from '@/components/ui/label-light';
import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff, UserPlus, Users, Briefcase, AlertCircle, Shield } from 'lucide-react';
import { authApi } from '@/lib/api';

type UserRole = 'client' | 'influencer';

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = (searchParams.get('type') as UserRole) || null;
  
  const [step, setStep] = useState<'role' | 'form' | 'otp' | 'success'>(initialRole ? 'form' : 'role');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(initialRole);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [otpCode, setOtpCode] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [registeredName, setRegisteredName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setStep('form');
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (formData.password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    if (!selectedRole) {
      setError('Veuillez sélectionner un type de compte');
      return;
    }

    setIsLoading(true);

    try {
      const response = await authApi.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: selectedRole
      });

      if (response.success) {
        // Check if OTP verification is required
        if (response.data?.requiresOTP) {
          setRegisteredEmail(response.data.email);
          setStep('otp');
        } else {
          // Old flow - direct login (shouldn't happen now)
          const token = response.data?.token || response.token;
          const user = response.data?.user || response.data;
          
          if (token) {
            localStorage.setItem('influmarket_token', token);
            if (user) {
              localStorage.setItem('influmarket_user', JSON.stringify(user));
            }
            
            if (selectedRole === 'client') {
              router.push('/dashboard/client');
            } else {
              router.push('/dashboard/influencer');
            }
          }
        }
      } else {
        setError(response.message || 'Erreur lors de la création du compte');
      }
    } catch (err: any) {
      console.error('Erreur d\'inscription:', err);
      setError(err.message || 'Une erreur est survenue lors de la création du compte');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (otpCode.length !== 6) {
      setError('Le code OTP doit contenir 6 chiffres');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: registeredEmail,
          code: otpCode
        })
      });

      const data = await response.json();

      if (data.success) {
        const user = data.data?.user;
        
        if (user) {
          setRegisteredName(user.name);
        }
        
        // Show success message
        setStep('success');
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          router.push('/login');
        }, 3000);
      } else {
        setError(data.message || 'Code OTP incorrect');
      }
    } catch (err: any) {
      console.error('Erreur de vérification OTP:', err);
      setError('Erreur lors de la vérification du code');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader />
      
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-2xl space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">
              Créer un compte
            </h1>
            <p className="mt-2 text-gray-600">
              Rejoignez la communauté InfluMarket
            </p>
          </div>

          {step === 'role' && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  Quel est votre profil ?
                </h2>
                <p className="text-gray-600">
                  Sélectionnez le type de compte qui vous correspond
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Carte Client */}
                <Card 
                  className="cursor-pointer transition-all hover:shadow-lg hover:border-blue-300 group"
                  onClick={() => handleRoleSelect('client')}
                >
                  <CardHeader className="text-center">
                    <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                      <Briefcase className="h-8 w-8 text-blue-600" />
                    </div>
                    <CardTitle className="text-xl">Je suis client</CardTitle>
                    <CardDescription>
                      Marque, entreprise ou freelance cherchant des influenceurs
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                        <span>Publier des campagnes</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                        <span>Rechercher des influenceurs</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                        <span>Gérer vos collaborations</span>
                      </div>
                    </div>
                    <Button className="w-full mt-4" variant="outline">
                      Choisir ce profil
                    </Button>
                  </CardContent>
                </Card>

                {/* Carte Influenceur */}
                <Card 
                  className="cursor-pointer transition-all hover:shadow-lg hover:border-purple-300 group"
                  onClick={() => handleRoleSelect('influencer')}
                >
                  <CardHeader className="text-center">
                    <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                      <Users className="h-8 w-8 text-purple-600" />
                    </div>
                    <CardTitle className="text-xl">Je suis influenceur</CardTitle>
                    <CardDescription>
                      Créateur de contenu sur les réseaux sociaux
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                        <span>Recevoir des propositions</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                        <span>Monétiser votre audience</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                        <span>Développer votre activité</span>
                      </div>
                    </div>
                    <Button className="w-full mt-4" variant="outline">
                      Choisir ce profil
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-600">
                  Déjà un compte ?{' '}
                  <Link
                    href="/login"
                    className="font-medium text-blue-600 hover:text-blue-500"
                  >
                    Se connecter
                  </Link>
                </p>
              </div>
            </div>
          )}

          {step === 'form' && selectedRole && (
            <Card>{error && (
                    <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                      <AlertCircle className="h-4 w-4 flex-shrink-0" />
                      <p>{error}</p>
                    </div>
                  )}

                  
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Badge variant={selectedRole === 'client' ? 'default' : 'secondary'}>
                    {selectedRole === 'client' ? (
                      <>
                        <Briefcase className="w-3 h-3 mr-1" />
                        Client
                      </>
                    ) : (
                      <>
                        <Users className="w-3 h-3 mr-1" />
                        Influenceur
                      </>
                    )}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setStep('role')}
                  >
                    Changer
                  </Button>
                </div>
                <CardTitle>Créer votre compte {selectedRole === 'client' ? 'client' : 'influenceur'}</CardTitle>
                <CardDescription>
                  Remplissez les informations ci-dessous pour créer votre compte
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      {selectedRole === 'client' ? 'Nom / Nom de l\'entreprise' : 'Nom complet'}
                    </Label>
                    <Input
                      id="name"
                      placeholder={selectedRole === 'client' ? 'Beauty Brand Co' : 'Emma Laurent'}
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Adresse email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="votre@email.com"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Mot de passe</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Minimum 8 caractères"
                        value={formData.password}
                        onChange={(e) => handleInputChange('password', e.target.value)}
                        required
                        minLength={8}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-gray-400" />
                        ) : (
                          <Eye className="h-4 w-4 text-gray-400" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
                    <div className="relative">
                      <Input
                        id="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="Répétez votre mot de passe"
                        value={formData.confirmPassword}
                        onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4 text-gray-400" />
                        ) : (
                          <Eye className="h-4 w-4 text-gray-400" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="text-xs text-gray-600">
                    En créant un compte, vous acceptez nos{' '}
                    <Link href="#" className="text-blue-600 hover:text-blue-500">
                      Conditions d&apos;utilisation
                    </Link>{' '}
                    et notre{' '}
                    <Link href="#" className="text-blue-600 hover:text-blue-500">
                      Politique de confidentialité
                    </Link>
                    .
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Création du compte...
                      </>
                    ) : (
                      <>
                        <UserPlus className="mr-2 h-4 w-4" />
                        Créer mon compte
                      </>
                    )}
                  </Button>
                </form>

                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-600">
                    Déjà un compte ?{' '}
                    <Link
                      href="/login"
                      className="font-medium text-blue-600 hover:text-blue-500"
                    >
                      Se connecter
                    </Link>
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 'otp' && (
            <Card>
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <Shield className="h-8 w-8 text-blue-600" />
                </div>
                <CardTitle>Vérifiez votre email</CardTitle>
                <CardDescription>
                  Nous avons envoyé un code de vérification à <strong>{registeredEmail}</strong>
                </CardDescription>
              </CardHeader>
              <CardContent>
                {error && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm mb-4">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    <p>{error}</p>
                  </div>
                )}

                <form onSubmit={handleVerifyOTP} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="otp" className="text-center block">Code de vérification (6 chiffres)</Label>
                    <Input
                      id="otp"
                      type="text"
                      placeholder="000000"
                      value={otpCode}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        if (value.length <= 6) {
                          setOtpCode(value);
                        }
                      }}
                      maxLength={6}
                      className="text-center text-2xl tracking-widest font-mono"
                      required
                      autoFocus
                    />
                    <p className="text-xs text-gray-500 text-center">
                      Le code expire dans 10 minutes
                    </p>
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={isLoading || otpCode.length !== 6}
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Vérification...
                      </>
                    ) : (
                      <>
                        <Shield className="mr-2 h-4 w-4" />
                        Vérifier le code
                      </>
                    )}
                  </Button>
                </form>

                <div className="mt-6 text-center space-y-2">
                  <p className="text-sm text-gray-600">
                    Vous n&apos;avez pas reçu le code ?
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setStep('form');
                      setOtpCode('');
                      setError('');
                    }}
                  >
                    Retour à l&apos;inscription
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 'success' && (
            <Card>
              <CardHeader className="text-center">
                <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <svg
                    className="h-12 w-12 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <CardTitle className="text-2xl text-green-600">Inscription réussie ! </CardTitle>
                <CardDescription className="text-base mt-2">
                  Votre compte a été créé avec succès
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-800 font-medium">
                    Bienvenue {registeredName || 'sur InfluMarket'} !
                  </p>
                  <p className="text-green-700 text-sm mt-2">
                    Votre compte {selectedRole === 'client' ? 'client' : 'influenceur'} est maintenant actif.
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 text-gray-600">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600" />
                  <p className="text-sm">
                    Redirection vers la page de connexion...
                  </p>
                </div>

                <p className="text-xs text-gray-500">
                  Vous serez redirigé automatiquement dans quelques secondes
                </p>

                <Button
                  onClick={() => router.push('/login')}
                  className="w-full"
                  size="lg"
                >
                  Se connecter maintenant
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
