<?php

namespace App\Actions\Auth;

use App\Exceptions\AuthenticationFailed;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Laravel\Sanctum\NewAccessToken;

/**
 * Connexion d'un compte (usager OU agent) et émission d'un jeton d'API.
 */
final class LoginUser
{
    /** Échecs autorisés par couple e-mail + IP avant blocage. */
    private const MAX_ATTEMPTS = 5;

    /** Durée (secondes) pendant laquelle les échecs sont comptés / le blocage dure. */
    private const WINDOW_SECONDS = 60;

    /**
     * Hash bcrypt valide, calculé sur une valeur factice. Quand l'e-mail
     * est inconnu, on vérifie quand même contre lui : la réponse prend le même
     * temps que pour un vrai compte, ce qui empêche de deviner quels e-mails
     * existent en mesurant les délais.
     */
    private const DUMMY_HASH = '$2y$12$JreYuWzoecTJkc5zRpsbvOO/EfdSXevh3Nj4bv2/xHYAAsXXmQ66m';

    /**
     * @return array{0: User, 1: NewAccessToken}
     *
     * @throws AuthenticationFailed
     */
    public function handle(
        string $email,
        string $password,
        string $deviceName,
        ?string $ip,
        ?string $userAgent,
    ): array {
        $cle = 'login:' . Str::lower($email) . '|' . $ip;

        if (RateLimiter::tooManyAttempts($cle, self::MAX_ATTEMPTS)) {
            throw AuthenticationFailed::tropDeTentatives(RateLimiter::availableIn($cle));
        }

        $user = User::where('email', $email)->first();

        // Toujours exécuté, que le compte existe ou non (voir DUMMY_HASH).
        $motDePasseValide = Hash::check($password, $user?->password ?? self::DUMMY_HASH);

        if (! $user || ! $motDePasseValide) {
            RateLimiter::hit($cle, self::WINDOW_SECONDS);

            // Pas de ligne d'audit pour un e-mail inconnu : table non remplissable par un inconnu.
            if ($user) {
                $this->journaliser($user, 'connexion_echouee', $ip, $userAgent);
            }

            // Même réponse dans les deux cas : on ne révèle pas si l'e-mail existe.
            throw AuthenticationFailed::identifiantsIncorrects();
        }

        // Testé APRÈS le mot de passe : l'état d'un compte n'est dit qu'à son propriétaire.
        if (! $user->is_active) {
            throw AuthenticationFailed::compteDesactive();
        }

        RateLimiter::clear($cle);

        DB::transaction(function () use ($user, $password, $ip, $userAgent): void {
            // Met à jour le hash si l'algorithme ou le coût de bcrypt a changé.
            if (Hash::needsRehash($user->password)) {
                $user->password = $password;
            }

            $user->last_login_at = now();
            $user->saveQuietly();

            $this->journaliser($user, 'connexion', $ip, $userAgent);
        });

        return [$user, $user->issueApiToken($deviceName)];
    }

    private function journaliser(User $user, string $action, ?string $ip, ?string $userAgent): void
    {
        AuditLog::create([
            'user_id' => $user->id,
            'action' => $action,
            'entite_type' => 'user',
            'entite_id' => $user->id,
            'ip' => $ip,
            'user_agent' => $userAgent,
            'payload' => null,
        ]);
    }
}
