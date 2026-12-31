<?php

namespace App\Http\Controllers;

use App\Models\MarketplaceSetting;
use App\Services\MarketplaceCatalogue;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MarketplaceController extends Controller
{
    private function render(Request $r, array $props)
    {
        $response = Inertia::render('marketplace/index', $props)->toResponse($r);
        $response->headers->set('Cache-Control', 'private, no-store');

        return $response;
    }

    public function index(Request $request, MarketplaceCatalogue $catalogue)
    {
        abort_unless(MarketplaceSetting::current()->enabled, 404);

        return $this->render($request, $catalogue->page($request));
    }

    public function seller(Request $request, MarketplaceCatalogue $catalogue, string $slug)
    {
        abort_unless(MarketplaceSetting::current()->enabled, 404);

        return $this->render($request, $catalogue->page($request, $slug));
    }

    public function stores(Request $request, MarketplaceCatalogue $catalogue)
    {
        abort_unless(MarketplaceSetting::current()->enabled, 404);

        return $this->render($request, array_replace($catalogue->page($request), ['directory' => true, 'isHome' => false]));
    }

    public function previewStores(Request $request, MarketplaceCatalogue $catalogue)
    {
        abort_unless($request->user()?->type === 'superadmin', 403);

        return $this->render($request, array_replace($catalogue->page($request, null, true), ['directory' => true, 'isHome' => false]));
    }

    public function preview(Request $request, MarketplaceCatalogue $catalogue, ?string $slug = null)
    {
        abort_unless($request->user()?->type === 'superadmin', 403);

        return $this->render($request,$catalogue->page($request,$slug,true));
    }
}
