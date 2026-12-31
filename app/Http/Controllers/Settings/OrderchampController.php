<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\OrderchampConnection;
use App\Models\Store;
use App\Services\OrderchampClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class OrderchampController extends Controller
{
    public function integrations(Request $request): \Inertia\Response
    {
        $this->authorizePage($request);
        return \Inertia\Inertia::render('integrations/index');
    }

    public function show(Request $request): \Inertia\Response
    {
        $this->authorizePage($request);
        return \Inertia\Inertia::render('integrations/orderchamp');
    }

    private function authorizePage(Request $request): void
    {
        $user = $request->user();
        abort_unless($user && (in_array($user->type, ['superadmin', 'company'], true) || $user->can('manage-settings')), 403);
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
            abort_if((int) $expected !== (int) $storeId, 409, 'The selected store changed. Reload settings before continuing.');
        }

        return (int) $storeId;
    }

    private function validateMode(Request $request): string
    {
        return $request->validate(['mode' => ['required', Rule::in(['supplier', 'dropshipping'])]])['mode'];
    }

    public function index(Request $request): JsonResponse
    {
        $storeId = $this->storeId($request);
        return response()->json(['store_id' => $storeId, 'connections' => OrderchampConnection::where('store_id', $storeId)
            ->get()->map(fn ($connection) => $connection->summary())]);
    }

    public function save(Request $request): JsonResponse
    {
        $storeId = $this->storeId($request);
        $mode = $this->validateMode($request);
        $data = $request->validate([
            'access_token' => ['nullable', 'string', 'max:4096', 'regex:/^\S+$/'],
            'channel_id' => ['nullable', 'string', 'max:255', 'regex:/^[a-zA-Z0-9_:\/=+.-]+$/'],
        ]);

        $connection = DB::transaction(function () use ($storeId, $mode, $data) {
            $connection = OrderchampConnection::firstOrCreate(['store_id' => $storeId, 'mode' => $mode]);
            $connection = OrderchampConnection::whereKey($connection->id)->lockForUpdate()->firstOrFail();
            if (!empty($data['access_token'])) {
                $connection->access_token = $data['access_token'];
                $connection->verified_at = null;
                $connection->account_name = null;
            }
            if ($mode === 'dropshipping' && array_key_exists('channel_id', $data)) {
                $connection->channel_id = $data['channel_id'];
            }
            $connection->save();
            return $connection;
        });

        return response()->json(['message' => 'Orderchamp setup saved. Sync is not active.', 'connection' => $connection->summary()]);
    }

    public function test(Request $request, OrderchampClient $client): JsonResponse
    {
        $storeId = $this->storeId($request);
        $mode = $this->validateMode($request);
        $connection = OrderchampConnection::where('store_id', $storeId)->where('mode', $mode)->first();
        if (!$connection || !$connection->access_token) {
            throw ValidationException::withMessages(['access_token' => 'Save an Orderchamp access token first.']);
        }
        $originalToken = $connection->getRawOriginal('access_token');
        try {
            $name = $client->accountName($connection->access_token);
        } catch (\Throwable $exception) {
            OrderchampConnection::whereKey($connection->id)->where('access_token', $originalToken)
                ->update(['account_name' => null, 'verified_at' => null]);
            return response()->json(['message' => 'Connection could not be verified. Check the token and account access, then try again.'], 422);
        }
        // Do not verify a different token if the credentials were changed during the request.
        $updated = OrderchampConnection::whereKey($connection->id)->where('access_token', $originalToken)
            ->update(['account_name' => $name, 'verified_at' => now()]);
        if (!$updated) {
            return response()->json(['message' => 'Credentials changed during verification. Test the saved credentials again.'], 409);
        }
        return response()->json(['message' => 'Account access verified. Product and order sync is not active.', 'connection' => $connection->fresh()->summary()]);
    }

    public function disconnect(Request $request): JsonResponse
    {
        $storeId = $this->storeId($request);
        $mode = $this->validateMode($request);
        OrderchampConnection::where('store_id', $storeId)->where('mode', $mode)->delete();
        return response()->json(['message' => 'Orderchamp credentials removed from this store.']);
    }
}
