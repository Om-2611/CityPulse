
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Cpu, Menu, X, Search, ChevronDown, User } from "lucide-react";
import React, { useState } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useLanguage, languageList } from "@/lib/i18n";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { t, setLanguage, language } = useLanguage();

  const navLinks = [
    { href: "/updates", label: t("updates") },
    { href: "/report", label: t("reportIssue") },
    { href: "/summary", label: t("summary") },
    { href: "/visuals", label: t("visuals") },
  ];

  const languageMap: {[key: string]: string} = Object.fromEntries(
    languageList.map(l => [l.code, l.code.toUpperCase()])
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/updates?q=${encodeURIComponent(searchQuery.trim())}`);
      if (isOpen) setIsOpen(false);
    }
  };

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

        {/* Center Section */}
        <div className="hidden flex-1 items-center justify-center md:flex">
          <form onSubmit={handleSearchSubmit} className="relative w-full max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder={t("searchPlaceholder")}
              className="pl-10 bg-secondary focus:bg-background"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
        </div>

        {/* Right Section */}
        <div className="flex flex-1 items-center justify-end space-x-2">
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

            <Button asChild variant="ghost" size="icon" aria-label={t('profile')}>
              <Link href="/profile">
                <User className="h-5 w-5" />
                <span className="sr-only">{t('profile')}</span>
              </Link>
            </Button>

            <Button variant="outline" size="sm">{t("signIn")}</Button>
            <ThemeToggle />
            <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? <X /> : <Menu />}
                <span className="sr-only">Toggle Menu</span>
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
            <div className="pt-4 w-full">
               <form onSubmit={handleSearchSubmit} className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder={t("searchPlaceholder")}
                  className="pl-10 bg-secondary focus:bg-background"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </form>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
