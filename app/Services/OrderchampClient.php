<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class OrderchampClient
{
    /** Read-only authentication check. Never forward provider messages or tokens to users/logs. */
    public function accountName(string $token): string
    {
        $response = Http::withToken($token)->acceptJson()->connectTimeout(5)->timeout(15)
            ->withOptions(['allow_redirects' => false])
            ->post('https://api.orderchamp.com/v1/graphql', ['query' => '{ account { name } }']);

        $name = $response->json('data.account.name');
        if (!$response->successful() || $response->json('errors') || !is_string($name)
            || trim($name) === '' || mb_strlen($name) > 255) {
            throw new RuntimeException('Orderchamp credentials could not be verified.');
        }

        return trim($name);
    }
}
