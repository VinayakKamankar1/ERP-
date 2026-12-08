<?php

namespace App\Services;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class AuthService
{
    private const MAX_ATTEMPTS = 5;

    private const DECAY_SECONDS = 60;

    /**
     * Authenticate a Super Admin user using stateful Sanctum session cookies.
     *
     * @throws ThrottleRequestsException
     * @throws AuthenticationException
     * @throws AccessDeniedHttpException
     */
    public function loginSuperAdmin(
        string $email,
        string $password,
        bool $remember,
        Request $request,
    ): User {
        $normalizedEmail = Str::lower(trim($email));
        $throttleKey = $this->throttleKey($normalizedEmail, (string) $request->ip());

        if (RateLimiter::tooManyAttempts($throttleKey, self::MAX_ATTEMPTS)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            throw new ThrottleRequestsException(
                "Too many login attempts. Please try again in {$seconds} seconds.",
                null,
                ['Retry-After' => (string) $seconds],
            );
        }

        $user = User::query()
            ->whereRaw('LOWER(email) = ?', [$normalizedEmail])
            ->first();

        if ($user === null || ! Hash::check($password, $user->password)) {
            RateLimiter::hit($throttleKey, self::DECAY_SECONDS);
            throw new AuthenticationException('Invalid email address or password.');
        }

        if ($user->status !== AccountStatus::ACTIVE) {
            RateLimiter::hit($throttleKey, self::DECAY_SECONDS);
            throw new AccessDeniedHttpException('Your account is not active. Please contact an administrator.');
        }

        if (! $user->hasRole(UserRole::SUPER_ADMIN->value)) {
            RateLimiter::hit($throttleKey, self::DECAY_SECONDS);
            throw new AccessDeniedHttpException('Access denied. Super Admin privileges are required.');
        }

        RateLimiter::clear($throttleKey);

        DB::transaction(function () use ($user, $remember, $request): void {
            Auth::guard('web')->login($user, $remember);

            if ($request->hasSession()) {
                $request->session()->regenerate();
            }

            $user->forceFill([
                'last_login_at' => now(),
            ])->save();
        });

        return $user->fresh();
    }

    /**
     * Invalidate the authenticated session and clear authentication state.
     */
    public function logout(Request $request): void
    {
        $user = $request->user();

        if ($user !== null && method_exists($user, 'currentAccessToken')) {
            $token = $user->currentAccessToken();
            if ($token !== null && method_exists($token, 'delete')) {
                $token->delete();
            }
        }

        if (Auth::guard('web')->check()) {
            Auth::guard('web')->logout();
        }

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        Auth::forgetGuards();
    }

    /**
     * Build a normalized rate-limiter key for login attempts.
     */
    private function throttleKey(string $email, string $ip): string
    {
        return Str::transliterate($email.'|'.$ip);
    }
}
