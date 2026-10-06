/**
 * Gestion centralisée de la session d'authentification (Tokens et Profil).
 * Synchronise à la fois le localStorage et les Cookies pour permettre au
 * middleware Next.js de fonctionner de concert avec les composants React.
 */

export interface AuthUser {
  id: number;
  email: string;
  type_compte: "usager" | "agent" | "parent";
  nom?: string;
  prenoms?: string;
  [key: string]: unknown;
}

const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 jours

/**
 * Enregistre la session (Token et User) dans localStorage et dans les Cookies.
 */
export function setAuthSession(token: string, user: AuthUser | unknown): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem("token", token);
    const userStr = typeof user === "string" ? user : JSON.stringify(user);
    localStorage.setItem("user", userStr);

    // Synchronisation avec les cookies pour le middleware serveur Next.js
    document.cookie = `token=${encodeURIComponent(token)}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
    document.cookie = `user=${encodeURIComponent(userStr)}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
  } catch (err) {
    console.error("Erreur lors de la sauvegarde de la session :", err);
  }
}

/**
 * Supprime la session dans localStorage et réinitialise les cookies.
 */
export function clearAuthSession(): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
    document.cookie = "user=; path=/; max-age=0; SameSite=Lax";
  } catch (err) {
    console.error("Erreur lors du nettoyage de la session :", err);
  }
}

/**
 * Récupère le jeton JWT / Sanctum (priorité localStorage, fallback cookie).
 */
export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;

  try {
    const fromLocal = localStorage.getItem("token");
    if (fromLocal) return fromLocal;

    const match = document.cookie.match(/(?:^|;\s*)token=([^;]+)/);
    if (match) return decodeURIComponent(match[1]);
  } catch {
    return null;
  }

  return null;
}

/**
 * Récupère le profil utilisateur connecté.
 */
export function getAuthUser(): AuthUser | null {
  if (typeof window === "undefined") return null;

  try {
    const fromLocal = localStorage.getItem("user");
    if (fromLocal) return JSON.parse(fromLocal) as AuthUser;

    const match = document.cookie.match(/(?:^|;\s*)user=([^;]+)/);
    if (match) return JSON.parse(decodeURIComponent(match[1])) as AuthUser;
  } catch {
    return null;
  }

  return null;
}

/**
 * Vérifie si l'utilisateur est authentifié.
 */
export function isAuthenticated(): boolean {
  return Boolean(getAuthToken());
}

/**
 * Retourne l'URL de redirection par défaut selon le type de compte.
 */
export function getDashboardUrl(user?: AuthUser | null): string {
  const u = user ?? getAuthUser();
  if (u?.type_compte === "agent") return "/agent/demandes";
  return "/usager/demandes";
}

