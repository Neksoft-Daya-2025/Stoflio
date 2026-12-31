<?php

namespace App\Http\Controllers;

use App\Models\PlanOrder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class PlanOrderController extends BaseController
{
    public function index(Request $request)
    {
        $user = Auth::user();
        
        // Permission check is handled by middleware
        
        $query = PlanOrder::with(['user', 'plan', 'coupon', 'processedBy']);
        
        // Filter by current user if not superadmin
        if ($user->type !== 'superadmin') {
            if ($user->type === 'company') {
                $query->where('plan_orders.user_id', Auth::id());
            } else {
                // For regular users, show their company's orders
                $companyId = $user->created_by ?: Auth::id();
                $query->where('plan_orders.user_id', $companyId);
            }
        }

        // Apply search
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($userQuery) use ($search) {
                      $userQuery->where('name', 'like', "%{$search}%")
                                ->orWhere('email', 'like', "%{$search}%");
                  })
                  ->orWhereHas('plan', function ($planQuery) use ($search) {
                      $planQuery->where('name', 'like', "%{$search}%");
                  });
            });
        }

        // Calculate status counts based on current search filters
        $statusCounts = [
            'all' => (clone $query)->count(),
            'pending' => (clone $query)->where('plan_orders.status', 'pending')->count(),
            'approved' => (clone $query)->where('plan_orders.status', 'approved')->count(),
            'rejected' => (clone $query)->where('plan_orders.status', 'rejected')->count(),
        ];

        // Apply filters
        if ($request->has('status') && $request->status !== 'all' && $request->status !== '_empty_') {
            $query->where('plan_orders.status', $request->status);
        }

        // Apply sorting
        $sortField = $request->input('sort_field', $request->get('sort_by', 'ordered_at'));
        $sortDirection = $request->input('sort_direction', $request->get('sort_order', 'desc'));
        if (!in_array(strtolower($sortDirection), ['asc', 'desc'])) {
            $sortDirection = 'desc';
        }

        if ($sortField === 'user.name') {
            $query->join('users', 'plan_orders.user_id', '=', 'users.id')
                  ->orderBy('users.name', $sortDirection)
                  ->select('plan_orders.*');
        } elseif ($sortField === 'plan.name') {
            $query->join('plans', 'plan_orders.plan_id', '=', 'plans.id')
                  ->orderBy('plans.name', $sortDirection)
                  ->select('plan_orders.*');
        } else {
            if (!in_array($sortField, ['order_number', 'payment_type', 'final_price', 'status', 'ordered_at'])) {
                $sortField = 'ordered_at';
            }
            $query->orderBy('plan_orders.' . $sortField, $sortDirection);
        }

        $perPage = $request->get('per_page', 10);
        $planOrders = $query->paginate($perPage)->withQueryString();

        return Inertia::render('plans/plan-orders', [
            'planOrders' => $planOrders,
            'statusCounts' => $statusCounts,
            'filters' => $request->only(['search', 'status', 'sort_field', 'sort_direction', 'per_page'])
        ]);
    }

    public function approve(PlanOrder $planOrder)
    {
        try {
            $planOrder->approve(Auth::id());
            
            return redirect()->route('plan-orders.index')
                ->with('success', __('Plan order approved successfully!'));
        } catch (\Exception $e) {
            return redirect()->route('plan-orders.index')
                ->with('error', __('Failed to approve plan order: ') . $e->getMessage());
        }
    }

    public function reject(Request $request, PlanOrder $planOrder)
    {
        try {
            $request->validate([
                'notes' => 'nullable|string|max:500'
            ]);

            $planOrder->reject(Auth::id(), $request->notes);
            
            return redirect()->route('plan-orders.index')
                ->with('success', __('Plan order rejected successfully!'));
        } catch (\Exception $e) {
            return redirect()->route('plan-orders.index')
                ->with('error', __('Failed to reject plan order: ') . $e->getMessage());
        }
    }
}
