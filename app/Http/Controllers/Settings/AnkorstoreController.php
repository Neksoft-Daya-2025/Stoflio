<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\AnkorstoreConnection;
use App\Models\Store;
use App\Services\AnkorstoreClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AnkorstoreController extends Controller
{
    public function show(Request $request): \Inertia\Response
    {
        $user = $request->user();
        abort_unless($user && (in_array($user->type, ['superadmin', 'company'], true) || $user->can('manage-settings')), 403);
        return \Inertia\Inertia::render('integrations/ankorstore');
    }

    private function storeId(Request $request): int
    {
        $user = $request->user();
        abort_unless($user && $user->type !== 'superadmin'
            && ($user->type === 'company' || $user->can('manage-settings')), 403);
        $storeId = getCurrentStoreId($user);
        abort_unless($storeId && Store::whereKey($storeId)->where('user_id', $user->creatorId())->exists(), 403);
        if (!$request->isMethod('GET')) {
            $expected = $request->validate(['store_id' => ['required', 'integer', 'min:1']])['store_id'];
            abort_if((int) $expected !== (int) $storeId, 409, 'The selected store changed. Reload this page before continuing.');
        }
        return (int) $storeId;
    }

    private function environment(Request $request): string
    {
        return $request->validate(['environment' => ['required', Rule::in(['production', 'sandbox'])]])['environment'];
    }

    public function index(Request $request): JsonResponse
    {
        $storeId = $this->storeId($request);
        return response()->json(['store_id' => $storeId, 'connections' => AnkorstoreConnection::where('store_id', $storeId)
            ->get()->map(fn ($connection) => $connection->summary())]);
    }

    public function save(Request $request): JsonResponse
    {
        $storeId = $this->storeId($request);
        $environment = $this->environment($request);
        $data = $request->validate([
            'client_id' => ['nullable', 'string', 'max:255', 'regex:/^\S+$/'],
            'client_secret' => ['nullable', 'string', 'max:4096', 'regex:/^\S+$/'],
        ]);
        $connection = DB::transaction(function () use ($storeId, $environment, $data) {
            $connection = AnkorstoreConnection::firstOrCreate(['store_id' => $storeId, 'environment' => $environment]);
            $connection = AnkorstoreConnection::whereKey($connection->id)->lockForUpdate()->firstOrFail();
            foreach (['client_id', 'client_secret'] as $field) {
                if (!empty($data[$field])) {
                    $connection->$field = $data[$field];
                    $connection->account_id = null;
                    $connection->verified_at = null;
                }
            }
            if (!$connection->client_id || !$connection->client_secret) {
                throw ValidationException::withMessages(['client_secret' => 'Provide both a client ID and client secret for a new connection.']);
            }
            $connection->save();
            return $connection;
        });
        return response()->json(['message' => 'Ankorstore credentials saved securely. Sync is not active.', 'connection' => $connection->summary()]);
    }

    public function test(Request $request, AnkorstoreClient $client): JsonResponse
    {
        $storeId = $this->storeId($request);
        $environment = $this->environment($request);
        $connection = AnkorstoreConnection::where('store_id', $storeId)->where('environment', $environment)->first();
        if (!$connection || !$connection->client_id || !$connection->client_secret) {
            throw ValidationException::withMessages(['client_secret' => 'Save your Ankorstore credentials first.']);
        }
        $query = AnkorstoreConnection::whereKey($connection->id)
            ->where('client_id', $connection->getRawOriginal('client_id'))
            ->where('client_secret', $connection->getRawOriginal('client_secret'));
        try {
            $accountId = $client->accountId($connection->client_id, $connection->client_secret, $environment);
        } catch (\Throwable $exception) {
            $query->update(['account_id' => null, 'verified_at' => null]);
            return response()->json(['message' => 'Connection could not be verified. Check the saved credentials, environment and Ankorstore account access.'], 422);
        }
        if (!$query->update(['account_id' => $accountId, 'verified_at' => now()])) {
            return response()->json(['message' => 'Credentials changed during verification. Test the saved credentials again.'], 409);
        }
        return response()->json(['message' => 'Ankorstore account access verified. Product and order sync is not active.', 'connection' => $connection->fresh()->summary()]);
    }

    public function disconnect(Request $request): JsonResponse
    {
        $storeId = $this->storeId($request);
        $environment = $this->environment($request);
        AnkorstoreConnection::where('store_id', $storeId)->where('environment', $environment)->delete();
        return response()->json(['message' => 'Ankorstore credentials removed from this store.']);
    }
}
