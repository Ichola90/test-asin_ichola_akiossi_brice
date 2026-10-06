"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
// react-toastify < 11 : feuille de style obligatoire (à retirer si ton layout l'importe déjà).
import "react-toastify/dist/ReactToastify.css";
import "./Singup.css";
import { getAuthToken, getDashboardUrl } from "@/lib/auth";

// Les clés correspondent aux champs validés côté Laravel (RegisterUsagerRequest)
type FieldName =
  | "nom"
  | "prenoms"
  | "npi"
  | "sexe"
  | "date_naissance"
  | "lieu_naissance"
  | "commune_id"
  | "adresse"
  | "telephone"
  | "email"
  | "password"
  | "password_confirmation";

type RegisterErrors = Partial<Record<FieldName, string[]>>;

interface ApiResponse {
  message?: string;
  errors?: RegisterErrors;
}

interface Commune {
  id: number;
  nom: string;
  departement: string;
}

type CommunesStatus = "loading" | "ready" | "error";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

/** Point d'entrée de l'application (page d'accueil). */
const ENTRY_URL = "/";

/** Délai avant la redirection : laisse le temps de lire le toast de succès. */
const REDIRECT_DELAY_MS = 2500;

const TOAST_OPTIONS = {
  position: "top-right",
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  theme: "colored",
} as const;

/** Politique de mot de passe de la production (voir AppServiceProvider). */
const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages || messages.length === 0) return null;
  return (
    <div className="error" role="alert">
      {messages[0]}
    </div>
  );
}

