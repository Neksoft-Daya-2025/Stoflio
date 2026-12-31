<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class AnkorstoreClient
{
    /** Read-only verification; tokens and provider error bodies never leave this service. */
    public function accountId(string $clientId, string $clientSecret, string $environment): string
    {
        $base = match ($environment) {
            'production' => 'https://www.ankorstore.com',
            'sandbox' => 'https://www.public.ankorstore-sandbox.com',
            default => throw new RuntimeException('Unsupported Ankorstore environment.'),
        };
        $token = Http::asForm()->acceptJson()->connectTimeout(5)->timeout(15)
            ->withOptions(['allow_redirects' => false])->post($base.'/oauth/token', [
                'grant_type' => 'client_credentials', 'client_id' => $clientId,
                'client_secret' => $clientSecret, 'scope' => '*',
            ]);
        $accessToken = $token->json('access_token');
        if (!$token->successful() || !is_string($accessToken) || trim($accessToken) === '' || strlen($accessToken) > 16384) {
            throw new RuntimeException('Ankorstore credentials could not be verified.');
        }
        $response = Http::withToken($accessToken)->accept('application/vnd.api+json')
            ->connectTimeout(5)->timeout(15)->withOptions(['allow_redirects' => false])
            ->get($base.'/api/v1/me/config');
        $id = $response->json('data.id');
        if (!$response->successful() || $response->json('data.type') !== 'user-configs'
            || !is_string($id) || trim($id) === '' || strlen($id) > 255) {
            throw new RuntimeException('Ankorstore account access could not be verified.');
        }
        return $id;
    }
}
