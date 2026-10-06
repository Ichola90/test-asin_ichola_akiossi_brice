"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getAuthToken } from "@/lib/auth";
import { Loader2 } from "lucide-react";
import Sidebar from "@/app/(afterAuth)/authComponents/Sidebar";
import MobileFooterNav from "@/app/(afterAuth)/authComponents/MobileFooterNav";
import ToastProvider from "@/app/(afterAuth)/authComponents/ToastProvider";

/**
 * Middleware / Guard d'authentification pour toutes les pages (afterAuth).
 * Fournit également la mise en page commune avec la barre latérale et la navigation mobile.
 */
export default function AfterAuthGuardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const token = getAuthToken();

    if (!token) {
      setAuthorized(false);
      // Redirige vers /login en mémorisant l'URL cible
      const redirectUrl = pathname ? `/login?redirect=${encodeURIComponent(pathname)}` : "/login";
      router.replace(redirectUrl);
    } else {
      setAuthorized(true);
    }
  }, [pathname, router]);

  // Pendant la vérification ou en cas de non-autorisation : écran de chargement sécurisé
  if (authorized !== true) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background text-foreground">
        <Loader2 className="size-8 animate-spin text-brand-purple" />
        <p className="mt-3 text-[13px] font-medium text-muted-foreground">
          Vérification de l&apos;authentification...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <ToastProvider />
      <Sidebar />
      <main className="min-h-screen transition-[padding] duration-300 ease-in-out min-[850px]:pl-[var(--sidebar-width,224px)] pb-24 min-[850px]:pb-8 p-4 sm:p-6 md:p-8">
        {children}
      </main>
      <MobileFooterNav />
    </div>
  );
}
