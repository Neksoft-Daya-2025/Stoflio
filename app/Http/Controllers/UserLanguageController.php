<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class UserLanguageController extends Controller
{
    public function update(Request $request)
    {
        $request->validate([
            'language' => 'required|string|max:5',
            'layoutDirection' => 'nullable|string|in:left,right'
        ]);

        $user = Auth::user();
        if ($user) {
            $rtlLanguages = ['ar', 'he'];
            $layoutDirection = $request->layoutDirection ?: (in_array($request->language, $rtlLanguages) ? 'right' : 'left');

            // In demo mode, store language in session and cookies instead of database (matching HRM SaaS)
            if (config('app.is_demo', false)) {
                session(['demo_language' => $request->language]);
                return redirect()->back()
                    ->cookie('app_language', $request->language, 60 * 24 * 365)
                    ->cookie('layoutPosition', $layoutDirection, 60 * 24 * 365)
                    ->cookie('layoutDirection', $layoutDirection, 60 * 24 * 365);
            }

            // Normal mode: update database
            $user->update(['lang' => $request->language]);

            // Update layoutDirection in settings table
            $ownerId = $user->id;
            $storeId = $user->type === 'superadmin' ? null : getCurrentStoreId($user);

            updateSetting('layoutDirection', $layoutDirection, $ownerId, $storeId);
            if ($storeId !== null) {
                updateSetting('layoutDirection', $layoutDirection, $ownerId, null);
            }

            return back();
        }

        return back()->withErrors(['error' => 'Unauthorized']);
    }
}