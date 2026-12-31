<?php

namespace App\Services;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Log;

class MailConfigService
{
    /**
     * Set mail configuration for SuperAdmin context (Verification, Company Password Reset, etc.)
     */
    public static function setSuperAdminMailConfig(): bool
    {
        $superAdmin = User::where('type', 'superadmin')->first();
        if (!$superAdmin) {
            return false;
        }

        return self::applyConfig($superAdmin->id, null);
    }

    /**
     * Set mail configuration for a specific Company/Store context
     */
    public static function setCompanyStoreMailConfig(int $companyId, ?int $storeId = null): bool
    {
        return self::applyConfig($companyId, $storeId);
    }

    /**
     * Apply mail configuration from settings
     */
    private static function applyConfig(int $userId, ?int $storeId): bool
    {
        $settings = [
            'driver'      => getSetting('email_driver', 'smtp', $userId, $storeId),
            'host'        => getSetting('email_host', '', $userId, $storeId),
            'port'        => getSetting('email_port', '587', $userId, $storeId),
            'username'    => getSetting('email_username', '', $userId, $storeId),
            'password'    => getSetting('email_password', '', $userId, $storeId),
            'encryption'  => getSetting('email_encryption', 'tls', $userId, $storeId),
            'fromAddress' => getSetting('email_from_address', '', $userId, $storeId),
            'fromName'    => getSetting('email_from_name', '', $userId, $storeId),
        ];

        if (empty($settings['host']) || empty($settings['username']) || empty($settings['password'])) {
            return false;
        }

        Config::set([
            'mail.default'                 => $settings['driver'] ?: 'smtp',
            'mail.mailers.smtp.host'       => $settings['host'],
            'mail.mailers.smtp.port'       => $settings['port'],
            'mail.mailers.smtp.encryption' => $settings['encryption'] === 'none' ? null : $settings['encryption'],
            'mail.mailers.smtp.username'   => $settings['username'],
            'mail.mailers.smtp.password'   => $settings['password'],
            'mail.from.address'            => $settings['fromAddress'] ?: config('mail.from.address'),
            'mail.from.name'               => $settings['fromName'] ?: config('mail.from.name'),
        ]);

        return true;
    }

    /**
     * Legacy method for backward compatibility - now uses SuperAdmin config
     */
    public static function setDynamicConfig()
    {
        if (!self::setSuperAdminMailConfig()) {
            throw new \Exception(
                'SMTP email settings are not configured. Please contact the administrator.'
            );
        }
    }
}