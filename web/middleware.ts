import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export type UserRole = "usager" | "agent" | "parent" | "repetiteur";

interface UserCookieData {
  id?: number;
  email?: string;
  type_compte?: UserRole;
  [key: string]: unknown;
}

const ROLE_DASHBOARDS: Record<UserRole, string> = {
  agent: "/agent/demandes",
  parent: "/usager/demandes",
  repetiteur: "/usager/demandes",
  usager: "/usager/demandes",
};

/**
 * Retourne l'URL du dashboard correspondant au rôle de l'utilisateur.
 */
function getDashboardUrl(role?: string): string {
  if (role && role in ROLE_DASHBOARDS) {
    return ROLE_DASHBOARDS[role as UserRole];
  }
  return "/usager/demandes";
}

/**
 * Détermine le rôle exigé pour accéder à un chemin donné.
 */
function getRequiredRoleForPath(pathname: string): UserRole | null {
  if (pathname === "/agent" || pathname.startsWith("/agent/")) return "agent";
  if (pathname === "/parent" || pathname.startsWith("/parent/")) return "parent";
  if (pathname === "/repetiteur" || pathname.startsWith("/repetiteur/")) return "repetiteur";
  if (pathname === "/usager" || pathname.startsWith("/usager/")) return "usager";
  return null;
}

/**
 * Décode et extrait le profil utilisateur depuis le cookie.
 */
function parseUserCookie(cookieValue?: string): UserCookieData | null {
  if (!cookieValue) return null;
  try {
    return JSON.parse(decodeURIComponent(cookieValue)) as UserCookieData;
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Récupérer le token et le profil utilisateur depuis les cookies
  const token = request.cookies.get("token")?.value;
  const userCookie = request.cookies.get("user")?.value;
  const user = parseUserCookie(userCookie);
  const userRole = user?.type_compte;

  // Routes d'authentification publique (inaccessible une fois connecté)
  const isAuthRoute =
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/signup" ||
    pathname.startsWith("/signup/");

  // Routes protégées réservées aux utilisateurs connectés
  const isAfterAuthRoute =
    pathname.startsWith("/agent") ||
    pathname.startsWith("/usager") ||
    pathname.startsWith("/parent") ||
    pathname.startsWith("/repetiteur");

  // 1. Utilisateur connecté tentant d'accéder à la connexion ou l'inscription
  if (isAuthRoute && token) {
    const defaultDashboard = getDashboardUrl(userRole);

    // Vérifier si un paramètre "redirect" valide et autorisé est fourni
    const redirectParam = request.nextUrl.searchParams.get("redirect");
    if (
      redirectParam &&
      redirectParam.startsWith("/") &&
      !redirectParam.startsWith("//")
    ) {
      const targetRole = getRequiredRoleForPath(redirectParam);
      // Rediriger vers l'URL cible si elle n'exige pas de rôle ou si le rôle correspond
      if (!targetRole || targetRole === userRole) {
        return NextResponse.redirect(new URL(redirectParam, request.url));
      }
    }

    return NextResponse.redirect(new URL(defaultDashboard, request.url));
  }

  // 2. Utilisateur non connecté tentant d'accéder aux pages protégées
  if (isAfterAuthRoute && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 3. Utilisateur connecté accédant aux pages protégées (Contrôle RBAC)
  if (isAfterAuthRoute && token) {
    // Si le cookie profil est absent ou invalide alors qu'un token existe, renvoyer sur /login
    if (!userRole) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const requiredRole = getRequiredRoleForPath(pathname);

    // Si la page requiert un rôle spécifique et que l'utilisateur ne le possède pas
    if (requiredRole && userRole !== requiredRole) {
      // Redirection vers son propre tableau de bord
      const userDashboard = getDashboardUrl(userRole);
      return NextResponse.redirect(new URL(userDashboard, request.url));
    }

    // Redirection automatique des chemins racines (/agent, /usager, /parent, /repetiteur) vers leur dashboard
    if (
      pathname === "/agent" ||
      pathname === "/agent/" ||
      pathname === "/usager" ||
      pathname === "/usager/" ||
      pathname === "/parent" ||
      pathname === "/parent/" ||
      pathname === "/repetiteur" ||
      pathname === "/repetiteur/"
    ) {
      return NextResponse.redirect(new URL(getDashboardUrl(userRole), request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/login/:path*",
    "/signup",
    "/signup/:path*",
    "/agent",
    "/usager/:path*",
    "/usager",
    "/usager/:path*",
    "/parent",
    "/parent/:path*",
    "/repetiteur",
    "/repetiteur/:path*",
  ],
};