/** Champ mot de passe avec bouton œil pour afficher / masquer la saisie. */
function PasswordField({
  value,
  onChange,
  placeholder,
  disabled,
  invalid,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const [visible, setVisible] = useState<boolean>(false);

  return (
    <div style={{ position: "relative" }}>
      <input
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        autoComplete="new-password"
        required
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid}
        style={{ paddingRight: 44 }}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={
          visible ? "Masquer le mot de passe" : "Afficher le mot de passe"
        }
        aria-pressed={visible}
        title={visible ? "Masquer" : "Afficher"}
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
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

export default function Register(): React.ReactElement | null {
  const router = useRouter();

  // ==============================
  // STATES
  // ==============================

  const [nom, setNom] = useState<string>("");
  const [prenoms, setPrenoms] = useState<string>("");
  const [npi, setNpi] = useState<string>("");
  const [sexe, setSexe] = useState<string>("");
  const [dateNaissance, setDateNaissance] = useState<string>("");
  const [lieuNaissance, setLieuNaissance] = useState<string>("");
  const [communeId, setCommuneId] = useState<string>("");
  const [adresse, setAdresse] = useState<string>("");
  const [telephone, setTelephone] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirm, setConfirm] = useState<string>("");

  const [errors, setErrors] = useState<RegisterErrors>({});
  const [loading, setLoading] = useState<boolean>(false);
  /** Vrai une fois le compte créé : le formulaire reste verrouillé jusqu'à la redirection. */
  const [done, setDone] = useState<boolean>(false);

  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);
  const [communes, setCommunes] = useState<Commune[]>([]);
  const [communesStatus, setCommunesStatus] =
    useState<CommunesStatus>("loading");

  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Redirection immédiate si l'utilisateur est déjà connecté
  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      router.replace(getDashboardUrl());
    } else {
      setCheckingAuth(false);
    }
  }, [router]);

  // ==============================
  // CHARGEMENT DES COMMUNES
  // ==============================

  const loadCommunes = useCallback(async (signal?: AbortSignal) => {
    setCommunesStatus("loading");

    try {
      const response = await fetch(`${API_URL}/api/v1/communes`, {
        headers: { Accept: "application/json" },
        signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const json: { data: Commune[] } = await response.json();
      setCommunes(json.data);
      setCommunesStatus("ready");
    } catch {
      if (signal?.aborted) return; // le composant a été démonté : rien à signaler
      setCommunesStatus("error");
      toast.error("Impossible de charger la liste des communes.", {
        ...TOAST_OPTIONS,
        toastId: "communes-error", // évite d'empiler le même toast
      });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadCommunes(controller.signal);
    return () => controller.abort();
  }, [loadCommunes]);

  // Nettoyage de la redirection différée si on quitte la page avant son terme
  useEffect(
    () => () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    },
    [],
  );

  // Communes regroupées par département pour le <select>
  const communesParDepartement = useMemo(() => {
    const groups = new Map<string, Commune[]>();
    for (const commune of communes) {
      const list = groups.get(commune.departement) ?? [];
      list.push(commune);
      groups.set(commune.departement, list);
    }
    return Array.from(groups.entries());
  }, [communes]);

  // ==============================
  // VALIDATION CÔTÉ CLIENT
  // (les mêmes règles sont revérifiées par l'API : ne jamais s'y fier seul)
  // ==============================

  const validate = (): RegisterErrors => {
    const found: RegisterErrors = {};
    const today = new Date().toISOString().slice(0, 10);
    const phone = telephone.replace(/\s/g, "");

    if (!nom.trim()) {
      found.nom = ["Veuillez renseigner votre nom."];
    }
    if (!prenoms.trim()) {
      found.prenoms = ["Veuillez renseigner vos prénoms."];
    }
    if (!/^\d{10}$/.test(npi)) {
      found.npi = ["Le NPI doit contenir exactement 10 chiffres."];
    }
    if (!sexe) {
      found.sexe = ["Veuillez sélectionner votre sexe."];
    }
    if (!dateNaissance) {
      found.date_naissance = ["Veuillez renseigner votre date de naissance."];
    } else if (dateNaissance > today) {
      found.date_naissance = [
        "La date de naissance ne peut pas être dans le futur.",
      ];
    }
    if (!lieuNaissance.trim()) {
      found.lieu_naissance = ["Veuillez renseigner votre lieu de naissance."];
    }
    if (!communeId) {
      found.commune_id = ["Veuillez sélectionner votre commune."];
    }
    if (phone !== "" && !/^\+[1-9]\d{7,14}$/.test(phone)) {
      found.telephone = [
        "Format attendu : +229 suivi du numéro (ex. +2290100000000).",
      ];
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      found.email = ["Veuillez saisir une adresse e-mail valide."];
    }
    if (!PASSWORD_RULE.test(password)) {
      found.password = [
        "8 caractères minimum, avec majuscule, minuscule, chiffre et symbole.",
      ];
    }
    if (password !== confirm) {
      found.password_confirmation = ["Les mots de passe ne correspondent pas."];
    }

    return found;
  };

  // ==============================
  // TOAST : un seul toast par envoi, mis à jour selon le résultat
  // ==============================

  const settleToast = (id: Id, type: TypeOptions, message: string): void => {
    toast.update(id, {
      render: message,
      type,
      isLoading: false,
      autoClose: type === "success" ? 3000 : 5000,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      hideProgressBar: false,
    });
  };

  // ==============================
  // SUBMIT
  // ==============================

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    if (loading || done) return;

    // ---- Erreurs détectées dans le navigateur ----
    const clientErrors = validate();
    setErrors(clientErrors);

    if (Object.keys(clientErrors).length > 0) {
      toast.error("Veuillez corriger les champs signalés.", {
        ...TOAST_OPTIONS,
        toastId: "client-validation",
      });
      return;
    }

    setLoading(true);
    const toastId = toast.loading("Création de votre compte…", {
      position: TOAST_OPTIONS.position,
      theme: TOAST_OPTIONS.theme,
    });

    try {
      const response = await fetch(`${API_URL}/api/v1/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          nom: nom.trim(),
          prenoms: prenoms.trim(),
          npi,
          sexe,
          date_naissance: dateNaissance,
          lieu_naissance: lieuNaissance.trim(),
          commune_id: Number(communeId),
          adresse: adresse.trim() || null,
          telephone: telephone.replace(/\s/g, "") || null,
          email: email.trim(),
          password,
          password_confirmation: confirm,
        }),
      });

      // Une erreur serveur (500, page HTML...) peut ne pas renvoyer du JSON
      const data: ApiResponse = await response.json().catch(() => ({}));

      // ==============================
      // 201 : INSCRIPTION RÉUSSIE
      // Le jeton renvoyé par l'API est volontairement ignoré : la connexion
      // sera faite sur la page de login (pas de jeton dans le localStorage).
      // ==============================

      if (response.ok) {
        settleToast(
          toastId,
          "success",
          "Compte créé avec succès. Un e-mail de vérification vous a été envoyé.",
        );

        setDone(true);
        setErrors({});
        const searchParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
        const redirectParam = searchParams?.get("redirect");
        const loginUrl = redirectParam ? `/login?redirect=${encodeURIComponent(redirectParam)}` : "/login";
        redirectTimer.current = setTimeout(
          () => router.push(loginUrl),
          REDIRECT_DELAY_MS,
        );
        return;
      }

      // ==============================
      // 422 : ERREURS DE VALIDATION
      // Affichées sous chaque champ, avec un seul toast récapitulatif
      // ==============================

      if (response.status === 422 && data.errors) {
        setErrors(data.errors);
        settleToast(toastId, "error", "Veuillez corriger les champs signalés.");
        return;
      }

      // ==============================
      // 429 : TROP DE TENTATIVES (limiteur de l'API)
      // ==============================

      if (response.status === 429) {
        const retryAfter = Number(response.headers.get("Retry-After"));
        const wait =
          Number.isFinite(retryAfter) && retryAfter > 0
            ? ` Réessayez dans ${retryAfter} s.`
            : " Patientez un moment avant de réessayer.";
        settleToast(toastId, "warning", `Trop de tentatives.${wait}`);
        return;
      }

      // ==============================
      // 5xx : PROBLÈME CÔTÉ SERVEUR
      // ==============================

      if (response.status >= 500) {
        settleToast(
          toastId,
          "error",
          "Le serveur a rencontré un problème. Réessayez dans quelques minutes.",
        );
        return;
      }

      // ==============================
      // AUTRES ERREURS (400, 403, 404...)
      // ==============================

      settleToast(
        toastId,
        "error",
        data.message || "Erreur lors de la création du compte.",
      );
    } catch (err: unknown) {
      // Serveur éteint, coupure réseau, CORS bloqué...
      console.error(err);
      settleToast(
        toastId,
        "error",
        "Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // JSX
  // ==============================

  const locked = loading || done;

  if (checkingAuth) {
    return null;
  }

  return (
    <div className="register-page">
      <div className="register-card">
        {/* LOGO : retour au point d'entrée de l'application */}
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

        {/* TITRE */}
        <h2 className="register-title">Créer mon compte</h2>

        {/* FORMULAIRE */}
        <form className="register-form" onSubmit={handleSubmit} noValidate>
          {/* NOM */}
          <label>
            Nom
            <input
              type="text"
              placeholder="Entrez votre nom"
              autoComplete="family-name"
              required
              disabled={locked}
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              aria-invalid={!!errors.nom}
            />
            <FieldError messages={errors.nom} />
          </label>

          {/* PRÉNOMS */}
          <label>
            Prénoms
            <input
              type="text"
              placeholder="Entrez vos prénoms"
              autoComplete="given-name"
              required
              disabled={locked}
              value={prenoms}
              onChange={(e) => setPrenoms(e.target.value)}
              aria-invalid={!!errors.prenoms}
            />
            <FieldError messages={errors.prenoms} />
          </label>

          {/* NPI */}
          <label>
            NPI (Numéro Personnel d&apos;Identification)
            <input
              type="text"
              inputMode="numeric"
              placeholder="10 chiffres"
              maxLength={10}
              required
              disabled={locked}
              value={npi}
              onChange={(e) =>
                setNpi(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              aria-invalid={!!errors.npi}
            />
            <FieldError messages={errors.npi} />
          </label>

          {/* SEXE */}
          <label>
            Sexe
            <select
              required
              disabled={locked}
              value={sexe}
              onChange={(e) => setSexe(e.target.value)}
              aria-invalid={!!errors.sexe}
            >
              <option value="">Sélectionnez</option>
              <option value="M">Masculin</option>
              <option value="F">Féminin</option>
            </select>
            <FieldError messages={errors.sexe} />
          </label>

          {/* DATE DE NAISSANCE */}
          <label>
            Date de naissance
            <input
              type="date"
              required
              disabled={locked}
              max={new Date().toISOString().slice(0, 10)}
              value={dateNaissance}
              onChange={(e) => setDateNaissance(e.target.value)}
              aria-invalid={!!errors.date_naissance}
            />
            <FieldError messages={errors.date_naissance} />
          </label>

          {/* LIEU DE NAISSANCE */}
          <label>
            Lieu de naissance
            <input
              type="text"
              placeholder="Ville ou village de naissance"
              required
              disabled={locked}
              value={lieuNaissance}
              onChange={(e) => setLieuNaissance(e.target.value)}
              aria-invalid={!!errors.lieu_naissance}
            />
            <FieldError messages={errors.lieu_naissance} />
          </label>

          {/* COMMUNE (liste fournie par l'API) */}
          <label>
            Commune de résidence
            <select
              required
              disabled={locked || communesStatus !== "ready"}
              value={communeId}
              onChange={(e) => setCommuneId(e.target.value)}
              aria-invalid={!!errors.commune_id}
              aria-busy={communesStatus === "loading"}
            >
              <option value="">
                {communesStatus === "loading"
                  ? "Chargement des communes…"
                  : communesStatus === "error"
                    ? "Liste indisponible"
                    : "Sélectionnez votre commune"}
              </option>
              {communesParDepartement.map(([departement, items]) => (
                <optgroup key={departement} label={departement}>
                  {items.map((commune) => (
                    <option key={commune.id} value={commune.id}>
                      {commune.nom}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <FieldError messages={errors.commune_id} />
            {communesStatus === "error" && (
              <button
                type="button"
                className="link"
                onClick={() => void loadCommunes()}
              >
                Réessayer
              </button>
            )}
          </label>

          {/* ADRESSE (facultatif) */}
          <label>
            Adresse (facultatif)
            <input
              type="text"
              placeholder="Quartier, rue, repère"
              autoComplete="street-address"
              disabled={locked}
              value={adresse}
              onChange={(e) => setAdresse(e.target.value)}
              aria-invalid={!!errors.adresse}
            />
            <FieldError messages={errors.adresse} />
          </label>

          {/* TÉLÉPHONE (facultatif) */}
          <label>
            Téléphone (facultatif)
            <input
              type="tel"
              placeholder="+229 01 00 00 00 00"
              autoComplete="tel"
              disabled={locked}
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              aria-invalid={!!errors.telephone}
            />
            <FieldError messages={errors.telephone} />
          </label>

          {/* EMAIL */}
          <label>
            Email
            <input
              type="email"
              placeholder="Entrez votre email"
              autoComplete="email"
              required
              disabled={locked}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!errors.email}
            />
            <FieldError messages={errors.email} />
          </label>

          {/* MOT DE PASSE */}
          <label>
            Mot de passe
            <PasswordField
              placeholder="........."
              disabled={locked}
              value={password}
              onChange={setPassword}
              invalid={!!errors.password}
            />
            <FieldError messages={errors.password} />
          </label>

          {/* CONFIRMATION */}
          <label>
            Confirmation du mot de passe
            <PasswordField
              placeholder="Confirmez votre mot de passe"
              disabled={locked}
              value={confirm}
              onChange={setConfirm}
              invalid={!!errors.password_confirmation}
            />
            <FieldError messages={errors.password_confirmation} />
          </label>

          {/* BOUTON */}
          <button
            type="submit"
            className="register-submit"
            disabled={locked}
            aria-busy={loading}
          >
            {loading
              ? "Création du compte..."
              : done
                ? "Compte créé, redirection..."
                : "Créer mon compte"}
          </button>
        </form>

        {/* ==========================
            LIEN register
        =========================== */}

        <p className="register-bottom">
          Vous avez déjà un compte ?{" "}
          <Link className="link" href="/login">
            Connectez-vous
          </Link>
        </p>
      </div>

      {/* ==========================
          TOAST CONTAINER
          (à retirer d'ici, avec son import, si ton layout en contient déjà un :
          sinon les toasts s'affichent en double)
      =========================== */}
      <ToastContainer />
    </div>
  );
}
