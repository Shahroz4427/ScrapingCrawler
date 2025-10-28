<?php

namespace App\Http\Controllers;

use App\Jobs\CruxJob;
use App\Models\WebsiteAuditHistory;
use Illuminate\Http\Request;
use Inertia\Inertia;

class GoogleCruxController extends Controller
{
    public function show($id)
    {
        $websiteAuditHistory = WebsiteAuditHistory::findOrFail($id);
    
        $cruxData = json_decode($websiteAuditHistory->response, true);
    
        return Inertia::render('WebsiteAuditResults/GoogleChromeUxReport', [
            'cruxData' => $cruxData, 
        ]);
    }
    


    public function store(Request $request)
    {
        $request->validate([
            'website_url' => 'required|url',
        ]);
    
        $websiteAuditHistory = WebsiteAuditHistory::create([
            'audit_tool' => 'CrUX',
            'website_url' => $request->input('website_url'),
            'strategy' => 'desktop',
            'status' => 'pending',
        ]);
    
        CruxJob::dispatch($request->input('website_url'),$websiteAuditHistory);

        return to_route('website-audit-history.index');
    }

  
}
