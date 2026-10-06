<?php

namespace Tests\Feature;

use App\Enums\StatutDemande;
use App\Enums\TypeDActe;
use App\Models\Agent;
use App\Models\Commune;
use App\Models\Demande;
use App\Models\Service;
use App\Models\TypeDemande;
use App\Models\User;
use App\Models\Usager;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DemandeTest extends TestCase
{
    use RefreshDatabase;

    protected User $userUsager;
    protected Usager $usager;
    protected User $userAgent;
    protected Agent $agent;

    protected function setUp(): void
    {
        parent::setUp();

        $commune = Commune::firstOrCreate(
            ['nom' => 'Cotonou'],
            ['departement' => 'Littoral']
        );

        $service = Service::firstOrCreate(
            ['code' => 'ETAT_CIVIL'],
            [
                'libelle' => 'État Civil',
                'description' => 'Service état civil',
                'icone' => 'file-text',
                'actif' => true,
            ]
        );

        TypeDemande::firstOrCreate(
            ['code' => 'ACTE_NAISSANCE'],
            [
                'libelle' => 'Acte de naissance',
                'service_id' => $service->id,
                'delai_jours' => 3,
                'frais' => 1000.00,
                'actif' => true,
            ]
        );

        // Créer l'usager
        $this->userUsager = User::forceCreate([
            'email' => 'usager.test.' . uniqid() . '@example.com',
            'password' => bcrypt('Secret@2026'),
            'type_compte' => 'usager',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        $this->usager = $this->userUsager->usager()->forceCreate([
            'user_id' => $this->userUsager->id,
            'user_type' => 'usager',
            'npi' => '1234567890',
            'nom' => 'TESTEUR',
            'prenoms' => 'Jean',
            'sexe' => 'M',
            'date_naissance' => '1996-01-01',
            'lieu_naissance' => 'Cotonou',
            'commune_id' => $commune->id,
            'telephone' => '+22901000000',
        ]);

        // Créer l'agent
        $this->userAgent = User::forceCreate([
            'email' => 'agent.test.' . uniqid() . '@example.com',
            'password' => bcrypt('Secret@2026'),
            'type_compte' => 'agent',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        $this->agent = $this->userAgent->agent()->forceCreate([
            'user_id' => $this->userAgent->id,
            'user_type' => 'agent',
            'matricule' => 'AGT-' . rand(1000, 9999),
            'niveau' => 'Agent instructeur',
            'service_id' => $service->id,
            'nom' => 'OFFICIER',
            'prenoms' => 'Paul',
            'telephone' => '+22901111111',
        ]);
    }

    public function test_usager_peut_deposer_une_demande_avec_succes(): void
    {
        Sanctum::actingAs($this->userUsager, ['usager']);

        $response = $this->postJson('/api/v1/demandes', [
            'npi' => '1234567890',
            'type_acte' => 'acte de naissance',
            'nombre_copies' => 3,
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.npi', '1234567890')
            ->assertJsonPath('data.type_acte', 'acte de naissance')
            ->assertJsonPath('data.nombre_copies', 3)
            ->assertJsonPath('data.statut', 'déposée')
            ->assertJsonPath('data.statut_code', 'deposee')
            ->assertJsonStructure(['data' => ['id', 'reference', 'soumise_le']]);

        $this->assertDatabaseHas('demandes', [
            'usager_id' => $this->usager->id,
            'statut' => 'deposee',
        ]);
    }

    public function test_validation_npi_invalide(): void
    {
        Sanctum::actingAs($this->userUsager, ['usager']);

        // NPI trop court (9 chiffres)
        $this->postJson('/api/v1/demandes', [
            'npi' => '123456789',
            'type_acte' => 'acte de naissance',
            'nombre_copies' => 1,
        ])->assertStatus(422)->assertJsonValidationErrors(['npi']);

        // NPI contenant des lettres
        $this->postJson('/api/v1/demandes', [
            'npi' => '12345abcde',
            'type_acte' => 'acte de naissance',
            'nombre_copies' => 1,
        ])->assertStatus(422)->assertJsonValidationErrors(['npi']);
    }

    public function test_validation_type_acte_invalide(): void
    {
        Sanctum::actingAs($this->userUsager, ['usager']);

        $this->postJson('/api/v1/demandes', [
            'npi' => '1234567890',
            'type_acte' => 'permis de conduire',
            'nombre_copies' => 1,
        ])->assertStatus(422)->assertJsonValidationErrors(['type_acte']);
    }

    public function test_validation_nombre_copies_hors_bornes(): void
    {
        Sanctum::actingAs($this->userUsager, ['usager']);

        // 0 copie
        $this->postJson('/api/v1/demandes', [
            'npi' => '1234567890',
            'type_acte' => 'casier judiciaire',
            'nombre_copies' => 0,
        ])->assertStatus(422)->assertJsonValidationErrors(['nombre_copies']);

        // 6 copies (> 5)
        $this->postJson('/api/v1/demandes', [
            'npi' => '1234567890',
            'type_acte' => 'casier judiciaire',
            'nombre_copies' => 6,
        ])->assertStatus(422)->assertJsonValidationErrors(['nombre_copies']);
    }

    public function test_agent_ne_peut_pas_deposer_de_demande(): void
    {
        Sanctum::actingAs($this->userAgent, ['agent']);

        $this->postJson('/api/v1/demandes', [
            'npi' => '1234567890',
            'type_acte' => 'certificat de résidence',
            'nombre_copies' => 1,
        ])->assertStatus(403);
    }

    public function test_usager_consulte_ses_demandes_avec_filtre_et_tri(): void
    {
        Sanctum::actingAs($this->userUsager, ['usager']);

        // Créer 2 demandes
        $this->postJson('/api/v1/demandes', [
            'npi' => '1234567890',
            'type_acte' => 'acte de naissance',
            'nombre_copies' => 1,
        ])->assertCreated();

        $this->postJson('/api/v1/demandes', [
            'npi' => '1234567890',
            'type_acte' => 'certificat de résidence',
            'nombre_copies' => 2,
        ])->assertCreated();

        $response = $this->getJson('/api/v1/demandes');
        $response->assertOk()
            ->assertJsonStructure(['data', 'links', 'meta'])
            ->assertJsonCount(2, 'data');

        // Filtre par statut
        $this->getJson('/api/v1/demandes?statut=déposée')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $this->getJson('/api/v1/demandes?statut=validée')
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    public function test_cycle_de_vie_complet_vers_validation(): void
    {
        // 1. Usager dépose la demande
        Sanctum::actingAs($this->userUsager, ['usager']);
        $creation = $this->postJson('/api/v1/demandes', [
            'npi' => '1234567890',
            'type_acte' => 'acte de naissance',
            'nombre_copies' => 2,
        ])->assertCreated();

        $demandeId = $creation->json('data.id');

        // 2. Agent passe la demande à « en cours de traitement »
        Sanctum::actingAs($this->userAgent, ['agent']);
        $this->patchJson("/api/v1/demandes/{$demandeId}/statut", [
            'statut' => 'en cours de traitement',
        ])->assertOk()
            ->assertJsonPath('data.statut', 'en cours de traitement')
            ->assertJsonPath('data.statut_code', 'en_cours');

        // 3. Agent valide la demande
        $this->patchJson("/api/v1/demandes/{$demandeId}/statut", [
            'statut' => 'validée',
        ])->assertOk()
            ->assertJsonPath('data.statut', 'validée')
            ->assertJsonPath('data.statut_code', 'validee');
    }

    public function test_cycle_de_vie_avec_rejet_motive(): void
    {
        Sanctum::actingAs($this->userUsager, ['usager']);
        $creation = $this->postJson('/api/v1/demandes', [
            'npi' => '1234567890',
            'type_acte' => 'casier judiciaire',
            'nombre_copies' => 1,
        ])->assertCreated();

        $demandeId = $creation->json('data.id');

        Sanctum::actingAs($this->userAgent, ['agent']);
        // Passage en cours
        $this->patchJson("/api/v1/demandes/{$demandeId}/statut", [
            'statut' => 'en cours de traitement',
        ])->assertOk();

        // Rejet motivé
        $this->patchJson("/api/v1/demandes/{$demandeId}/statut", [
            'statut' => 'rejetée',
            'motif' => 'Pièce d\'identité illisible et adresse non certifiée.',
        ])->assertOk()
            ->assertJsonPath('data.statut', 'rejetée')
            ->assertJsonPath('data.motif_rejet', 'Pièce d\'identité illisible et adresse non certifiée.');
    }

    public function test_rejet_sans_motif_est_refuse_avec_422(): void
    {
        Sanctum::actingAs($this->userUsager, ['usager']);
        $creation = $this->postJson('/api/v1/demandes', [
            'npi' => '1234567890',
            'type_acte' => 'casier judiciaire',
            'nombre_copies' => 1,
        ])->assertCreated();

        $demandeId = $creation->json('data.id');

        Sanctum::actingAs($this->userAgent, ['agent']);
        $this->patchJson("/api/v1/demandes/{$demandeId}/statut", [
            'statut' => 'en cours de traitement',
        ])->assertOk();

        // Rejet SANS motif
        $this->patchJson("/api/v1/demandes/{$demandeId}/statut", [
            'statut' => 'rejetée',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['motif']);
    }

    public function test_saut_d_etape_interdit_retourne_409(): void
    {
        Sanctum::actingAs($this->userUsager, ['usager']);
        $creation = $this->postJson('/api/v1/demandes', [
            'npi' => '1234567890',
            'type_acte' => 'certificat de résidence',
            'nombre_copies' => 1,
        ])->assertCreated();

        $demandeId = $creation->json('data.id');

        // Tenter de passer de « déposée » directement à « validée »
        Sanctum::actingAs($this->userAgent, ['agent']);
        $this->patchJson("/api/v1/demandes/{$demandeId}/statut", [
            'statut' => 'validée',
        ])->assertStatus(409)
            ->assertJsonStructure(['message']);
    }

    public function test_demande_finale_non_modifiable_retourne_409(): void
    {
        Sanctum::actingAs($this->userUsager, ['usager']);
        $creation = $this->postJson('/api/v1/demandes', [
            'npi' => '1234567890',
            'type_acte' => 'acte de naissance',
            'nombre_copies' => 1,
        ])->assertCreated();

        $demandeId = $creation->json('data.id');

        Sanctum::actingAs($this->userAgent, ['agent']);
        $this->patchJson("/api/v1/demandes/{$demandeId}/statut", [
            'statut' => 'en cours de traitement',
        ])->assertOk();

        $this->patchJson("/api/v1/demandes/{$demandeId}/statut", [
            'statut' => 'validée',
        ])->assertOk();

        // Tenter de modifier une demande déjà validée
        $this->patchJson("/api/v1/demandes/{$demandeId}/statut", [
            'statut' => 'en cours de traitement',
        ])->assertStatus(409)
            ->assertJsonStructure(['message']);
    }

    public function test_usager_ne_peut_pas_modifier_le_statut(): void
    {
        Sanctum::actingAs($this->userUsager, ['usager']);
        $creation = $this->postJson('/api/v1/demandes', [
            'npi' => '1234567890',
            'type_acte' => 'acte de naissance',
            'nombre_copies' => 1,
        ])->assertCreated();

        $demandeId = $creation->json('data.id');

        $this->patchJson("/api/v1/demandes/{$demandeId}/statut", [
            'statut' => 'en cours de traitement',
        ])->assertStatus(403);
    }

    public function test_endpoint_statistiques_retourne_le_compteur(): void
    {
        Sanctum::actingAs($this->userUsager, ['usager']);

        $this->postJson('/api/v1/demandes', [
            'npi' => '1234567890',
            'type_acte' => 'acte de naissance',
            'nombre_copies' => 1,
        ])->assertCreated();

        $response = $this->getJson('/api/v1/demandes/statistiques');
        $response->assertOk()
            ->assertJsonStructure([
                'data' => [
                    'total',
                    'par_statut' => [
                        'déposée',
                        'en cours de traitement',
                        'validée',
                        'rejetée',
                    ],
                ],
            ]);
    }
}
