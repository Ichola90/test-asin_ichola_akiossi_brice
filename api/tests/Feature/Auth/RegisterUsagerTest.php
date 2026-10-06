<?php

namespace Tests\Feature\Auth;

use App\Models\AuditLog;
use App\Models\Commune;
use App\Models\Usager;
use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class RegisterUsagerTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/api/v1/auth/register';

    private function payload(array $surcharge = []): array
    {
        $commune = Commune::firstOrCreate(['nom' => 'Cotonou', 'departement' => 'Littoral']);

        return array_merge([
            'email' => 'Xavier@Example.bj',
            'password' => 'MotDePasse#2026',
            'password_confirmation' => 'MotDePasse#2026',
            'npi' => '1234567890',
            'nom' => 'Akiossi',
            'prenoms' => 'Ichola Brice',
            'sexe' => 'M',
            'date_naissance' => '1995-04-12',
            'lieu_naissance' => 'Cotonou',
            'commune_id' => $commune->id,
            'telephone' => '+229 01 97 00 00 00',
        ], $surcharge);
    }

    public function test_inscription_reussie(): void
    {
        Notification::fake();

        $response = $this->postJson(self::URL, $this->payload());

        $response->assertCreated()
            ->assertJsonPath('data.npi', '1234567890')
            ->assertJsonPath('data.compte.type_compte', 'usager')
            ->assertJsonPath('data.compte.email_verifie', false)
            ->assertJsonPath('data.telephone', '+2290197000000')
            ->assertJsonPath('meta.token_type', 'Bearer')
            ->assertJsonMissingPath('data.compte.password');

        // E-mail normalisé en minuscules, mot de passe haché.
        $user = User::where('email', 'xavier@example.bj')->firstOrFail();
        $this->assertNotSame('MotDePasse#2026', $user->password);
        $this->assertTrue($user->is_active);

        $this->assertDatabaseHas('usagers', ['user_id' => $user->id, 'user_type' => 'usager', 'npi' => '1234567890']);
        $this->assertDatabaseHas('audit_logs', ['user_id' => $user->id, 'action' => 'inscription_usager']);

        Notification::assertSentTo($user, VerifyEmail::class);
    }

    public function test_le_client_ne_peut_pas_choisir_son_type_de_compte(): void
    {
        $this->postJson(self::URL, $this->payload([
            'type_compte' => 'agent',
            'is_active' => false,
        ]))->assertCreated();

        $user = User::where('email', 'xavier@example.bj')->firstOrFail();
        $this->assertSame('usager', $user->type_compte);
        $this->assertTrue($user->is_active);
    }

    public function test_champs_facultatifs_vides_sont_enregistres_en_null(): void
    {
        $this->postJson(self::URL, $this->payload(['telephone' => '   ', 'adresse' => '']))->assertCreated();

        $usager = Usager::firstOrFail();
        $this->assertNull($usager->telephone);
        $this->assertNull($usager->adresse);
    }

    public function test_npi_deja_utilise_est_refuse(): void
    {
        $this->postJson(self::URL, $this->payload())->assertCreated();

        $this->postJson(self::URL, $this->payload(['email' => 'autre@example.bj']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('npi');
    }

    public function test_email_deja_utilise_est_refuse_quelle_que_soit_la_casse(): void
    {
        $this->postJson(self::URL, $this->payload())->assertCreated();

        $this->postJson(self::URL, $this->payload(['email' => 'XAVIER@example.bj', 'npi' => '0987654321']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    public function test_donnees_invalides_sont_refusees_sans_rien_ecrire(): void
    {
        $this->postJson(self::URL, $this->payload([
            'npi' => '123',
            'sexe' => 'X',
            'date_naissance' => '2999-01-01',
            'commune_id' => 9,
            'password' => 'court',
            'password_confirmation' => 'autre',
        ]))->assertUnprocessable()
            ->assertJsonValidationErrors(['npi', 'sexe', 'date_naissance', 'commune_id', 'password']);

        $this->assertDatabaseCount('users', 0);
        $this->assertDatabaseCount('usagers', 0);
        $this->assertSame(0, AuditLog::count());
    }

    public function test_limitation_de_debit(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson(self::URL, []); // 422, mais compté
        }

        $this->postJson(self::URL, [])->assertTooManyRequests();
    }
}
