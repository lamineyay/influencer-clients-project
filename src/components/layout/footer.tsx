import Link from 'next/link';
import { Instagram, Twitter, Linkedin, Youtube } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gray-50 border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo et description */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">IM</span>
              </div>
              <span className="font-bold text-xl">InfluMarket</span>
            </div>
            <p className="text-gray-600 text-sm">
              La plateforme qui connecte les marques aux meilleurs influenceurs pour des collaborations authentiques et performantes.
            </p>
            <div className="flex space-x-4">
              <Link href="#" className="text-gray-400 hover:text-gray-600">
                <Instagram className="h-5 w-5" />
              </Link>
              <Link href="#" className="text-gray-400 hover:text-gray-600">
                <Twitter className="h-5 w-5" />
              </Link>
              <Link href="#" className="text-gray-400 hover:text-gray-600">
                <Linkedin className="h-5 w-5" />
              </Link>
              <Link href="#" className="text-gray-400 hover:text-gray-600">
                <Youtube className="h-5 w-5" />
              </Link>
            </div>
          </div>

          {/* Pour les clients */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Pour les clients</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link href="/register?type=client" className="hover:text-gray-900">
                  Créer un compte client
                </Link>
              </li>
              <li>
                <Link href="/feed" className="hover:text-gray-900">
                  Trouver des influenceurs
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-gray-900">
                  Tarifs
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-gray-900">
                  Guide du client
                </Link>
              </li>
            </ul>
          </div>

          {/* Pour les influenceurs */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Pour les influenceurs</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link href="/register?type=influencer" className="hover:text-gray-900">
                  Devenir influenceur
                </Link>
              </li>
              <li>
                <Link href="/feed" className="hover:text-gray-900">
                  Voir les campagnes
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-gray-900">
                  Conseils & astuces
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-gray-900">
                  Programme de parrainage
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Support</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link href="#" className="hover:text-gray-900">
                  Centre d&apos;aide
                </Link>
              </li>
              <li>
                <Link href="#contact" className="hover:text-gray-900">
                  Nous contacter
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-gray-900">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-gray-900">
                  Statut de la plateforme
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Ligne de séparation et mentions légales */}
        <div className="border-t border-gray-200 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-gray-500">
            © 2024 InfluMarket. Tous droits réservés.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link href="#" className="text-sm text-gray-500 hover:text-gray-900">
              Conditions d&apos;utilisation
            </Link>
            <Link href="#" className="text-sm text-gray-500 hover:text-gray-900">
              Politique de confidentialité
            </Link>
            <Link href="#" className="text-sm text-gray-500 hover:text-gray-900">
              Mentions légales
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
