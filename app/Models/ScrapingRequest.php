<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ScrapingRequest extends Model
{
    use HasFactory;

    
    protected $fillable = [
        'keywords',
        'country_code',
        'country_name',
        'city',
        'latitude',
        'longitude',
        'max_pages',
        'status',
    ];

    protected $casts = [
        'keywords' => 'array', // JSON stored as array
        'latitude' => 'float',
        'longitude' => 'float',
    ];

    /**
     * Get all histories for this request
     */
    public function histories()
    {
        return $this->hasMany(ScrapingHistory::class);
    }
}
