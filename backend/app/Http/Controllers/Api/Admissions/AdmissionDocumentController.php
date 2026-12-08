<?php

namespace App\Http\Controllers\Api\Admissions;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admissions\UploadAdmissionDocumentRequest;
use App\Http\Requests\Admissions\VerifyAdmissionDocumentRequest;
use App\Http\Resources\Admissions\AdmissionDocumentResource;
use App\Models\AdmissionApplication;
use App\Models\AdmissionDocument;
use App\Services\AdmissionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class AdmissionDocumentController extends Controller
{
    public function __construct(
        private readonly AdmissionService $admissionService,
    ) {}

    public function index(Request $request, AdmissionApplication $application): JsonResponse
    {
        Gate::authorize('view', $application);

        $documents = $application->documents()->get();

        return response()->json([
            'success' => true,
            'data' => [
                'documents' => AdmissionDocumentResource::collection($documents)->resolve($request),
            ],
        ]);
    }

    public function store(
        UploadAdmissionDocumentRequest $request,
        AdmissionApplication $application,
    ): JsonResponse {
        Gate::authorize('uploadDocument', $application);

        $document = $this->admissionService->uploadDocument(
            application: $application,
            documentType: $request->validated('document_type'),
            file: $request->file('document'),
            actor: $request->user(),
        );

        return response()->json([
            'success' => true,
            'message' => 'Admission document uploaded successfully.',
            'data' => [
                'document' => (new AdmissionDocumentResource($document))->resolve($request),
            ],
        ], 201);
    }

    public function download(
        AdmissionApplication $application,
        AdmissionDocument $document,
    ): BinaryFileResponse {
        Gate::authorize('view', $application);

        $filePath = $this->admissionService->getDocumentFilePath($application, $document);

        return response()->download($filePath, $document->original_file_name);
    }

    public function verify(
        VerifyAdmissionDocumentRequest $request,
        AdmissionApplication $application,
        AdmissionDocument $document,
    ): JsonResponse {
        Gate::authorize('verifyDocument', $application);

        $validated = $request->validated();

        $verified = $this->admissionService->verifyDocument(
            application: $application,
            document: $document,
            verificationStatus: $validated['verification_status'],
            remarks: $validated['verification_remarks'] ?? null,
            actor: $request->user(),
        );

        return response()->json([
            'success' => true,
            'message' => "Document marked as {$verified->verification_status->value}.",
            'data' => [
                'document' => (new AdmissionDocumentResource($verified))->resolve($request),
            ],
        ]);
    }
}
