<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Lab404\Impersonate\Impersonate;

class ImpersonateController extends Controller
{
    public function start(Request $request, $userId)
    {
        $user = User::findOrFail($userId);


        $originalUserId = auth()->id();
        
        // Login as the target user first
        auth()->loginUsingId($userId);
        // Then store original user ID in session
        session()->put('impersonated_user_id', $userId);
        session()->put('impersonated_by', $originalUserId);
        session()->save();
        
        session()->flash('success', __('Now impersonating :name', ['name' => $user->name]));
        return \Inertia\Inertia::location(url('/dashboard'));
    }

    public function leave(Request $request)
    {

        $originalUserId = session('impersonated_by');
        if ($originalUserId) {
            auth()->loginUsingId($originalUserId);
            session()->forget('impersonated_by');
            session()->forget('impersonated_user_id');
            session()->save();
        }
        
        session()->flash('success', __('Returned to admin panel'));
        return \Inertia\Inertia::location(url('/companies'));
    }
}
