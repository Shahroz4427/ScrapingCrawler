<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ScrapingHistory extends Model
{
    use HasFactory;

    protected $fillable = [
        'scraping_request_id',
        'response',
        'status',
    ];

    protected $casts = [
        'response' => 'array', // JSON stored as array
    ];

    /**
     * Get the request that owns this history
     */
    public function request()
    {
        return $this->belongsTo(ScrapingRequest::class, 'scraping_request_id');
    }
}
