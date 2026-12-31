<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Mail\TestMail;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;

class EmailSettingController extends Controller
{
    /**
     * Get email settings for the authenticated user.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function getEmailSettings()
    {
        $user = auth()->user();
        $ownerId = $user->creatorId();
        $storeId = $user->type === 'superadmin' ? null : getCurrentStoreId($user);
        
        $settings = [
            'provider' => getSetting('email_provider', 'smtp', $ownerId, $storeId),
            'driver' => getSetting('email_driver', 'smtp', $ownerId, $storeId),
            'host' => getSetting('email_host', '', $ownerId, $storeId),
            'port' => getSetting('email_port', '587', $ownerId, $storeId),
            'username' => getSetting('email_username', '', $ownerId, $storeId),
            'password' => getSetting('email_password', '', $ownerId, $storeId),
            'encryption' => getSetting('email_encryption', 'tls', $ownerId, $storeId),
            'fromAddress' => getSetting('email_from_address', '', $ownerId, $storeId),
            'fromName' => getSetting('email_from_name', '', $ownerId, $storeId)
        ];

        // Mask password if it exists
        if (!empty($settings['password'])) {
            $settings['password'] = '••••••••••••';
        }

        return response()->json($settings);
    }

    /**
     * Update email settings for the authenticated user.
     *
     * @param  \Illuminate\Http\Request  $request
     */
    public function updateEmailSettings(Request $request)
    {
        $user = Auth::user();
        $ownerId = $user->creatorId();
        $storeId = $user->type === 'superadmin' ? null : getCurrentStoreId($user);
        
        $validated = $request->validate([
            'provider' => 'required|string',
            'driver' => 'required|string',
            'host' => 'required|string',
            'port' => 'required|string',
            'username' => 'required|string',
            'password' => 'nullable|string',
            'encryption' => 'required|string',
            'fromAddress' => 'required|email',
            'fromName' => 'required|string',
        ]);

        updateSetting('email_provider', $validated['provider'], $ownerId, $storeId);
        updateSetting('email_driver', $validated['driver'], $ownerId, $storeId);
        updateSetting('email_host', $validated['host'], $ownerId, $storeId);
        updateSetting('email_port', $validated['port'], $ownerId, $storeId);
        updateSetting('email_username', $validated['username'], $ownerId, $storeId);
        
        // Only update password if provided and not masked
        if (!empty($validated['password']) && $validated['password'] !== '••••••••••••') {
            updateSetting('email_password', $validated['password'], $ownerId, $storeId);
        }
        
        updateSetting('email_encryption', $validated['encryption'], $ownerId, $storeId);
        updateSetting('email_from_address', $validated['fromAddress'], $ownerId, $storeId);
        updateSetting('email_from_name', $validated['fromName'], $ownerId, $storeId);

        return redirect()->back()->with('success', __('Email settings updated successfully'));
    }

    /**
     * Send a test email.
     *
     * @param  \Illuminate\Http\Request  $request
     */
    public function sendTestEmail(Request $request)
    {
        $validator = Validator::make(
            $request->all(),
            [
                'email' => 'required|email',
            ]
        );

        if ($validator->fails()) {
            return redirect()->back()->with('error', $validator->errors()->first());
        }

        $user = auth()->user();
        $ownerId = $user->creatorId();
        $storeId = $user->type === 'superadmin' ? null : getCurrentStoreId($user);
        
        try {
            // Apply mail configuration for current user context using the common service
            $isConfigured = \App\Services\MailConfigService::setCompanyStoreMailConfig($ownerId, $storeId);
            
            if (!$isConfigured) {
                return redirect()->back()->with('error', __('Please configure and save your SMTP settings before sending a test email.'));
            }

            // Send test email
            Mail::to($request->email)->send(new TestMail());

            return redirect()->back()->with('success', __('Test email sent successfully to :email', ["email" =>  $request->email]));
        } catch (\Exception $e) {
            \Log::error('Test email failed: ' . $e->getMessage());
            return redirect()->back()->with('error', __('Failed to send test email. Please check your credentials and try again.'));
        }
    }

    /**
     * Get a setting value for a user.
     *
     * @param  int  $userId
     * @param  string  $key
     * @param  mixed  $default
     * @return mixed
     */

}