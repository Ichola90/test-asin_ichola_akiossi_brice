# Étude de Cas Technique — DEP / ASIN 2026
## Plateforme de Gestion des Demandes d'Actes Administratifs

Ce projet implémente une solution robuste pour la gestion et le suivi des demandes d'actes administratifs (actes de naissance, casiers judiciaires, certificats de résidence) déposées par les usagers et instruites par les agents administratifs.

**Stack Technique :**
- **Backend :** Laravel 12 (PHP 8.2+), PostgreSQL, Laravel Sanctum
- **Frontend :** Next.js 16 (App Router), React 19, Tailwind CSS, TypeScript

---

## 1. Installation et Démarrage

### Prérequis
- PHP 8.2 ou supérieur avec extensions `pgsql`, `pdo_pgsql`, `sqlite3`
- PostgreSQL opérationnel
- Node.js 18+ et npm
- Composer

### 1.1 Backend (Laravel API)

```bash
cd api

# 1. Installation des dépendances PHP
composer install

# 2. Configuration de l'environnement
cp .env.example .env # si le fichier n'existe pas déjà
php artisan key:generate

# Configurer vos accès PostgreSQL dans le fichier .env :
# DB_CONNECTION=pgsql
# DB_HOST=127.0.0.1
# DB_PORT=5432
# DB_DATABASE=test_case
# DB_USERNAME=postgres
# DB_PASSWORD=Nicekido90

# 3. Exécution des migrations et des seeders
php artisan migrate --force
php artisan db:seed
# Ou individuellement par classe :
# php artisan db:seed --class=CommuneSeeder
# php artisan db:seed --class=ServiceSeeder
# php artisan db:seed --class=TypeDemandeSeeder
# php artisan db:seed --class=UsagerSeeder
# php artisan db:seed --class=AgentSeeder

# 4. Lancement du serveur API
php artisan serve --port=8000
```

> **Comptes de test pré-configurés (seeders) :**
> - **Compte Usager :** `fiacre.dossou.usager@example.com` / `Usager@2026` (NPI : `1234567890`)
> - **Compte Agent :** `fiacre.akiossi.agent@example.com` / `Agent@2026`

### 1.2 Frontend (Next.js)

```bash
cd web

# 1. Installation des dépendances JavaScript
npm install

# 2. Vérification de l'environnement (.env.local)
# NEXT_PUBLIC_API_URL=http://127.0.0.1:8000

# 3. Lancement du serveur de développement
npm run dev
```

L'application web est accessible sur `http://localhost:3008` (ou le port indiqué par Next.js).

---

## 2. Description de l'API Conçue

Tous les endpoints protégés exigent un jeton Bearer dans l'en-tête : `Authorization: Bearer <token>`.

