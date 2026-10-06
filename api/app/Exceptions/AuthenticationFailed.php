<?php

namespace App\Exceptions;

use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpKernel\Exception\HttpException;

/**
 * Échec de connexion. Se rend elle-même en JSON : même format en développement
 * (APP_DEBUG=true) et en production, sans trace dans la réponse.
 */
final class AuthenticationFailed extends HttpException
{
    private ?int $retryAfter = null;

    public static function identifiantsIncorrects(): self
    {
        return new self(401, 'Identifiants incorrects.');
    }

    public static function compteDesactive(): self
    {
        return new self(403, "Ce compte est désactivé. Contactez l'administration.");
    }

    public static function tropDeTentatives(int $secondes): self
    {
        $e = new self(
            429,
            "Trop de tentatives de connexion. Réessayez dans {$secondes} secondes.",
            null,
            ['Retry-After' => (string) $secondes],
        );
        $e->retryAfter = $secondes;

        return $e;
    }

    public function render(): JsonResponse
    {
        return response()->json(
            array_filter(
                ['message' => $this->getMessage(), 'retry_after' => $this->retryAfter],
                fn($valeur) => $valeur !== null,
            ),
            $this->getStatusCode(),
            $this->getHeaders(),
        );
    }
}
