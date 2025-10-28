<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WebsiteAuditHistory extends Model
{
    use HasFactory;

    protected $fillable = [
        'audit_tool',
        'website_url', 
        'strategy', 
        'status', 
        'response',
        'html_url',
    ];
}
