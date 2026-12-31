<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\User;
use App\Models\Store;

class AuthenticatedSessionController extends Controller
{
    /**
     * Show the login page.
     */
    public function create(Request $request): Response
    {
        $demoStores = [];
    
        if (config('app.is_demo')) {
            // Get the company user
            $companyUser = User::where('email', 'company@example.com')->first();
            
            if ($companyUser) {
                // Get all stores for this user
                $demoStores = Store::where('user_id', $companyUser->id)
                    ->select('id', 'name', 'slug', 'theme')
                    ->get();
            }
        }
        
        return Inertia::render('auth/login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => $request->session()->get('status'),
            'settings' => settings(),
            'demoStores' => $demoStores,
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        // Check if email verification is enabled and user is not verified
        $emailVerificationEnabled = getSetting('emailVerification', false);
        if ($emailVerificationEnabled && !$request->user()->hasVerifiedEmail()) {
            return redirect()->route('verification.notice');
        }

        // Record Login History
        try {
            $user = Auth::user();
            if ($user) {
                $ip = $request->ip() ?? '127.0.0.1';
                $query = [];

                // Try fetching geo-location data safely with a short timeout
                try {
                    $context = stream_context_create([
                        'http' => [
                            'timeout' => 3,
                            'ignore_errors' => true
                        ]
                    ]);
                    $response = @file_get_contents('http://ip-api.com/php/' . $ip, false, $context);
                    $query = $response ? @unserialize($response) : [];
                    if (!is_array($query) || ($query['status'] ?? '') === 'fail') {
                        $query = [];
                    }
                } catch (\Throwable $e) {
                    $query = [];
                }

                $userAgent = $request->header('User-Agent', '');
                $browserInfo = function_exists('parseBrowserInfo') ? parseBrowserInfo($userAgent) : ['browser' => 'Unknown', 'os' => 'Unknown'];
                $query['browser_name'] = $browserInfo['browser'] ?? 'Unknown';
                $query['os_name'] = $browserInfo['os'] ?? 'Unknown';
                $query['device_type'] = function_exists('getDeviceType') ? getDeviceType($userAgent) : 'desktop';
                $query['browser_language'] = $request->header('Accept-Language') ? mb_substr($request->header('Accept-Language'), 0, 2) : null;

                $referrer = $request->header('Referer') ? parse_url($request->header('Referer')) : null;
                $query['referrer_host'] = !empty($referrer['host']) ? $referrer['host'] : null;
                $query['referrer_path'] = !empty($referrer['path']) ? $referrer['path'] : null;

                $createdBy = method_exists($user, 'creatorId') ? $user->creatorId() : ($user->created_by ?: $user->id);

                \App\Models\LoginHistory::create([
                    'user_id' => $user->id,
                    'ip' => $ip,
                    'date' => now(),
                    'Details' => json_encode($query),
                    'created_by' => $createdBy,
                ]);
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Failed to save login history: ' . $e->getMessage());
        }

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        // Only regenerate token, don't invalidate entire session
        // This prevents affecting customer authentication
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
