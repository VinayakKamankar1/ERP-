<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Throwable;

class SystemHealthService
{
    /**
     * Collect application and PostgreSQL database connectivity diagnostics.
     *
     * @return array{
     *     status: string,
     *     application: string,
     *     environment: string,
     *     laravel_version: string,
     *     php_version: string,
     *     database: array{connected: bool, driver: string, database: string|null},
     *     timestamp: string
     * }
     */
    public function getStatus(): array
    {
        $dbConnected = false;
        $dbDriver = (string) config('database.default');
        $dbName = config("database.connections.{$dbDriver}.database");

        try {
            DB::connection()->getPdo();
            DB::select('SELECT 1');
            $dbConnected = true;
        } catch (Throwable) {
            $dbConnected = false;
        }

        return [
            'status' => $dbConnected ? 'ok' : 'degraded',
            'application' => (string) config('app.name'),
            'environment' => (string) config('app.env'),
            'laravel_version' => app()->version(),
            'php_version' => PHP_VERSION,
            'database' => [
                'connected' => $dbConnected,
                'driver' => $dbDriver,
                'database' => is_string($dbName) ? $dbName : null,
            ],
            'timestamp' => now()->toIso8601String(),
        ];
    }
}
