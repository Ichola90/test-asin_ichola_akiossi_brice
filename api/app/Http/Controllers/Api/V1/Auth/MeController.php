<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Resources\AuthUserResource;
use Illuminate\Http\Request;

class MeController extends Controller
{
    /** GET /api/v1/auth/me (authentifié) : compte et profil de l'utilisateur connecté. */
    public function __invoke(Request $request): AuthUserResource
    {
        return new AuthUserResource($request->user());
    }
}
