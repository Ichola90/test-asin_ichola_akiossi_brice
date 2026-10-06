<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Catalogue de 100 services pour la page "Démarches".
 *
 * Idempotent : relancer le seeder met à jour les services existants (clé : code)
 * au lieu de créer des doublons.
 *
 * Lancer : php artisan db:seed --class=ServiceSeeder
 */
class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();
        $rows = [];

        foreach ($this->services() as $index => [$code, $libelle, $description, $motsCles, $icone]) {
            $rows[] = [
                'code'        => $code,
                'libelle'     => $libelle,
                'description' => $description,
                'mots_cles'   => $motsCles,
                'icone'       => $icone,
                'ordre'       => $index + 1,
                'actif'       => true,
                'created_at'  => $now,
                'updated_at'  => $now,
            ];
        }

        DB::table('services')->upsert(
            $rows,
            ['code'],
            ['libelle', 'description', 'mots_cles', 'icone', 'ordre', 'actif', 'updated_at']
        );
    }

    /**
     * [code, libelle, description, mots_cles, icone (nom lucide)]
     */
    private function services(): array
    {
        return [
            // ── Identité & état civil (1-16) ─────────────────────────────
            ['ACTE_NAISSANCE', "Acte de naissance", "Obtention ou établissement d'un acte de naissance auprès du centre d'état civil.", "naissance, état civil, déclaration de naissance, bébé, enfant", 'baby'],
            ['EXTRAIT_NAISSANCE', "Extrait d'acte de naissance", "Demande d'un extrait d'acte de naissance pour une démarche administrative.", "extrait, naissance, copie, état civil", 'file-text'],
            ['ACTE_MARIAGE', "Acte de mariage", "Demande de copie ou d'extrait d'un acte de mariage.", "mariage, union, époux, épouse, état civil", 'heart-handshake'],
            ['ACTE_DECES', "Acte de décès", "Déclaration d'un décès et obtention de l'acte de décès.", "décès, mort, défunt, déclaration de décès, état civil", 'flower-2'],
            ['COPIE_INTEGRALE_ACTE', "Copie intégrale d'acte d'état civil", "Délivrance d'une copie intégrale d'un acte de naissance, de mariage ou de décès.", "copie intégrale, acte, état civil, archives", 'copy'],
            ['JUGEMENT_SUPPLETIF', "Jugement supplétif d'acte de naissance", "Requête au tribunal pour remplacer un acte de naissance manquant ou introuvable.", "jugement supplétif, tribunal, naissance, acte perdu, requête", 'gavel'],
            ['RECTIFICATION_ACTE', "Rectification d'acte d'état civil", "Correction d'une erreur sur un nom, une date ou un lieu dans un acte d'état civil.", "rectification, correction, erreur, nom, état civil", 'file-pen'],
            ['CERTIFICAT_CELIBAT', "Certificat de célibat", "Attestation de situation matrimoniale (célibat) pour un mariage ou un dossier administratif.", "célibat, situation matrimoniale, mariage, certificat", 'user'],
            ['CERTIFICAT_VIE', "Certificat de vie", "Attestation qu'une personne est en vie, souvent exigée pour le versement des pensions.", "certificat de vie, vie, pension, retraite, attestation", 'user-check'],
            ['CERTIFICAT_RESIDENCE', "Certificat de résidence", "Attestation du lieu de résidence délivrée par la mairie ou le chef de quartier.", "résidence, domicile, adresse, mairie, attestation", 'map-pin'],
            ['CERTIFICAT_NATIONALITE', "Certificat de nationalité", "Justificatif de la nationalité béninoise délivré par le tribunal.", "nationalité, béninois, tribunal, citoyenneté", 'flag'],
            ['CERTIFICAT_COUTUME', "Certificat de coutume", "Attestation de la coutume applicable, notamment pour un mariage avec un étranger.", "coutume, mariage, attestation, tradition", 'scroll-text'],
            ['NPI', "Numéro Personnel d'Identification (NPI)", "Enrôlement pour obtenir ou récupérer son NPI auprès de l'ANIP.", "NPI, ANIP, identification, enrôlement, numéro", 'fingerprint'],
            ['CARTE_IDENTITE', "Carte d'identité", "Demande ou renouvellement de la carte d'identité nationale.", "carte d'identité, CNI, pièce d'identité, renouvellement", 'id-card'],
            ['LEGALISATION_SIGNATURE', "Légalisation de signature", "Authentification d'une signature par l'autorité compétente.", "légalisation, signature, mairie, authentification", 'pen-line'],
            ['CERTIFICATION_CONFORMITE', "Certification conforme de documents", "Certification qu'une copie est conforme à l'original.", "certification, copie conforme, conforme, document", 'stamp'],

            // ── Voyage & migration (17-23) ───────────────────────────────
            ['PASSEPORT', "Passeport", "Première demande de passeport biométrique.", "passeport, biométrique, voyage, première demande", 'book-open'],
            ['RENOUVELLEMENT_PASSEPORT', "Renouvellement de passeport", "Renouvellement d'un passeport expiré ou remplacement après perte ou vol.", "renouvellement, passeport expiré, perte, vol", 'refresh-cw'],
            ['VISA_ENTREE', "Visa d'entrée", "Demande de visa pour entrer ou séjourner au Bénin.", "visa, étranger, entrée, séjour, voyage", 'plane'],
            ['CARTE_SEJOUR', "Carte de séjour", "Demande ou renouvellement de la carte de séjour d'un étranger résident.", "carte de séjour, résident, étranger, immigration", 'badge-check'],
            ['LAISSEZ_PASSER', "Laissez-passer", "Document de voyage temporaire en cas de perte de passeport ou d'urgence.", "laissez-passer, voyage, urgence, document de voyage", 'ticket'],
            ['AUTORISATION_SORTIE_MINEUR', "Autorisation de sortie de territoire pour mineur", "Autorisation permettant à un enfant mineur de quitter le pays.", "mineur, enfant, sortie, autorisation parentale, voyage", 'users'],
            ['CARTE_CONSULAIRE', "Carte consulaire", "Immatriculation consulaire des Béninois résidant à l'étranger.", "carte consulaire, diaspora, consulat, ambassade, étranger", 'globe'],

            // ── Justice & sécurité (24-32) ───────────────────────────────
            ['CASIER_JUDICIAIRE', "Casier judiciaire", "Demande d'un extrait de casier judiciaire (bulletin n°3).", "casier judiciaire, bulletin n°3, extrait, tribunal", 'shield-check'],
            ['ATTESTATION_NON_FAILLITE', "Attestation de non-faillite", "Attestation indiquant qu'une personne ou une entreprise n'est pas en faillite.", "faillite, non-faillite, tribunal de commerce, attestation", 'scale'],
            ['ASSISTANCE_JUDICIAIRE', "Assistance judiciaire", "Demande de prise en charge des frais de justice pour une personne à faibles revenus.", "assistance judiciaire, avocat, aide juridique, frais de justice", 'hand-helping'],
            ['EXPEDITION_JUGEMENT', "Expédition de jugement", "Obtention d'une copie exécutoire d'un jugement.", "jugement, expédition, copie exécutoire, greffe", 'gavel'],
            ['CERTIFICAT_NON_APPEL', "Certificat de non-appel", "Attestation qu'aucun appel n'a été formé contre une décision de justice.", "non-appel, non-opposition, jugement, greffe", 'file-check'],
            ['DEPOT_PLAINTE', "Dépôt de plainte", "Dépôt d'une plainte auprès des services compétents.", "plainte, police, gendarmerie, infraction", 'siren'],
            ['MAIN_COURANTE', "Main courante", "Déclaration enregistrée d'un fait sans plainte, par exemple une perte de document.", "main courante, déclaration de perte, perte, vol, police", 'clipboard-list'],
            ['AUTORISATION_PORT_ARME', "Autorisation de détention ou de port d'arme", "Demande d'autorisation pour détenir ou porter une arme.", "arme, port d'arme, détention, autorisation, chasse", 'shield-alert'],
            ['AUTORISATION_MANIFESTATION', "Autorisation de manifestation publique", "Déclaration ou autorisation pour un événement ou une manifestation sur la voie publique.", "manifestation, événement, rassemblement, voie publique", 'megaphone'],

            // ── Fiscalité & douanes (33-45) ──────────────────────────────
            ['IFU', "Identifiant Fiscal Unique (IFU)", "Immatriculation fiscale pour obtenir son IFU.", "IFU, impôts, numéro fiscal, immatriculation fiscale", 'receipt'],
            ['ATTESTATION_SITUATION_FISCALE', "Attestation de situation fiscale", "Attestation de régularité fiscale d'un contribuable.", "attestation fiscale, régularité fiscale, impôts, situation fiscale", 'file-check'],
            ['QUITUS_FISCAL', "Quitus fiscal", "Quitus prouvant l'absence de dette fiscale.", "quitus, impôts, dette fiscale, apurement", 'badge-check'],
            ['DECLARATION_IMPOT_REVENU', "Déclaration d'impôt sur le revenu", "Déclaration annuelle des revenus et paiement de l'impôt correspondant.", "impôt, revenu, déclaration, contribuable", 'calculator'],
            ['DECLARATION_TVA', "Déclaration de TVA", "Déclaration et paiement de la taxe sur la valeur ajoutée.", "TVA, taxe, déclaration, entreprise", 'percent'],
            ['PATENTE', "Patente", "Déclaration et paiement de la patente pour une activité commerciale.", "patente, commerce, taxe professionnelle, activité", 'store'],
            ['TAXE_FONCIERE', "Taxe foncière", "Paiement de la taxe foncière sur les propriétés bâties ou non bâties.", "taxe foncière, propriété, immeuble, impôt foncier", 'landmark'],
            ['DROITS_ENREGISTREMENT', "Droits d'enregistrement", "Enregistrement fiscal d'un acte (vente, bail, etc.) et paiement des droits.", "enregistrement, acte, vente, bail, droits", 'file-signature'],
            ['TIMBRE_FISCAL', "Timbre fiscal", "Achat des timbres fiscaux nécessaires à certaines démarches.", "timbre, fiscal, vignette, achat de timbre", 'stamp'],
            ['DECLARATION_DOUANE', "Déclaration en douane", "Déclaration de marchandises à l'importation ou à l'exportation.", "douane, importation, exportation, marchandises, déclaration", 'ship'],
            ['EXONERATION_DOUANIERE', "Exonération douanière", "Demande d'exonération de droits et taxes de douane.", "exonération, douane, droits de douane, franchise", 'package-check'],
            ['AGREMENT_IMPORT_EXPORT', "Agrément import-export", "Agrément pour exercer une activité d'import-export.", "import, export, agrément, commerce extérieur", 'container'],
            ['TAXE_VEHICULE', "Taxe sur les véhicules", "Paiement de la taxe annuelle sur les véhicules à moteur.", "taxe véhicule, vignette, voiture, moto, impôt", 'car'],


            ['CREATION_ENTREPRISE', "Création d'entreprise", "Formalités de création d'une entreprise individuelle ou d'une société.", "création d'entreprise, SARL, SA, startup, guichet unique, APIEx", 'building-2'],
            ['RCCM', "Registre du Commerce et du Crédit Mobilier (RCCM)", "Immatriculation d'un commerçant ou d'une société au RCCM.", "RCCM, registre du commerce, immatriculation, commerçant", 'book-marked'],
            ['MODIFICATION_STATUTS', "Modification des statuts d'une entreprise", "Changement de dénomination, de siège, de capital ou de dirigeant.", "modification, statuts, siège social, capital, dirigeant", 'file-pen'],
            ['RADIATION_ENTREPRISE', "Radiation ou dissolution d'entreprise", "Cessation d'activité et radiation du registre.", "radiation, dissolution, cessation, fermeture, liquidation", 'circle-x'],
            ['AGREMENT_ACTIVITE', "Agrément pour activité réglementée", "Agrément ou licence pour une activité soumise à autorisation préalable.", "agrément, licence, activité réglementée, autorisation", 'award'],
            ['CREATION_ASSOCIATION', "Création d'association", "Déclaration d'une association et obtention du récépissé.", "association, récépissé, déclaration, statuts, club", 'users-round'],
            ['CREATION_ONG', "Création d'ONG", "Enregistrement et agrément d'une organisation non gouvernementale.", "ONG, organisation, agrément, humanitaire", 'hand-heart'],
            ['CREATION_COOPERATIVE', "Création de coopérative", "Constitution et enregistrement d'une société coopérative.", "coopérative, groupement, agriculteurs, société coopérative", 'handshake'],
            ['ENREGISTREMENT_MARQUE', "Enregistrement de marque", "Dépôt d'une marque, d'un logo ou d'un nom commercial.", "marque, logo, propriété intellectuelle, OAPI, brevet", 'copyright'],
            ['LICENCE_DEBIT_BOISSONS', "Licence de débit de boissons", "Autorisation d'ouvrir ou d'exploiter un débit de boissons.", "licence, bar, buvette, boissons, débit", 'wine'],
            ['AUTORISATION_OCCUPATION_DOMAINE_PUBLIC', "Autorisation d'occupation du domaine public", "Autorisation d'installer un étal, un kiosque ou une activité sur le domaine public.", "domaine public, kiosque, étal, marché, occupation", 'map'],

            // ── Foncier & urbanisme (57-66) ──────────────────────────────
            ['TITRE_FONCIER', "Titre foncier", "Obtention d'un titre foncier pour une parcelle.", "titre foncier, parcelle, terrain, ANDF, propriété", 'home'],
            ['ATTESTATION_DETENTION_COUTUMIERE', "Attestation de détention coutumière", "Attestation de détention coutumière d'un terrain.", "détention coutumière, terrain, coutume, chef de village", 'map'],
            ['MUTATION_FONCIERE', "Mutation foncière", "Transfert de propriété d'un bien (vente, donation, succession).", "mutation, transfert, vente, donation, succession, terrain", 'arrow-left-right'],
            ['BORNAGE', "Bornage de parcelle", "Délimitation officielle d'une parcelle par un géomètre.", "bornage, délimitation, géomètre, parcelle, plan", 'ruler'],
            ['CERTIFICAT_URBANISME', "Certificat d'urbanisme", "Renseignements sur les règles d'urbanisme applicables à une parcelle.", "urbanisme, constructibilité, règles, parcelle", 'building'],
            ['PERMIS_CONSTRUIRE', "Permis de construire", "Autorisation de construire ou d'agrandir un bâtiment.", "permis de construire, construction, bâtiment, plan", 'hammer'],
            ['PERMIS_HABITER', "Permis d'habiter", "Attestation de conformité délivrée après la construction d'un bâtiment.", "permis d'habiter, conformité, construction, habitation", 'key-round'],
            ['APPROBATION_LOTISSEMENT', "Approbation de lotissement", "Approbation d'un plan de lotissement.", "lotissement, plan, lots, approbation, aménagement", 'layout-grid'],
            ['ATTESTATION_NON_LITIGE_FONCIER', "Attestation de non-litige foncier", "Attestation indiquant l'absence de litige connu sur un terrain.", "non-litige, litige, terrain, foncier, attestation", 'shield-check'],
            ['INSCRIPTION_HYPOTHEQUE', "Inscription d'hypothèque", "Inscription d'une hypothèque sur un bien immobilier.", "hypothèque, prêt, garantie, bien immobilier, banque", 'banknote'],

            // ── Transport & véhicules (67-75) ────────────────────────────
            ['PERMIS_CONDUIRE', "Permis de conduire", "Première demande de permis de conduire.", "permis de conduire, conduite, auto-école, examen", 'car'],
            ['RENOUVELLEMENT_PERMIS', "Renouvellement du permis de conduire", "Renouvellement d'un permis arrivé à expiration.", "renouvellement, permis, permis expiré", 'refresh-cw'],
            ['DUPLICATA_PERMIS', "Duplicata du permis de conduire", "Remplacement d'un permis perdu, volé ou détérioré.", "duplicata, permis perdu, vol, remplacement", 'copy'],
            ['CARTE_GRISE', "Carte grise", "Immatriculation d'un véhicule et délivrance de la carte grise.", "carte grise, immatriculation, véhicule, moto, voiture", 'file-text'],
            ['MUTATION_VEHICULE', "Changement de propriétaire de véhicule", "Mise à jour de la carte grise après une vente ou une cession.", "mutation véhicule, vente voiture, changement de propriétaire, carte grise", 'arrow-left-right'],
            ['VISITE_TECHNIQUE', "Visite technique", "Contrôle technique périodique d'un véhicule.", "visite technique, contrôle technique, véhicule, sécurité", 'wrench'],
            ['CERTIFICAT_NON_GAGE', "Certificat de non-gage", "Certificat attestant qu'un véhicule n'est pas gagé.", "non-gage, véhicule, gage, achat voiture", 'badge-check'],
            ['LICENCE_TRANSPORT_PUBLIC', "Licence de transport public", "Autorisation d'exploiter un véhicule de transport de personnes (taxi, bus, taxi-moto).", "licence, taxi, bus, transport public, taxi-moto, zémidjan", 'bus'],
            ['PLAQUE_IMMATRICULATION', "Plaque d'immatriculation", "Délivrance ou remplacement d'une plaque d'immatriculation.", "plaque, immatriculation, véhicule, remplacement", 'rectangle-horizontal'],

            // ── Social & santé (76-84) ───────────────────────────────────
            ['CNSS_IMMATRICULATION', "Immatriculation à la CNSS", "Immatriculation d'un travailleur ou d'un employeur à la sécurité sociale.", "CNSS, sécurité sociale, immatriculation, travailleur, employeur", 'shield'],
            ['PENSION_RETRAITE', "Pension de retraite", "Constitution du dossier de pension de retraite ou de réversion.", "retraite, pension, réversion, retraité, CNSS", 'piggy-bank'],
            ['ALLOCATION_FAMILIALE', "Allocations familiales", "Demande d'allocations familiales et de prestations liées aux enfants.", "allocation familiale, famille, enfants, prestations", 'users'],
            ['ASSURANCE_MALADIE', "Assurance maladie", "Inscription à un régime d'assurance maladie.", "assurance maladie, santé, couverture, mutuelle", 'heart-pulse'],
            ['CERTIFICAT_MEDICAL', "Certificat médical", "Délivrance d'un certificat médical pour un dossier administratif ou sportif.", "certificat médical, médecin, aptitude, santé", 'stethoscope'],
            ['CARTE_INVALIDITE', "Carte d'invalidité", "Reconnaissance du handicap et délivrance de la carte correspondante.", "handicap, invalidité, carte, personne handicapée", 'accessibility'],
            ['CARNET_VACCINATION', "Carnet de vaccination", "Obtention ou duplicata d'un carnet de vaccination.", "vaccination, carnet, vaccin, fièvre jaune, santé", 'syringe'],
            ['CERTIFICAT_INDIGENCE', "Certificat d'indigence", "Attestation d'indigence pour bénéficier d'une aide ou d'une exonération de frais.", "indigence, pauvreté, exonération, aide", 'hand-heart'],
            ['AIDE_SOCIALE', "Aide sociale", "Demande d'aide sociale ou de secours auprès des services sociaux.", "aide sociale, secours, vulnérable, assistance", 'heart'],

            // ── Éducation (85-91) ────────────────────────────────────────
            ['INSCRIPTION_SCOLAIRE', "Inscription scolaire", "Inscription ou réinscription d'un élève dans un établissement public.", "inscription, école, élève, rentrée, scolaire", 'school'],
            ['ATTESTATION_SCOLARITE', "Attestation de scolarité", "Attestation d'inscription dans un établissement scolaire ou universitaire.", "scolarité, attestation, élève, étudiant", 'file-text'],
            ['INSCRIPTION_EXAMEN_NATIONAL', "Inscription aux examens nationaux", "Inscription aux examens nationaux (CEP, BEPC, BAC).", "examen, CEP, BEPC, BAC, inscription, candidat", 'pencil'],
            ['BOURSE_ETUDES', "Bourse d'études", "Demande de bourse ou d'aide aux études.", "bourse, études, étudiant, aide, université", 'graduation-cap'],
            ['EQUIVALENCE_DIPLOME', "Équivalence de diplôme", "Reconnaissance d'équivalence d'un diplôme obtenu à l'étranger.", "équivalence, diplôme, étranger, reconnaissance", 'award'],
            ['DUPLICATA_DIPLOME', "Duplicata de diplôme", "Remplacement d'un diplôme perdu ou détérioré.", "duplicata, diplôme perdu, attestation de réussite", 'copy'],
            ['AUTHENTIFICATION_DIPLOME', "Authentification de diplôme", "Vérification de l'authenticité d'un diplôme.", "authentification, vérification, diplôme, faux", 'badge-check'],

            // ── Emploi (92-95) ───────────────────────────────────────────
            ['INSCRIPTION_DEMANDEUR_EMPLOI', "Inscription comme demandeur d'emploi", "Inscription auprès du service public de l'emploi.", "demandeur d'emploi, chômage, emploi, ANPE, insertion", 'search'],
            ['AUTORISATION_TRAVAIL_ETRANGER', "Autorisation de travail pour étranger", "Autorisation d'emploi d'un travailleur étranger.", "permis de travail, étranger, expatrié, autorisation", 'briefcase'],
            ['CONCOURS_FONCTION_PUBLIQUE', "Concours de la fonction publique", "Inscription aux concours de recrutement dans la fonction publique.", "concours, fonction publique, recrutement, candidature", 'clipboard-check'],
            ['DECLARATION_EMBAUCHE', "Déclaration d'embauche", "Déclaration d'embauche d'un salarié par l'employeur.", "embauche, salarié, employeur, déclaration, contrat", 'user-plus'],

            // ── Eau, énergie, environnement & citoyenneté (96-100) ───────
            ['BRANCHEMENT_EAU', "Branchement d'eau", "Demande de raccordement au réseau d'eau potable.", "eau, SONEB, raccordement, branchement, compteur", 'droplets'],
            ['BRANCHEMENT_ELECTRIQUE', "Branchement électrique", "Demande de raccordement au réseau d'électricité.", "électricité, SBEE, raccordement, compteur, branchement", 'zap'],
            ['CERTIFICAT_CONFORMITE_ENVIRONNEMENTALE', "Certificat de conformité environnementale", "Évaluation et certificat de conformité environnementale d'un projet.", "environnement, impact environnemental, conformité, ABE", 'leaf'],
            ['AUTORISATION_ABATTAGE', "Autorisation d'abattage d'arbres", "Autorisation d'abattre ou d'exploiter des arbres.", "abattage, arbres, forêt, bois, coupe", 'trees'],
            ['INSCRIPTION_LISTE_ELECTORALE', "Inscription sur la liste électorale", "Inscription ou mise à jour sur la liste électorale.", "électeur, liste électorale, vote, carte d'électeur", 'vote'],
        ];
    }
}
