<?php

use App\Http\Controllers\Api\V1\Auth\EmailVerificationController;
use App\Http\Controllers\Api\V1\Auth\LoginController;
use App\Http\Controllers\Api\V1\Auth\LogoutController;
use App\Http\Controllers\Api\V1\Auth\MeController;
use App\Http\Controllers\Api\V1\Auth\RegisterController;
use App\Http\Controllers\Api\V1\CommuneController;
use App\Http\Controllers\Api\V1\DemandeController;
use App\Http\Controllers\Api\V1\ServiceController;
use App\Http\Controllers\Api\V1\TypeDemandeController;

use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    // Liste publique, nécessaire au formulaire d'inscription
    Route::get('communes', [CommuneController::class, 'index'])
        ->name('communes.index');

    // Catalogue public (page « Démarches », pas de connexion exigée)
    Route::middleware('throttle:60,1')->group(function () {

        // Services : lecture publique (seuls les services actifs sont visibles sans token)
        Route::get('services', [ServiceController::class, 'index'])
            ->name('services.index');
        Route::get('services/{service}', [ServiceController::class, 'show'])
            ->whereNumber('service')
            ->name('services.show');

        Route::post('services', [ServiceController::class, 'store'])
            ->name('services.store');


        Route::match(['put', 'patch'], 'services/{service}', [ServiceController::class, 'update'])
            ->whereNumber('service')
            ->name('services.update');

        Route::delete('services/{service}', [ServiceController::class, 'destroy'])
            ->whereNumber('service')
            ->name('services.destroy');

        // « filtres » est déclaré avant toute route à paramètre pour ne pas être pris pour un {id}
        Route::get('types-demande/filtres', [TypeDemandeController::class, 'filtres'])
            ->name('types-demande.filtres');

        Route::get('types-demande', [TypeDemandeController::class, 'index'])
            ->name('types-demande.index');
    });

    Route::prefix('auth')->group(function () {

        Route::post('register', RegisterController::class)
            ->middleware('throttle:3,1')
            ->name('auth.register');

        // Ce nom EXACT (`verification.verify`) est exigé par la notification de Laravel
        Route::get('email/verify/{id}/{hash}', [EmailVerificationController::class, 'verify'])
            ->whereNumber('id')
            ->middleware(['signed', 'throttle:6,1'])
            ->name('verification.verify');

        Route::post('login', LoginController::class)
            ->middleware('throttle:5,1')
            ->name('auth.login');
    });

    Route::middleware(['auth:sanctum', 'active'])->group(function () {
        Route::get('me', MeController::class)->name('auth.me');
        Route::get('auth/me', MeController::class);
        Route::post('logout', LogoutController::class)->name('auth.logout');
        Route::post('auth/logout', LogoutController::class);

        Route::post('email/resend', [EmailVerificationController::class, 'resend'])
            ->middleware('throttle:6,1')
            ->name('verification.send');

        // Gestion des demandes d'actes administratifs
        Route::get('demandes/statistiques', [DemandeController::class, 'statistiques'])
            ->name('demandes.statistiques');

        Route::get('demandes', [DemandeController::class, 'index'])
            ->name('demandes.index');

        Route::post('demandes', [DemandeController::class, 'store'])
            ->middleware('throttle:30,1')
            ->name('demandes.store');

        Route::get('demandes/{demande}', [DemandeController::class, 'show'])
            ->whereNumber('demande')
            ->name('demandes.show');

        Route::match(['patch', 'post'], 'demandes/{demande}/statut', [DemandeController::class, 'changerStatut'])
            ->whereNumber('demande')
            ->name('demandes.statut');

    });
});
