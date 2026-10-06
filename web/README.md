# Plateforme de Gestion des Demandes d'Actes Administratifs — Frontend Web

Interface web moderne développée avec **Next.js (App Router)** et **Tailwind CSS** pour la dématérialisation et le suivi des demandes d'actes administratifs (Actes de naissance, Casiers judiciaires, Certificats de résidence).

---

## 1. Technologies Utilisées

- **Framework :** Next.js 16 (React 19, TypeScript)
- **Styling :** Tailwind CSS, Lucide React Icons
- **Gestion de Session & Sécurité :** Cookies HTTP + LocalStorage synchronisés, Middleware Next.js RBAC
- **Composants d'Interaction :** Modales dynamiques, notifications temps réel (React-Toastify)

---

## 2. Parcours & Architecture des Routes

### 2.1 Espace Public
- **`/` (Page d'accueil & Catalogue des Démarches) :**
  - Moteur de recherche multicritère en temps réel (mots-clés, thématiques de services, gratuit/payant, disponibilité).
  - Modal de dépôt direct d'acte administratif avec détection automatique du type d'acte.
  - Prise en charge des usagers non connectés : conservation du formulaire en session (`pending_demande`) et soumission automatique dès la connexion.
- **`/login` :** Authentification unifiée Usager & Agent avec redirection intelligente basée sur le rôle.
- **`/signup` :** Inscription usager complète avec validation du NPI (10 chiffres) et sélection de la commune.

### 2.2 Espace Usager (`/usager`)
- **`/usager/demandes` :**
  - Tableau de bord personnel avec indicateurs clés (Total, Déposées, En cours, Validées, Rejetées).
  - Dépôt de nouvelles demandes avec contrôle strict du NPI et du nombre d'exemplaires (1 à 5).
  - Filtre par statut, recherche instantanée par référence ou type d'acte, pagination serveur.
  - Modal de consultation détaillée de la demande et affichage immédiat du motif officiel en cas de rejet.
- **`/usager/profil` :**
  - Fiche d'identité complète de l'usager (NPI, état civil, commune de rattachement, coordonnées).

### 2.3 Espace Agent Instructeur (`/agent`)
- **`/agent/demandes` :**
  - Tableau de bord national de traitement des dossiers administratifs.
  - Prise en charge d'un dossier (« Déposée » $\rightarrow$ « En cours de traitement »).
  - Modal de validation définitive irréversible avec verrouillage automatique.
  - Modal de rejet avec **motif obligatoire** transmis à l'usager et consigné dans les logs d'audit.
- **`/agent/profil` :**
  - Fiche de l'agent (matricule officiel, grade, service d'affectation).

---

## 3. Installation et Démarrage

```bash
# 1. Installation des dépendances
npm install

# 2. Lancement du serveur de développement (port 3008 par défaut)
npm run dev

# 3. Build pour la production
npm run build
npm run start
```
