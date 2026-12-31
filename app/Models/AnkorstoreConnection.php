<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AnkorstoreConnection extends Model
{
    protected $fillable = ['store_id', 'environment', 'client_id', 'client_secret', 'account_id', 'verified_at'];
    protected $hidden = ['client_id', 'client_secret'];

    protected function casts(): array
    {
        return ['client_id' => 'encrypted', 'client_secret' => 'encrypted', 'verified_at' => 'datetime'];
    }

    public function summary(): array
    {
        return ['environment' => $this->environment,
            'has_credentials' => !empty($this->getRawOriginal('client_id')) && !empty($this->getRawOriginal('client_secret')),
            'account_id' => $this->account_id, 'verified_at' => $this->verified_at?->toIso8601String(), 'sync_active' => false];
    }
}
