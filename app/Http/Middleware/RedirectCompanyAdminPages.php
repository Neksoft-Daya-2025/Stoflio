<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RedirectCompanyAdminPages
{
    public function handle(Request $request, Closure $next): Response
    {
        // Old admin tabs can survive switching to a company account.
        if ($request->isMethod('GET') && $request->user()?->type === 'company') {
            if ($request->routeIs('companies.index')) {
                return redirect()->route('dashboard');
            }
            if ($request->routeIs('marketplace.admin')) {
                return redirect()->route('marketplace.company');
            }
        }

        return $next($request);
    }
}
