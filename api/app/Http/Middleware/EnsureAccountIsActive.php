<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Un compte désactivé après sa connexion perd l'accès immédiatement : son jeton
 * existe encore, mais il est refusé ici.
 */
class EnsureAccountIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && ! $user->is_active) {
            return response()->json(
                ['message' => "Ce compte est désactivé. Contactez l'administration."],
                Response::HTTP_FORBIDDEN,
            );
        }

        return $next($request);
    }
}
