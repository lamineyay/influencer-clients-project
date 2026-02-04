'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Menu, X } from 'lucide-react';
import Image from 'next/image';

export function PublicHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="p-4">
      <header className="bg-white border border-gray-200 rounded-2xl shadow-sm">
        <div className="container mx-auto px-6">
          <div className="flex h-16 items-center justify-between">
            {/* Logo à gauche */}
            <Link href="/" className="flex items-center space-x-4 -ml-16">
              <Image src="/logo-light.png" alt="Logo" width={200} height={100} />
            </Link>

            {/* Navigation au milieu */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link href="#how-it-works" className="text-gray-600 hover:text-gray-900 transition-colors font-semibold">
                Comment ça marche
              </Link>
              <Link href="#for-clients" className="text-gray-600 hover:text-gray-900 transition-colors font-semibold">
                Pour les clients
              </Link>
              <Link href="#for-influencers" className="text-gray-600 hover:text-gray-900 transition-colors font-semibold">
                Pour les influenceurs
              </Link>
              <Link href="#contact" className="text-gray-600 hover:text-gray-900 transition-colors font-semibold">
                Contact
              </Link>
            </nav>

            {/* Boutons à droite */}
            <div className="hidden md:flex items-center space-x-3">
              <Button variant="ghost" className="text-gray-900 hover:text-white hover:bg-gray-900" asChild>
                <Link href="/login">Se connecter</Link>
              </Button>
              <Button asChild>
                <Link href="/register">S&apos;inscrire</Link>
              </Button>
            </div>

            {/* Menu Mobile */}
            <button
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? (
                <X className="h-6 w-6 text-gray-600" />
              ) : (
                <Menu className="h-6 w-6 text-gray-600" />
              )}
            </button>
          </div>

          {/* Menu Mobile Ouvert */}
          {isMenuOpen && (
            <div className="md:hidden border-t border-gray-200 mt-4 pt-4">
              <div className="space-y-2">
                <Link
                  href="#how-it-works"
                  className="block px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors font-semibold"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Comment ça marche
                </Link>
                <Link
                  href="#for-clients"
                  className="block px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors font-semibold"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Pour les clients
                </Link>
                <Link
                  href="#for-influencers"
                  className="block px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors font-semibold"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Pour les influenceurs
                </Link>
                <Link
                  href="#contact"
                  className="block px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors font-semibold"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Contact
                </Link>
                <div className="border-t border-gray-200 pt-4 mt-4 space-y-2">
                  <Button variant="ghost" className="w-full justify-start text-gray-900 hover:text-white hover:bg-gray-900" asChild>
                    <Link href="/login">Se connecter</Link>
                  </Button>
                  <Button className="w-full justify-start" asChild>
                    <Link href="/register">S&apos;inscrire</Link>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>
    </div>
  );
}
