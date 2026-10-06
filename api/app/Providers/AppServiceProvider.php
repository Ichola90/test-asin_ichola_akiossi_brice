<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
        {
            // Politique de mot de passe unique pour toute l'application.
            // `uncompromised()` interroge Have I Been Pwned : activé en production seulement.
            Password::defaults(fn() => app()->isProduction()
                ? Password::min(12)->mixedCase()->numbers()->symbols()->uncompromised()
                : Password::min(8));

            // Anti-abus à l'inscription : 5 / minute et 50 / jour par adresse IP.
            RateLimiter::for('register', fn(Request $request) => [
                Limit::perMinute(5)->by($request->ip()),
                Limit::perDay(50)->by($request->ip()),
            ]);
        }
    }
}
