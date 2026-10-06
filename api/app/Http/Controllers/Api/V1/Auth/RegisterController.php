<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Actions\Auth\RegisterUsager;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterUsagerRequest;
use App\Http\Resources\UsagerResource;
use Illuminate\Http\JsonResponse;

class RegisterController extends Controller
{
    /**
     * POST /api/v1/auth/register
     *
     * 201 Created : compte créé.   422 : données invalides.   429 : trop de tentatives.
     */
    public function __invoke(RegisterUsagerRequest $request, RegisterUsager $inscription): JsonResponse
    {
        $usager = $inscription->handle(
            $request->validated(),
            $request->ip(),
            $request->userAgent(),
        );

        $usager->load('commune');

        // Jeton Sanctum limité à l'espace usager.
        $token = $usager->user->createToken('inscription', ['usager'])->plainTextToken;

        return (new UsagerResource($usager))
            ->additional(['meta' => ['token' => $token, 'token_type' => 'Bearer']])
            ->response()
            ->setStatusCode(JsonResponse::HTTP_CREATED);
    }
}
