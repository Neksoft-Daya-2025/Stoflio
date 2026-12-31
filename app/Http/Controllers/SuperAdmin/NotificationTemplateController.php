<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\NotificationTemplateLang;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NotificationTemplateController extends Controller
{
    public function index(Request $request)
    {
        $query = Notification::with('templateLangs');
        
        // Search functionality
        if ($request->filled('search')) {
            $query->where('action', 'like', '%' . $request->search . '%');
        }
        
        // Sorting
        $sortField = $request->get('sort_field', 'action');
        $sortDirection = $request->get('sort_direction', 'asc');
        $query->orderBy($sortField, $sortDirection);
        
        // Pagination
        $perPage = $request->get('per_page', 10);
        $notifications = $query->paginate($perPage);
        
        return Inertia::render('SuperAdmin/NotificationTemplates/Index', [
            'notifications' => $notifications,
            'filters' => $request->only(['search', 'sort_field', 'sort_direction', 'per_page'])
        ]);
    }

    public function show(Notification $notification)
    {
        $notification->load('templateLangs');
        $languages = json_decode(file_get_contents(resource_path('lang/language.json')), true);
        
        return Inertia::render('SuperAdmin/NotificationTemplates/Show', [
            'notification' => $notification,
            'languages' => $languages
        ]);
    }

    public function update(Request $request, Notification $notification)
    {
        $request->validate([
            'status' => 'required|in:on,off',
            'templates' => 'required|array',
            'templates.*.lang' => 'required|string',
            'templates.*.content' => 'required|string',
        ], [
            'templates.*.content.required' => __('The SMS message content field is required.'),
        ], [
            'templates.*.content' => __('content'),
        ]);

        $notification->update([
            'status' => $request->status
        ]);

        foreach ($request->templates as $template) {
            NotificationTemplateLang::updateOrCreate(
                [
                    'parent_id' => $notification->id,
                    'lang' => $template['lang']
                ],
                [
                    'content' => $template['content']
                ]
            );
        }

        return redirect()->back()->with('success', 'Notification template updated successfully.');
    }
}
