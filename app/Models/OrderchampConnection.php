<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderchampConnection extends Model
{
    protected $fillable = ['store_id', 'mode', 'access_token', 'channel_id', 'account_name', 'verified_at'];

    protected $hidden = ['access_token'];

    protected function casts(): array
    {
        return ['access_token' => 'encrypted', 'verified_at' => 'datetime'];
    }

    public function summary(): array
    {
        return [
            'mode' => $this->mode,
            'has_token' => !empty($this->getRawOriginal('access_token')),
            'channel_id' => $this->channel_id ?? '',
            'account_name' => $this->account_name,
            'verified_at' => $this->verified_at?->toIso8601String(),
            'sync_active' => false,
        ];
    }
}
