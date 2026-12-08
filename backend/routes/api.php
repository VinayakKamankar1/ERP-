<?php

use App\Http\Controllers\Api\Admissions\AdmissionApplicationController;
use App\Http\Controllers\Api\Admissions\AdmissionDocumentController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\Faculty\FacultyController;
use App\Http\Controllers\Api\SuperAdmin\DashboardOverviewController;
use App\Http\Controllers\Api\SuperAdmin\UserManagementController;
use App\Http\Controllers\Api\V1\HealthController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login'])->name('api.login');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::post('/logout', [AuthController::class, 'logout'])->name('api.logout');

    Route::middleware(['active.user', 'role:Super Admin'])->group(function (): void {
        Route::get('/user', [AuthController::class, 'user'])->name('api.user');
        Route::get('/super-admin/dashboard/overview', DashboardOverviewController::class)
            ->name('api.super-admin.dashboard.overview');

        Route::prefix('/super-admin/users')->name('api.super-admin.users.')->group(function (): void {
            Route::get('/', [UserManagementController::class, 'index'])->name('index');
            Route::post('/', [UserManagementController::class, 'store'])->name('store');
            Route::get('/{user}', [UserManagementController::class, 'show'])->name('show');
            Route::put('/{user}', [UserManagementController::class, 'update'])->name('update');
            Route::patch('/{user}/status', [UserManagementController::class, 'updateStatus'])->name('status');
            Route::patch('/{user}/password', [UserManagementController::class, 'resetPassword'])->name('password');
        });
    });

    Route::middleware(['active.user'])->prefix('/admissions')->name('api.admissions.')->group(function (): void {
        Route::get('/overview', [AdmissionApplicationController::class, 'overview'])
            ->middleware('permission:admissions.view')
            ->name('overview');
        Route::get('/', [AdmissionApplicationController::class, 'index'])
            ->middleware('permission:admissions.view')
            ->name('index');
        Route::post('/', [AdmissionApplicationController::class, 'store'])
            ->middleware('permission:admissions.create')
            ->name('store');
        Route::get('/{application}', [AdmissionApplicationController::class, 'show'])
            ->middleware('permission:admissions.view')
            ->name('show');
        Route::put('/{application}', [AdmissionApplicationController::class, 'update'])
            ->middleware('permission:admissions.update')
            ->name('update');
        Route::post('/{application}/submit', [AdmissionApplicationController::class, 'submit'])
            ->middleware('permission:admissions.submit')
            ->name('submit');
        Route::patch('/{application}/status', [AdmissionApplicationController::class, 'changeStatus'])
            ->middleware('permission:admissions.review')
            ->name('status');
        Route::get('/{application}/history', [AdmissionApplicationController::class, 'history'])
            ->middleware('permission:admissions.view')
            ->name('history');

        Route::get('/{application}/documents', [AdmissionDocumentController::class, 'index'])
            ->middleware('permission:admissions.view')
            ->name('documents.index');
        Route::post('/{application}/documents', [AdmissionDocumentController::class, 'store'])
            ->middleware('permission:admissions.documents.upload')
            ->name('documents.store');
        Route::get('/{application}/documents/{document}/download', [AdmissionDocumentController::class, 'download'])
            ->middleware('permission:admissions.view')
            ->name('documents.download');
        Route::patch('/{application}/documents/{document}/verify', [AdmissionDocumentController::class, 'verify'])
            ->middleware('permission:admissions.documents.verify')
            ->name('documents.verify');
    });

    Route::middleware(['active.user'])->prefix('/faculty')->name('api.faculty.')->group(function (): void {
        Route::get('/overview', [FacultyController::class, 'overview'])
            ->middleware('permission:faculty.view')
            ->name('overview');
        Route::get('/options', [FacultyController::class, 'options'])
            ->middleware('permission:faculty.view')
            ->name('options');
        Route::get('/attendance', [FacultyController::class, 'allAttendance'])
            ->middleware('permission:faculty.attendance.view')
            ->name('attendance.all');
        Route::get('/', [FacultyController::class, 'index'])
            ->middleware('permission:faculty.view')
            ->name('index');
        Route::post('/', [FacultyController::class, 'store'])
            ->middleware('permission:faculty.create')
            ->name('store');
        Route::get('/{faculty}', [FacultyController::class, 'show'])
            ->middleware('permission:faculty.view')
            ->name('show');
        Route::put('/{faculty}', [FacultyController::class, 'update'])
            ->middleware('permission:faculty.update')
            ->name('update');
        Route::patch('/{faculty}/status', [FacultyController::class, 'updateStatus'])
            ->middleware('permission:faculty.status')
            ->name('status');

        Route::get('/{faculty}/departments', [FacultyController::class, 'departments'])
            ->middleware('permission:faculty.view')
            ->name('departments.index');
        Route::post('/{faculty}/departments', [FacultyController::class, 'assignDepartment'])
            ->middleware('permission:faculty.departments.assign')
            ->name('departments.assign');

        Route::get('/{faculty}/subjects', [FacultyController::class, 'subjects'])
            ->middleware('permission:faculty.view')
            ->name('subjects.index');
        Route::post('/{faculty}/subjects', [FacultyController::class, 'assignSubject'])
            ->middleware('permission:faculty.subjects.assign')
            ->name('subjects.assign');
        Route::patch('/{faculty}/subjects/{assignment}/deactivate', [FacultyController::class, 'deactivateSubject'])
            ->middleware('permission:faculty.subjects.assign')
            ->name('subjects.deactivate');

        Route::get('/{faculty}/attendance', [FacultyController::class, 'attendance'])
            ->middleware('permission:faculty.attendance.view')
            ->name('attendance.index');
        Route::post('/{faculty}/attendance', [FacultyController::class, 'recordAttendance'])
            ->middleware('permission:faculty.attendance.record')
            ->name('attendance.record');
    });
});

Route::prefix('v1')->group(function (): void {
    Route::get('/health', HealthController::class)->name('api.v1.health');
});
