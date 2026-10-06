<?php

namespace App\Services;

use App\Enums\StatutDemande;
use App\Enums\TypeDActe;
use App\Exceptions\TransitionInterditeException;
use App\Models\Agent;
use App\Models\Demande;
use App\Models\TypeDemande;
use App\Models\Usager;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class DemandeService
{
    /**
     * Dépose une nouvelle demande pour un usager avec statut initial « déposée ».
     */
    public function deposer(Usager $usager, array $data): Demande
    {
        $typeActe = $data['type_acte'] instanceof TypeDActe
            ? $data['type_acte']
            : TypeDActe::from($data['type_acte']);

        $typeDemande = TypeDemande::where('code', $typeActe->codeTechnique())->first();

        // Si le type technique n'est pas trouvé, repli sur le premier type ou ID 1
        $typeDemandeId = $typeDemande ? $typeDemande->id : 1;

        return DB::transaction(function () use ($usager, $data, $typeActe, $typeDemandeId) {
            $demande = Demande::create([
                'reference' => 'DEM-' . now()->format('Y') . '-' . strtoupper(Str::random(8)),
                'usager_id' => $usager->id,
                'type_demande_id' => $typeDemandeId,
                'statut' => StatutDemande::DEPOSEE->codeDb(),
                'objet' => $typeActe->libelle(),
                'donnees' => [
                    'npi' => $data['npi'],
                    'type_acte' => $typeActe->value,
                    'nombre_copies' => (int) $data['nombre_copies'],
                ],
                'soumise_le' => now(),
            ]);

            DB::table('historique_statuts')->insert([
                'demande_id' => $demande->id,
                'statut_source' => null,
                'statut_cible' => StatutDemande::DEPOSEE->codeDb(),
                'auteur_id' => $usager->user_id,
                'commentaire' => 'Dépôt de la demande par l\'usager',
                'created_at' => now(),
            ]);

            DB::table('audit_logs')->insert([
                'user_id' => $usager->user_id,
                'action' => 'demande.deposee',
                'entite_type' => 'demande',
                'entite_id' => $demande->id,
                'ip' => request()?->ip(),
                'user_agent' => request()?->userAgent(),
                'payload' => json_encode(['reference' => $demande->reference, 'type_acte' => $typeActe->value]),
                'created_at' => now(),
            ]);

            return $demande;
        });
    }

    /**
     * Fait avancer le traitement d'une demande selon les règles de transitions strictes.
     */
    public function changerStatut(Demande $demande, Agent $agent, StatutDemande $cible, ?string $motif = null): Demande
    {
        $actuel = $demande->getStatutEnum();

        // 1. Vérifier si le statut actuel est final
        if ($actuel->estFinal()) {
            throw new TransitionInterditeException(
                "Cette demande est dans un statut final ({$actuel->value}) et ne peut plus être modifiée."
            );
        }

        // 2. Vérifier si la transition est permise
        if (! $actuel->peutPasserA($cible)) {
            throw new TransitionInterditeException(
                "Transition impossible : une demande au statut '{$actuel->value}' ne peut pas passer à '{$cible->value}'."
            );
        }

        // 3. Règle métier : un rejet doit TOUJOURS être motivé
        if ($cible === StatutDemande::REJETEE && (empty($motif) || trim($motif) === '')) {
            throw ValidationException::withMessages([
                'motif' => ['Un motif de rejet doit obligatoirement être renseigné.'],
            ]);
        }

        return DB::transaction(function () use ($demande, $agent, $actuel, $cible, $motif) {
            $demande->statut = $cible->codeDb();
            $demande->agent_id = $agent->id;

            if ($cible === StatutDemande::REJETEE) {
                $demande->motif_rejet = trim($motif);
            }

            if ($cible->estFinal()) {
                $demande->traitee_le = now();
            }

            $demande->save();

            DB::table('historique_statuts')->insert([
                'demande_id' => $demande->id,
                'statut_source' => $actuel->codeDb(),
                'statut_cible' => $cible->codeDb(),
                'auteur_id' => $agent->user_id,
                'commentaire' => $motif ?: "Statut modifié en '{$cible->value}' par l'agent",
                'created_at' => now(),
            ]);

            DB::table('audit_logs')->insert([
                'user_id' => $agent->user_id,
                'action' => 'demande.statut_modifie',
                'entite_type' => 'demande',
                'entite_id' => $demande->id,
                'ip' => request()?->ip(),
                'user_agent' => request()?->userAgent(),
                'payload' => json_encode([
                    'de' => $actuel->value,
                    'vers' => $cible->value,
                    'motif' => $motif,
                ]),
                'created_at' => now(),
            ]);

            return $demande;
        });
    }
}

