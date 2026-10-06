<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Actions\Auth\LoginUser;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\AuthUserResource;
use Illuminate\Http\JsonResponse;

class LoginController extends Controller
{
    /**
     * POST /api/v1/auth/login
     *
     * 200 : connecté.   401 : identifiants incorrects.   403 : compte désactivé.
     * 422 : données mal formées.   429 : trop de tentatives.
     */
    public function __invoke(LoginRequest $request, LoginUser $connexion): JsonResponse
    {
        [$user, $token] = $connexion->handle(
            $request->validated('email'),
            $request->validated('password'),
            $request->validated('device_name') ?? 'web',
            $request->ip(),
            $request->userAgent(),
        );

        return (new AuthUserResource($user))
            ->additional(['meta' => [
                'token' => $token->plainTextToken,
                'token_type' => 'Bearer',
                'expires_at' => $token->accessToken->expires_at?->toIso8601String(),
            ]])
            ->response();
    }
}
