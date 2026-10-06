"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import {
  toast,
  ToastContainer,
  type Id,
  type TypeOptions,
} from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Login.css";
import { setAuthSession, getAuthToken, getDashboardUrl } from "@/lib/auth";

interface LoginErrors {
  email?: string[];
  password?: string[];
}

interface LoginUser {
  id: number;
  email: string;
  type_compte: "usager" | "agent";
  email_verifie: boolean;
  derniere_connexion: string;
}

interface ApiErrorResponse {
  message?: string;
  errors?: LoginErrors;
  retry_after?: number; // Envoyé par ton exception AuthenticationFailed (429)
}

interface ApiSuccessResponse {
  data: LoginUser; // Calqué sur ton format d'API Resource reçu dans Postman
  meta: {
    token: string;
    token_type: string;
    expires_at: string | null;
  };
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
const REDIRECT_DELAY_MS = 2000;

/** Point d'entrée de l'application (page d'accueil). */
const ENTRY_URL = "/";

const HOME_BY_ACCOUNT: Record<LoginUser["type_compte"], string> = {
  usager: "/usager/demandes",
  agent: "/agent/demandes",
};

const TOAST_OPTIONS = {
  position: "top-right",
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  theme: "colored",
} as const;

export default function Login(): React.ReactElement | null {
  const router = useRouter();

  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [done, setDone] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Rediriger immédiatement si l'utilisateur est déjà connecté
  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      router.replace(getDashboardUrl());
    } else {
      setCheckingAuth(false);
    }
  }, [router]);

  useEffect(() => {
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
  }, []);

  // Toast affiché après une déconnexion (message déposé par la Sidebar)
  useEffect(() => {
    const flag = sessionStorage.getItem("logout_toast");
    if (!flag) return;
    sessionStorage.removeItem("logout_toast");

    if (flag === "success") {
      toast.success("Vous avez été déconnecté avec succès.");
    } else if (flag === "offline") {
      toast.warning("Serveur injoignable : déconnexion effectuée localement.");
    } else {
      toast.warning("Déconnexion effectuée localement (erreur serveur).");
    }
  }, []);

  const settleToast = (id: Id, type: TypeOptions, message: string): void => {
    toast.update(id, {
      render: message,
      type,
      isLoading: false,
      autoClose: type === "success" ? 2000 : 5000,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      hideProgressBar: false,
    });
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    if (loading || done) return;

    setErrors({});
    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    setLoading(true);
    const toastId = toast.loading("Vérification de vos identifiants…", {
      position: TOAST_OPTIONS.position,
      theme: TOAST_OPTIONS.theme,
    });

    try {
      // URL de ton LoginController : api/v1/auth/login
      const response = await fetch(`${API_URL}/api/v1/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          device_name: "web_client", // Requis par ton LoginController
        }),
      });

      const json: ApiSuccessResponse & ApiErrorResponse = await response
        .json()
        .catch(() => ({}));

      // ==============================
      // 200 : CONNEXION RÉUSSIE
      // ==============================
      if (response.ok && json.meta?.token && json.data) {
        setDone(true);
        setAuthSession(json.meta.token, json.data);

        settleToast(toastId, "success", "Connexion réussie !");

        // Si une redirection spécifique était demandée via paramètre
        const searchParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
        const redirectParam = searchParams?.get("redirect");
        const destination = redirectParam || HOME_BY_ACCOUNT[json.data.type_compte] || "/usager/demandes";

        redirectTimer.current = setTimeout(() => {
          router.push(destination);
        }, REDIRECT_DELAY_MS);
        return;
      }

      // ==============================
      // GESTION DES ÉCHECS ET DES EXCEPTIONS CUSTOMS
      // ==============================
      setLoading(false);

      if (response.status === 422 && json.errors) {
        // Erreurs de validation de la FormRequest
        setErrors(json.errors);
        settleToast(
          toastId,
          "error",
          "Veuillez vérifier vos informations de connexion.",
        );
      } else if (response.status === 429) {
        // Exception personnalisée tropDeTentatives()
        const secondes = json.retry_after ?? 60;
        settleToast(
          toastId,
          "error",
          json.message ??
            `Trop de tentatives. Veuillez réessayer dans ${secondes} secondes.`,
        );
      } else if (response.status === 403) {
        // Exception personnalisée compteDesactive()
        settleToast(
          toastId,
          "error",
          json.message ?? "Ce compte est désactivé.",
        );
      } else {
        // Exception personnalisée identifiantsIncorrects() (401) ou autre erreur
        settleToast(
          toastId,
          "error",
          json.message ?? "Email ou mot de passe incorrect.",
        );
      }
    } catch (err: unknown) {
      console.error(err);
      setLoading(false);
      settleToast(
        toastId,
        "error",
        "Impossible de joindre le serveur. Réessayez plus tard.",
      );
    }
  };

  if (checkingAuth) {
    return null;
  }

  return (
    <div className="login">
      <div className="login-card">
        {/* Logo : retour au point d'entrée de l'application */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: 16,
          }}
        >
          <Link
            href={ENTRY_URL}
            aria-label="Retour à l'accueil"
            style={{ display: "inline-flex" }}
          >
            <Image
              src="/icon.svg"
              alt="Logo de la plateforme"
              width={35}
              height={29}
              priority
              style={{ height: 29, width: 35, objectFit: "contain" }}
            />
          </Link>
        </div>

        <h2 className="login-title">Connexion</h2>

        <form className="login-form" onSubmit={handleSubmit}>
          {/* Email */}
          <label>
            Email
            <input
              type="email"
              name="email"
              placeholder="votre@email.com"
              autoComplete="email"
              required
              disabled={loading || done}
              aria-invalid={!!errors.email}
            />
            {errors.email && (
              <div className="error" role="alert">
                {errors.email[0]}
              </div>
            )}
          </label>

          {/* Mot de passe */}
          <label>
            Mot de passe
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="••••••••"
                autoComplete="current-password"
                required
                disabled={loading || done}
                aria-invalid={!!errors.password}
                style={{ paddingRight: 44 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={
                  showPassword
                    ? "Masquer le mot de passe"
                    : "Afficher le mot de passe"
                }
                aria-pressed={showPassword}
                title={showPassword ? "Masquer" : "Afficher"}
                style={{
                  position: "absolute",
                  top: "50%",
                  right: 12,
                  transform: "translateY(-50%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 4,
                  background: "transparent",
                  border: "none",
                  color: "#6b7280",
                  cursor: "pointer",
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <div className="error" role="alert">
                {errors.password[0]}
              </div>
            )}
          </label>

          {/* Bouton de soumission */}
          <button
            type="submit"
            className="login-submit"
            disabled={loading || done}
            aria-busy={loading}
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p className="login-bottom">
          Vous n&apos;avez pas de compte ?{" "}
          <Link className="link" href="/signup">
            Créez-en un
          </Link>
        </p>
      </div>
      <ToastContainer {...TOAST_OPTIONS} />
    </div>
  );
}
