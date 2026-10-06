<?php

namespace Tests\Feature\Auth;

use App\Models\Commune;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LoginTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/api/v1/auth/login';
    private const MOT_DE_PASSE = 'MotDePasse#2026';

    private function creerUsager(array $surcharge = []): User
    {
        $commune = Commune::firstOrCreate(['nom' => 'Cotonou', 'departement' => 'Littoral']);

        $user = User::forceCreate(array_merge([
            'email' => 'xavier@example.bj',
            'password' => self::MOT_DE_PASSE,
            'type_compte' => User::TYPE_USAGER,
            'is_active' => true,
            'email_verified_at' => now(),
        ], $surcharge));

        $user->usager()->create([
            'npi' => '1234567890',
            'nom' => 'Akiossi',
            'prenoms' => 'Ichola Brice',
            'sexe' => 'M',
            'date_naissance' => '1995-04-12',
            'lieu_naissance' => 'Cotonou',
            'commune_id' => $commune->id,
        ]);

        return $user;
    }

    private function seConnecter(string $email = 'xavier@example.bj', string $motDePasse = self::MOT_DE_PASSE)
    {
        return $this->postJson(self::URL, ['email' => $email, 'password' => $motDePasse]);
    }

    public function test_connexion_reussie(): void
    {
        $user = $this->creerUsager();

        $this->seConnecter()
            ->assertOk()
            ->assertJsonPath('data.email', 'xavier@example.bj')
            ->assertJsonPath('data.type_compte', 'usager')
            ->assertJsonPath('data.email_verifie', true)
            ->assertJsonPath('data.profil.npi', '1234567890')
            ->assertJsonPath('data.profil.commune.nom', 'Cotonou')
            ->assertJsonPath('meta.token_type', 'Bearer')
            ->assertJsonStructure(['meta' => ['token', 'expires_at']])
            ->assertJsonMissingPath('data.password');

        $this->assertNotNull($user->fresh()->last_login_at);
        $this->assertDatabaseHas('audit_logs', ['user_id' => $user->id, 'action' => 'connexion']);
        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    public function test_l_email_est_insensible_a_la_casse(): void
    {
        $this->creerUsager();

        $this->seConnecter('XAVIER@Example.BJ')->assertOk();
    }

    public function test_mauvais_mot_de_passe_et_email_inconnu_donnent_la_meme_reponse(): void
    {
        $user = $this->creerUsager();

        $mauvaisMotDePasse = $this->seConnecter('xavier@example.bj', 'MauvaisMotDePasse#1');
        $emailInconnu = $this->seConnecter('inconnu@example.bj', 'MauvaisMotDePasse#1');

        $mauvaisMotDePasse->assertUnauthorized();
        $emailInconnu->assertUnauthorized();
        $this->assertSame($mauvaisMotDePasse->json(), $emailInconnu->json());

        // L'échec d'un vrai compte est tracé, pas celui d'un e-mail inconnu.
        $this->assertDatabaseHas('audit_logs', ['user_id' => $user->id, 'action' => 'connexion_echouee']);
        $this->assertDatabaseCount('audit_logs', 1);
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_compte_desactive_est_refuse_avec_le_bon_mot_de_passe(): void
    {
        $this->creerUsager(['is_active' => false]);

        $this->seConnecter()->assertForbidden();
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_compte_desactive_ne_revele_rien_avec_un_mauvais_mot_de_passe(): void
    {
        $this->creerUsager(['is_active' => false]);

        $this->seConnecter('xavier@example.bj', 'MauvaisMotDePasse#1')->assertUnauthorized();
    }

    public function test_blocage_apres_cinq_echecs(): void
    {
        $this->creerUsager();

        for ($i = 0; $i < 5; $i++) {
            $this->seConnecter('xavier@example.bj', 'MauvaisMotDePasse#1')->assertUnauthorized();
        }

        // Même avec le bon mot de passe, le compte est bloqué un moment.
        $this->seConnecter()
            ->assertTooManyRequests()
            ->assertHeader('Retry-After')
            ->assertJsonStructure(['message', 'retry_after']);
    }

    public function test_donnees_mal_formees(): void
    {
        $this->postJson(self::URL, ['email' => 'pas-un-email'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_me_exige_un_jeton(): void
    {
        $this->getJson('/api/v1/auth/me')->assertUnauthorized();
    }

    public function test_me_retourne_le_compte_connecte(): void
    {
        $this->creerUsager();
        $token = $this->seConnecter()->json('meta.token');

        $this->withToken($token)->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'xavier@example.bj')
            ->assertJsonPath('data.profil.nom', 'Akiossi');
    }

    public function test_deconnexion_revoque_le_jeton(): void
    {
        $this->creerUsager();
        $token = $this->seConnecter()->json('meta.token');
        $this->assertDatabaseCount('personal_access_tokens', 1);

        $this->withToken($token)->postJson('/api/v1/auth/logout')->assertNoContent();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_un_compte_desactive_apres_connexion_perd_l_acces(): void
    {
        $user = $this->creerUsager();
        $token = $this->seConnecter()->json('meta.token');

        $user->forceFill(['is_active' => false])->save();

        $this->withToken($token)->getJson('/api/v1/auth/me')->assertForbidden();
    }
}
