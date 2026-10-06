<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class LogoutController extends Controller
{
    /**
     * POST /api/v1/auth/logout (authentifié)
     * Révoque uniquement le jeton utilisé pour cette requête : les autres
     * appareils de l'utilisateur restent connectés.
     */
    public function __invoke(Request $request): Response
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }
}
