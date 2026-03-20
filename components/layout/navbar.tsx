"use client"

import { useState, useEffect } from 'react';
import { Box, Home, Menu, X, Database, LayoutDashboard } from 'lucide-react';
import { Button } from '../ui/button';
import { ThemeSwitcher } from '../theme-switcher';
import LoginRegister from '../loginRegister';
import Link from 'next/link';
import { spi } from '@/lib/api/sdk';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    checkLoginStatus();

    // Naslouchat změnám přihlášení
    const handleAuthChange = () => {
      checkLoginStatus();
    };

    window.addEventListener('authStateChanged', handleAuthChange);

    return () => {
      window.removeEventListener('authStateChanged', handleAuthChange);
    };
  }, []);

  const checkLoginStatus = async () => {
    try {
      await spi.udm.getProfile();
      setIsLoggedIn(true);
    } catch (error) {
      setIsLoggedIn(false);
    }
  };

  const allLinks = [
    { name: 'Domů', href: '/', icon: <Home className="w-4 h-4" />, requiresAuth: false },
    { name: 'Databáze', href: '/database', icon: <Database className="w-4 h-4" />, requiresAuth: true },
    { name: 'Moje moduly', href: '/my-modules', icon: <LayoutDashboard className="w-4 h-4" />, requiresAuth: true },
{ name: 'Moduly', href: '/modules', icon: <Box className="w-4 h-4" />, requiresAuth: false },
  ];

  // Filtrovat odkazy podle přihlášení
  const links = allLinks.filter(link => !link.requiresAuth || isLoggedIn);

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  return (
    <>
      {/* Desktop Navbar */}
      <nav className="hidden md:flex fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 border rounded-xl backdrop-blur-2xl bg-white/60 dark:bg-zinc-900/20 border-gray-200/50 dark:border-white/10 shadow-xl shadow-black/5 dark:shadow-black/30 transition-all duration-300 ease-in-out">
        <ul className="flex justify-center items-center gap-2 py-2">
          {links.map((link) => (
            <li key={link.name}>
              <Link href={link.href}>
                <Button variant="ghost" size="sm">
                  {link.icon}
                  <span className="ml-2">{link.name}</span>
                </Button>
              </Link>
            </li>
          ))}
          <li>
            <ThemeSwitcher />
          </li>
          <li>
            <LoginRegister />
          </li>
        </ul>
      </nav>

      {/* Mobile Navbar */}
      <nav className="md:hidden fixed top-0 left-0 right-0 z-50 px-4 py-3 backdrop-blur-2xl bg-white/60 dark:bg-zinc-900/20 border-b border-gray-200/50 dark:border-white/10 shadow-xl shadow-black/5 dark:shadow-black/30">
        <div className="flex justify-between items-center">
          {/* Logo/Brand */}
          <Link href="/" className="flex items-center gap-2">

            <span className="font-semibold text-sm">SPŠE API</span>
          </Link>

          {/* Right side icons */}
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleMenu}
              className="p-2"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 mx-4 rounded-xl backdrop-blur-2xl bg-white/60 dark:bg-zinc-900/20 border border-gray-200/50 dark:border-white/10 shadow-xl shadow-black/5 dark:shadow-black/30 overflow-hidden animate-slide-down">
            <ul className="flex flex-col p-2">
              {links.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} onClick={closeMenu}>
                    <Button variant="ghost" className="w-full justify-start" size="sm">
                      {link.icon}
                      <span className="ml-3">{link.name}</span>
                    </Button>
                  </Link>
                </li>
              ))}
              <li className="pt-2 border-t border-gray-200/50 dark:border-zinc-700/50 mt-2">
                <div onClick={closeMenu} className="w-full">
                  <LoginRegister />
                </div>
              </li>
            </ul>
          </div>
        )}
      </nav>

      {/* Mobile menu overlay */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          onClick={closeMenu}
        />
      )}

      <style jsx>{`
        @keyframes slide-down {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-slide-down {
          animation: slide-down 0.2s ease-out;
        }
      `}</style>
    </>
  );
}
