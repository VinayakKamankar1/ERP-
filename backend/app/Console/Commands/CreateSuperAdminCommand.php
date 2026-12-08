<?php

namespace App\Console\Commands;

use App\Enums\AccountStatus;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class CreateSuperAdminCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:create-super-admin';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Securely create the single Super Admin account via interactive terminal prompts';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        if (! $this->input->isInteractive() && ! app()->runningUnitTests()) {
            $this->error('This command must be run in an interactive terminal session.');

            return self::FAILURE;
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $superAdminRole = Role::query()
            ->where('name', UserRole::SUPER_ADMIN->value)
            ->where('guard_name', 'web')
            ->first();

        if ($superAdminRole === null) {
            $this->error('The Super Admin role does not exist. Run php artisan db:seed --class=RoleSeeder first.');

            return self::FAILURE;
        }

        if (User::role(UserRole::SUPER_ADMIN->value)->exists()) {
            $this->error('A Super Admin account already exists. Duplicate Super Admin creation is prevented.');

            return self::FAILURE;
        }

        $name = trim((string) $this->ask('Administrator Name'));
        $email = Str::lower(trim((string) $this->ask('Administrator Email')));
        $password = (string) $this->secret('Password (minimum 8 characters)');
        $passwordConfirmation = (string) $this->secret('Confirm Password');

        $validator = Validator::make(
            [
                'name' => $name,
                'email' => $email,
                'password' => $password,
                'password_confirmation' => $passwordConfirmation,
            ],
            [
                'name' => ['required', 'string', 'min:2', 'max:255'],
                'email' => ['required', 'string', 'email:rfc', 'max:255', 'unique:users,email'],
                'password' => ['required', 'string', 'min:8', 'confirmed'],
            ],
            [
                'email.unique' => 'An account with this email address already exists.',
                'password.confirmed' => 'Password confirmation does not match.',
            ],
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $user = DB::transaction(function () use ($name, $email, $password, $superAdminRole): ?User {
            if (User::role(UserRole::SUPER_ADMIN->value)->lockForUpdate()->exists()) {
                return null;
            }

            $account = User::query()->create([
                'name' => $name,
                'email' => $email,
                'password' => $password,
                'status' => AccountStatus::ACTIVE,
                'email_verified_at' => now(),
            ]);

            $account->assignRole($superAdminRole);

            return $account;
        });

        if ($user === null) {
            $this->error('A Super Admin account already exists. Duplicate Super Admin creation is prevented.');

            return self::FAILURE;
        }

        $this->info('Super Admin account created successfully.');
        $this->line("ID: {$user->id}");
        $this->line("Name: {$user->name}");
        $this->line("Email: {$user->email}");
        $this->line('Role: '.UserRole::SUPER_ADMIN->value);

        return self::SUCCESS;
    }
}
