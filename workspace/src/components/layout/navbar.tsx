
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cpu, Menu, X, ChevronDown, User, LogOut, Loader2 } from "lucide-react";
import React, { useState } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useLanguage, languageList } from "@/lib/i18n";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { t, setLanguage, language } = useLanguage();
  const { user, isLoading, logout } = useAuth();

  const navLinks = [
    { href: "/updates", label: t("updates") },
    { href: "/report", label: t("reportIssue") },
    { href: "/summary", label: t("summary") },
    { href: "/visuals", label: t("visuals") },
  ];

  const languageMap: {[key: string]: string} = Object.fromEntries(
    languageList.map(l => [l.code, l.code.toUpperCase()])
  );

  const getInitials = (name: string | null) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card">
      <div className="container flex h-16 items-center">
        {/* Left Section */}
        <div className="flex flex-1 items-center justify-start">
          <div className="mr-6 flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <Cpu className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg">{t("citySense")}</span>
            </Link>
          </div>
          <nav className="hidden items-center space-x-6 text-sm font-medium md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "transition-colors hover:text-foreground/80",
                  (pathname === "/" && link.href === "/") || (link.href !== "/" && pathname.startsWith(link.href))
                    ? "text-foreground"
                    : "text-foreground/60"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right Section */}
        <div className="flex items-center justify-end space-x-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                    {languageMap[language] || 'EN'} <ChevronDown className="h-4 w-4 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="max-h-96 overflow-y-auto">
                {languageList.map((lang) => (
                    <DropdownMenuItem key={lang.code} onClick={() => setLanguage(lang.code)}>
                        {lang.nativeName} ({lang.name})
                    </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {isLoading ? (
                <div className="w-8 h-8 flex items-center justify-center">
                    <Loader2 className="h-5 w-5 animate-spin" />
                </div>
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                       <AvatarImage src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || '')}&background=random&color=fff`} alt={user.name || ''} />
                       <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/profile"><User className="mr-2 h-4 w-4" /><span>{t('profile')}</span></Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>{t("signOut")}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
                <Button asChild variant="outline" size="sm">
                  <Link href="/auth">{t("signIn")}</Link>
                </Button>
            )}

            <ThemeToggle />
            <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? <X /> : <Menu />}
                <span className="sr-only">{t("toggleMenu")}</span>
            </Button>
        </div>
      </div>
       {isOpen && (
        <div className="md:hidden bg-card border-t">
          <div className="flex flex-col items-start space-y-2 p-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "block w-full rounded-md px-3 py-2 text-left text-base font-medium",
                  (pathname === "/" && link.href === "/") || (link.href !== "/" && pathname.startsWith(link.href))
                    ? "bg-accent text-accent-foreground"
                    : "text-foreground/60 hover:bg-accent/50"
                )}
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