| Méthode | Route | Rôle requis | Corps (Payload) | Réponses de succès | Codes d'erreur |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Public | `{ "email": "...", "password": "...", "device_name": "web" }` | `200 OK` + Token Sanctum & profil | `422` (validation), `401` (identifiants), `429` (rate limit) |
| `GET` | `/api/v1/demandes` | Usager / Agent | Paramètres query optionnels : `?statut=déposée&page=1&per_page=10` | `200 OK` (Liste paginée des demandes avec liens et métadonnées) | `401` (non authentifié) |
| `POST` | `/api/v1/demandes` | Usager uniquement | `{ "npi": "1234567890", "type_acte": "acte de naissance", "nombre_copies": 2 }` | `201 Created` (Demande créée avec référence et statut « déposée ») | `422` (NPI invalide, copies hors [1,5], type invalide), `403` (si agent tente de déposer) |
| `GET` | `/api/v1/demandes/{id}` | Usager (propriétaire) / Agent | Aucun | `200 OK` (Détail complet de la demande) | `404` (introuvable), `403` (demande d'un autre usager) |
| `PATCH` | `/api/v1/demandes/{id}/statut` | Agent uniquement | `{ "statut": "en cours de traitement" }` ou `{ "statut": "rejetée", "motif": "Pièce illisible" }` | `200 OK` (Demande mise à jour avec nouvel état et horodatage) | `422` (motif manquant lors d'un rejet), `409` (transition interdite ou demande déjà finale), `403` (réservé agent) |
| `GET` | `/api/v1/demandes/statistiques` | Usager / Agent | Aucun | `200 OK` (`{ "total": X, "par_statut": { "déposée": A, ... } }`) | `401` (non authentifié) |

### Format des erreurs JSON
Les erreurs retournent une structure JSON cohérente et explicite en français :
```json
{
  "message": "Transition impossible : une demande au statut 'déposée' ne peut pas passer à 'validée'."
}
```

---

## 3. Ce qui Fonctionne (Réalisations)

1. **Cycle de vie strict et Enums PHP 8.1 :**
   - Implémentation de `TypeDActe` (`acte de naissance`, `casier judiciaire`, `certificat de résidence`).
   - Implémentation de `StatutDemande` (`déposée` → `en cours de traitement` → `validée` OU `rejetée`).
   - Centralisation des règles de transition dans `peutPasserA(StatutDemande $cible)` : interdiction formelle de saut d'étape et de retour en arrière.
   - Les statuts finaux (`validée`, `rejetée`) sont verrouillés (rejet avec code HTTP `409 Conflict`).
2. **Règles de validation côté serveur (FormRequests) :**
   - NPI : exactement 10 chiffres validé par regex (`^\d{10}$`).
   - Type d'acte : validation stricte via `Rule::enum(TypeDActe::class)`.
   - Copies : compris entre 1 et 5 (`between:1,5`).
   - Motif obligatoire en cas de rejet (validé à la fois en FormRequest et dans le Service avec code `422`).
3. **Architecture logicielle conforme :**
   - Contrôleur fin (`DemandeController`), FormRequests dédiées, Service métier centralisé (`DemandeService`), Politiques de sécurité (`DemandePolicy`), API Resource (`DemandeResource`).
   - Traçabilité complète : insertion dans `historique_statuts` et `audit_logs` lors de chaque création ou transition.
4. **Bonus et Frontend implémentés :**
   - Pagination des demandes (20 max par page, paramètre `per_page` et navigation `page`).
   - Endpoint de statistiques `/api/v1/demandes/statistiques` donnant le décompte par statut.
   - Suite complète de tests automatisés (13 tests Feature couvrant 100% des règles de gestion, assertions de validation, permissions et cycle de vie).
   - Écran Usager réactif Next.js (`/usager/demandes`) : statistiques personnelles, dépôt de demande avec validation NPI instantanée, filtre de statut, consultation du détail et pagination.
   - Écran Agent complet Next.js (`/agent/demandes`) : tableau de bord d'instruction des actes administratifs, statistiques globales, recherche en temps réel (référence, usager, NPI), prise en charge (« en cours »), validation définitive, modal de rejet avec motif obligatoire (422 si omis), verrouillage automatique des demandes finales.
   - Middleware de routage Next.js avec contrôle d'accès RBAC et redirections intelligentes selon le rôle (`usager` vs `agent`).

---

## 4. Ce qui Manque et Pourquoi (Transparence)

- **Téléversement de pièces jointes (fichiers PDF / images) :**
  - *Raison :* Le modèle de données et la base supportent la table `documents`, mais le sujet priorisait explicitement le socle de gestion textuelle des demandes (NPI, type, copies, statut) dans le temps imparti.
- **Notifications par email en temps réel :**
  - *Raison :* Non exigé dans les spécifications obligatoires du sujet. L'historique d'état civil en base et les logs d'audit sécurisés (`audit_logs`) sont en revanche déjà enregistrés.

---

## 5. Comment Lancer les Tests

Pour exécuter la suite de tests automatisés (PHPUnit / Pest) :

```bash
cd api

# Exécuter l'ensemble de la suite de tests des demandes
php artisan test --filter=DemandeTest
```

### Résultat attendu :
```
PASS  Tests\Feature\DemandeTest
✓ usager peut deposer une demande avec succes
✓ validation npi invalide
✓ validation type acte invalide
✓ validation nombre copies hors bornes
✓ agent ne peut pas deposer de demande
✓ usager consulte ses demandes avec filtre et tri
✓ cycle de vie complet vers validation
✓ cycle de vie avec rejet motive
✓ rejet sans motif est refuse avec 422
✓ saut d etape interdit retourne 409
✓ demande finale non modifiable retourne 409
✓ usager ne peut pas modifier le statut
✓ endpoint statistiques retourne le compteur

Tests:  13 passed (74 assertions)
```

Pour tester manuellement via `curl` :

```bash
# 1. Connexion Usager pour obtenir un token
curl -X POST http://127.0.0.1:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"email":"fiacre.dossou.usager@example.com","password":"Usager@2026","device_name":"cli"}'

# 2. Dépôt d'une demande avec le token usager
curl -X POST http://127.0.0.1:8000/api/v1/demandes \
  -H "Authorization: Bearer <TOKEN_USAGER>" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"npi":"1234567890","type_acte":"acte de naissance","nombre_copies":3}'

# 3. Connexion Agent
curl -X POST http://127.0.0.1:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"email":"fiacre.akiossi.agent@example.com","password":"Agent@2026","device_name":"cli"}'

# 4. Passage en cours de traitement par l'agent
curl -X PATCH http://127.0.0.1:8000/api/v1/demandes/<ID_DEMANDE>/statut \
  -H "Authorization: Bearer <TOKEN_AGENT>" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"statut":"en cours de traitement"}'

# 5. Validation finale de la demande
curl -X PATCH http://127.0.0.1:8000/api/v1/demandes/<ID_DEMANDE>/statut \
  -H "Authorization: Bearer <TOKEN_AGENT>" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"statut":"validée"}'
```

