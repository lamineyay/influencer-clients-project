'use client';

import { PublicHeader } from '@/components/layout/public-header';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { RatingStars } from '@/components/ui/rating-stars';
import Image from 'next/image';
import { useEffect } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { 
  ArrowRight, 
  Users, 
  Target, 
  TrendingUp, 
  CheckCircle, 
  MessageSquare,
  Heart,
  Zap
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();

  // Redirect authenticated users to their dashboard
  useEffect(() => {
    if (user) {
      if (user.role === 'client') {
        router.push('/dashboard/client');
      } else if (user.role === 'influencer') {
        router.push('/dashboard/influencer');
      } else if (user.role === 'admin') {
        router.push('/admin');
      }
    }
  }, [user, router]);

  // Initialize AOS
  useEffect(() => {
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 100,
    });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <PublicHeader />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-purple-50 pt-8 pb-20 lg:pt-12 lg:pb-32">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8" data-aos="fade-right">
              <div className="space-y-4" data-aos="fade-up" data-aos-delay="200">
                <div data-aos="zoom-in" data-aos-delay="400">
                  <Badge className="w-fit">
                    🚀 La plateforme algérienne dédiée au marketing d&apos;influence
                  </Badge>
                </div>
                <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 leading-tight" data-aos="fade-up" data-aos-delay="600">
                  Connectez votre marque aux 
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600" data-aos="fade-in" data-aos-delay="1200">
                    {" "}bons influenceurs
                  </span>
                </h1>
                <p className="text-xl text-gray-600 leading-relaxed" data-aos="fade-up" data-aos-delay="800">
                  La plateforme qui met en relation les marques et les influenceurs pour des collaborations authentiques et performantes. Trouvez le partenaire idéal pour votre prochaine campagne.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4" data-aos="fade-up" data-aos-delay="1000">
                <div>
                  <Button size="lg" className="text-lg px-8 py-6" asChild>
                    <Link href="/register?type=client">
                      Je suis client
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                </div>
                <div>
                  <Button size="lg" variant="outline" className="text-lg px-8 py-6" asChild>
                    <Link href="/register?type=influencer">
                      Je suis influenceur
                      <Users className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center gap-8 text-sm text-gray-600" data-aos="fade-up" data-aos-delay="1200">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span>Gratuit pour commencer</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span>Paiement sécurisé</span>
                </div>
              </div>
            </div>
            
            <div className="relative" data-aos="fade-left">
              {/* Badge Influencer Marketing flottant */}
              <div className="absolute -top-4 left-8 z-20" data-aos="fade-down" data-aos-delay="500">
                <div className="bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 border border-gray-200 shadow-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-gray-700 text-sm font-medium">Influencer Marketing</span>
                  </div>
                </div>
              </div>

              {/* Carte principale avec image hero */}
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl p-8 shadow-2xl relative overflow-hidden min-h-[500px] lg:min-h-[600px]" data-aos="zoom-in" data-aos-delay="300">
                {/* Image hero en arrière-plan */}
                <div className="absolute inset-0 rounded-3xl overflow-hidden">
                  <Image 
                    src="/hero.jpg" 
                    alt="Influenceuse créatrice de contenu"
                    width={1100}
                    height={800}
                    className="object-cover opacity-50 w-full h-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-600/80 to-purple-600/80"></div>
                </div>
                
                {/* Contenu de la carte */}
                <div className="relative z-10 space-y-6" data-aos="fade-up" data-aos-delay="600">
                  <div className="flex items-center justify-between">
                    <h3 className="text-white font-bold text-xl">Création de Contenu</h3>
                    <div className="text-white text-right">
                      <div className="text-3xl font-bold">
                        +127
                      </div>
                      <div className="text-sm opacity-90">Créateurs Qualifiés</div>
                    </div>
                  </div>
                  
                  <p className="text-white/90 text-lg font-medium">
                    Qui Livrent Des Résultats
                  </p>
                  
                  {/* Avatars d'équipe */}
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-3">
                      {['M', 'E', 'L', '+'].map((letter) => (
                        <div
                          key={letter}
                          className="w-10 h-10 bg-white/20 rounded-full border-2 border-white flex items-center justify-center"
                        >
                          <span className="text-white text-sm font-bold">{letter}</span>
                        </div>
                      ))}
                    </div>
                    <span className="text-white/80 text-sm ml-2">
                      Équipe Créative Top-Tier
                    </span>
                  </div>
                </div>
              </div>

              {/* Carte de statistiques flottante - gauche */}
              <div className="absolute -left-6 top-1/3 z-10" data-aos="slide-right" data-aos-delay="800">
                <div className="bg-white rounded-2xl p-4 shadow-xl border border-gray-100 max-w-[200px]">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="font-semibold text-gray-900">
                        +89
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Campagnes Réussies</p>
                      <p className="text-xs text-gray-500">Ce mois-ci</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Carte de performance - droite */}
              <div className="absolute -right-4 bottom-8 z-10" data-aos="slide-left" data-aos-delay="900">
                <div className="bg-white rounded-xl p-4 shadow-xl border border-gray-100 max-w-[220px]">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Engagement Performance</span>
                      <span className="text-sm font-bold text-green-600">
                        94%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full w-[94%]" />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day) => (
                        <span key={day}>
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tip card - bas gauche */}
              <div className="absolute -bottom-4 left-4 z-10" data-aos="fade-up" data-aos-delay="1000">
                <div className="bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-gray-200 max-w-[180px]">
                  <div className="flex items-start gap-2">
                    <div className="w-6 h-6 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-yellow-600 text-xs">💡</span>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-900">Tip for Successful</p>
                      <p className="text-xs font-bold text-gray-900">Campaigns</p>
                      <p className="text-xs text-gray-600 mt-1">Le succès commence par la planification, la créativité et l&apos;exécution.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section id="how-it-works" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16" data-aos="fade-up">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
              Comment ça marche ?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Un processus simple et efficace pour des collaborations réussies
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-16">
            {/* Pour les clients */}
            <div className="space-y-8" data-aos="fade-right">
              <h3 className="text-2xl font-bold text-gray-900 text-center">
                Pour les clients
              </h3>
              <div className="space-y-6">
                {[
                  {
                    step: "1",
                    title: "Créez votre compte",
                    description: "Inscrivez-vous gratuitement et complétez votre profil d'entreprise"
                  },
                  {
                    step: "2", 
                    title: "Publiez votre campagne",
                    description: "Décrivez votre projet, définissez votre budget et vos critères"
                  },
                  {
                    step: "3",
                    title: "Recevez des candidatures",
                    description: "Les influenceurs intéressés vous contactent avec leurs propositions"
                  },
                  {
                    step: "4",
                    title: "Gérez vos collaborations",
                    description: "Sélectionnez vos partenaires et suivez l'avancement des projets"
                  }
                ].map((item, index) => (
                  <div key={item.step} className="flex gap-4" data-aos="fade-up" data-aos-delay={index * 100}>
                    <div className="flex-shrink-0 w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">{item.title}</h4>
                      <p className="text-gray-600">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Pour les influenceurs */}
            <div className="space-y-8" data-aos="fade-left">
              <h3 className="text-2xl font-bold text-gray-900 text-center">
                Pour les influenceurs
              </h3>
              <div className="space-y-6">
                {[
                  {
                    step: "1",
                    title: "Créez votre profil",
                    description: "Présentez-vous, ajoutez vos réseaux sociaux et définissez vos tarifs"
                  },
                  {
                    step: "2",
                    title: "Découvrez les opportunités", 
                    description: "Parcourez les campagnes qui correspondent à votre audience"
                  },
                  {
                    step: "3",
                    title: "Postulez aux projets",
                    description: "Envoyez vos propositions personnalisées aux marques"
                  },
                  {
                    step: "4",
                    title: "Collaborez et gagnez",
                    description: "Réalisez vos contenus et recevez vos paiements sécurisés"
                  }
                ].map((item, index) => (
                  <div key={item.step} className="flex gap-4" data-aos="fade-up" data-aos-delay={index * 100}>
                    <div className="flex-shrink-0 w-10 h-10 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">{item.title}</h4>
                      <p className="text-gray-600">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pour les clients */}
      <section id="for-clients" className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
                  Développez votre marque avec les bons influenceurs
                </h2>
                <p className="text-xl text-gray-600">
                  Accédez à un réseau d&apos;influenceurs qualifiés et créez des campagnes qui génèrent de vrais résultats.
                </p>
              </div>
              
              <div className="space-y-4">
                {[
                  {
                    icon: Target,
                    title: "Ciblage précis",
                    description: "Trouvez des influenceurs qui correspondent exactement à votre audience cible"
                  },
                  {
                    icon: TrendingUp,
                    title: "ROI mesurable",
                    description: "Suivez les performances de vos campagnes avec des métriques détaillées"
                  },
                  {
                    icon: Zap,
                    title: "Processus simplifié",
                    description: "Gérez toutes vos collaborations depuis une seule plateforme"
                  }
                ].map((benefit) => (
                  <div key={benefit.title} className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <benefit.icon className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-1">{benefit.title}</h4>
                      <p className="text-gray-600">{benefit.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <Button size="lg" asChild>
                <Link href="/register?type=client">
                  Commencer gratuitement
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
            
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-8">
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    Statistiques de nos clients
                  </h3>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">+150%</div>
                    <div className="text-sm text-gray-600">Engagement moyen</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">4.8/5</div>
                    <div className="text-sm text-gray-600">Satisfaction client</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">72h</div>
                    <div className="text-sm text-gray-600">Temps de réponse</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-600">500+</div>
                    <div className="text-sm text-gray-600">Campagnes réussies</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pour les influenceurs */}
      <section id="for-influencers" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8">
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    Revenus moyens par mois
                  </h3>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-white rounded-lg">
                    <span className="font-medium">Micro-influenceur (10K-100K)</span>
                    <span className="font-bold text-purple-600">100K DZD - 250K DZD</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white rounded-lg">
                    <span className="font-medium">Influenceur (100K-1M)</span>
                    <span className="font-bold text-purple-600">250K DZD - 1M DZD</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white rounded-lg">
                    <span className="font-medium">Macro-influenceur (+1M)</span>
                    <span className="font-bold text-purple-600">1M DZD - 3M DZD</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
                  Monétisez votre influence de manière professionnelle
                </h2>
                <p className="text-xl text-gray-600">
                  Rejoignez des milliers d&apos;influenceurs qui font confiance à notre plateforme pour développer leur activité.
                </p>
              </div>
              
              <div className="space-y-4">
                {[
                  {
                    icon: Heart,
                    title: "Collaborations de qualité",
                    description: "Travaillez avec des marques qui respectent votre créativité et vos valeurs"
                  },
                  {
                    icon: TrendingUp,
                    title: "Revenus récurrents",
                    description: "Développez des partenariats durables et augmentez vos revenus mensuels"
                  },
                  {
                    icon: Users,
                    title: "Communauté active",
                    description: "Échangez avec d&apos;autres créateurs et partagez vos expériences"
                  }
                ].map((benefit) => (
                  <div key={benefit.title} className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <benefit.icon className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-1">{benefit.title}</h4>
                      <p className="text-gray-600">{benefit.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <Button size="lg" variant="outline" asChild>
                <Link href="/register?type=influencer">
                  Rejoindre la communauté
                  <Users className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Témoignages */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
              Ils nous font confiance
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Découvrez les témoignages de nos clients et influenceurs partenaires
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                name: "Marie Dubois",
                role: "Directrice Marketing - Beauty Brand Co",
                avatar: "/avatars/marie.jpg",
                rating: 5,
                comment: "InfluMarket nous a permis de trouver des influenceuses parfaitement alignées avec notre marque. Les résultats ont dépassé nos attentes !"
              },
              {
                name: "Emma Laurent",
                role: "Influenceuse Beauté - 125K followers",
                avatar: "/avatars/emma.jpg", 
                rating: 5,
                comment: "Une plateforme professionnelle qui me permet de collaborer avec des marques de qualité. Les paiements sont toujours à l&apos;heure !"
              },
              {
                name: "Thomas Martin",
                role: "CEO - TechStartup",
                avatar: "/avatars/thomas.jpg",
                rating: 5,
                comment: "Grâce à InfluMarket, nous avons pu lancer notre app avec des créateurs tech authentiques. Le ROI a été exceptionnel."
              }
            ].map((testimonial) => (
              <Card key={testimonial.name} className="bg-white border border-gray-200 shadow-lg">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <RatingStars rating={testimonial.rating} size="sm" />
                    <p className="text-gray-600 italic">
                      &quot;{testimonial.comment}&quot;
                    </p>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={testimonial.avatar} />
                        <AvatarFallback className="bg-gray-100 text-gray-700">
                          {testimonial.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-gray-900">{testimonial.name}</p>
                        <p className="text-sm text-gray-500">{testimonial.role}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
              Questions fréquentes
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Trouvez rapidement les réponses à vos questions
            </p>
          </div>
          
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="space-y-4">
              {[
                {
                  question: "Comment fonctionne le système de paiement ?",
                  answer: "Les paiements sont sécurisés et transitent par notre plateforme. Les clients paient à la validation du projet et les influenceurs reçoivent leur rémunération sous 48h."
                },
                {
                  question: "Y a-t-il des frais d&apos;inscription ?",
                  answer: "L&apos;inscription est entièrement gratuite pour tous les utilisateurs. Nous prélevons uniquement une commission sur les collaborations réussies."
                },
                {
                  question: "Comment sont vérifiés les profils ?",
                  answer: "Tous les profils sont vérifiés manuellement par notre équipe. Nous vérifions l&apos;authenticité des comptes sociaux et la qualité des audiences."
                },
                {
                  question: "Puis-je annuler une collaboration ?",
                  answer: "Oui, vous pouvez annuler une collaboration avant le début du projet. Des conditions spécifiques s&apos;appliquent selon l&apos;avancement du projet."
                },
                {
                  question: "Quel support est disponible ?",
                  answer: "Notre équipe support est disponible 7j/7 par chat, email ou téléphone pour vous accompagner dans vos collaborations."
                }
              ].map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`} className="bg-white rounded-lg px-6">
                  <AccordionTrigger className="text-left font-semibold">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
              Une question ? Contactez-nous
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Notre équipe est là pour vous accompagner dans vos projets
            </p>
          </div>
          
          <div className="max-w-2xl mx-auto">
            <Card className="bg-white border border-gray-200 shadow-lg">
              <CardHeader>
                <CardTitle className="text-gray-900">Envoyez-nous un message</CardTitle>
                <CardDescription className="text-gray-600">
                  Nous vous répondrons dans les plus brefs délais
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-gray-900">Nom complet</Label>
                      <Input id="name" placeholder="Votre nom" className="bg-white border-gray-300 text-gray-900" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-gray-900">Email</Label>
                      <Input id="email" type="email" placeholder="votre@email.com" className="bg-white border-gray-300 text-gray-900" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="profile-type" className="text-gray-900">Type de profil</Label>
                    <Select>
                      <SelectTrigger className="bg-white border-gray-300 text-gray-900">
                        <SelectValue placeholder="Sélectionnez votre profil" />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-gray-200">
                        <SelectItem value="client">Client / Marque</SelectItem>
                        <SelectItem value="influencer">Influenceur</SelectItem>
                        <SelectItem value="other">Autre</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-gray-900">Message</Label>
                    <Textarea 
                      id="message" 
                      placeholder="Décrivez votre projet ou votre question..."
                      rows={5}
                      className="bg-white border-gray-300 text-gray-900"
                    />
                  </div>
                  
                  <Button type="submit" className="w-full" size="lg">
                    Envoyer le message
                    <MessageSquare className="ml-2 h-5 w-5" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
