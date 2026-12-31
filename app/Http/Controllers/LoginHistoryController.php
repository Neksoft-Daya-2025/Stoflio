<?php

namespace App\Http\Controllers;

use App\Models\LoginHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class LoginHistoryController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();

        if (!$user->can('manage-login-history') && $user->type !== 'superadmin' && $user->type !== 'company') {
            return redirect()->back()->with('error', __('Permission Denied.'));
        }

        $query = LoginHistory::with('user:id,name,email,type,avatar');

        // Scoping according to user requirement:
        // 1) Super Admin: sees super admin login history AND all companies login history
        // 2) Company: sees company AND all company users login history
        if ($user->type === 'superadmin' || $user->hasRole('superadmin')) {
            $query->whereHas('user', function ($q) {
                $q->whereIn('type', ['superadmin', 'company']);
            });
        } elseif ($user->type === 'company' || $user->hasRole('company')) {
            $companyId = method_exists($user, 'creatorId') ? $user->creatorId() : $user->id;
            $query->where(function ($q) use ($companyId) {
                $q->where('user_id', $companyId)
                  ->orWhere('created_by', $companyId);
            });
        } else {
            $query->whereRaw('1 = 0');
        }

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->whereHas('user', function ($uq) use ($search) {
                    $uq->where('name', 'like', "%{$search}%")
                       ->orWhere('email', 'like', "%{$search}%");
                })->orWhere('ip', 'like', "%{$search}%");
            });
        }

        // Sorting
        $sortField = $request->get('sort_field', 'date');
        $sortDirection = $request->get('sort_direction', 'desc');

        $allowedSortFields = ['date', 'ip'];
        if (!in_array($sortField, $allowedSortFields)) {
            $sortField = 'date';
        }

        $query->orderBy($sortField, $sortDirection);

        // Pagination
        $perPage = (int) $request->get('per_page', 10);
        $loginHistory = $query->paginate($perPage)->withQueryString();

        return Inertia::render('login-history/index', [
            'loginHistory' => $loginHistory,
            'filters' => $request->only(['search', 'sort_field', 'sort_direction', 'per_page']),
        ]);
    }

    public function destroy(LoginHistory $loginDetail)
    {
        $user = Auth::user();

        if (!$user->can('delete-login-history') && $user->type !== 'superadmin' && $user->type !== 'company') {
            return redirect()->back()->with('error', __('Permission Denied.'));
        }

        // Ensure non-superadmin user can only delete within their company scope
        if ($user->type !== 'superadmin' && !$user->hasRole('superadmin')) {
            $companyId = method_exists($user, 'creatorId') ? $user->creatorId() : $user->id;
            if ($loginDetail->created_by != $companyId && $loginDetail->user_id != $companyId) {
                return redirect()->back()->with('error', __('Permission Denied.'));
            }
        }

        $loginDetail->delete();

        return redirect()->back()->with('success', __('Login history deleted successfully.'));
    }
}
