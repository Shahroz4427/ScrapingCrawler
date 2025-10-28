<?php

namespace App\Http\Controllers;

use App\Jobs\RunLighthouseAudit;
use App\Models\WebsiteAuditHistory;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LightHouseController extends Controller
{
    public function show($id)
    {
        $websiteAuditHistory = WebsiteAuditHistory::findOrFail($id);
    
        return Inertia::render('WebsiteAuditResults/LightHouseReport', [
            'reportHtml' => $websiteAuditHistory->html_url,
            'websiteUrl' => $websiteAuditHistory->website_url,
            'timestamp' => $websiteAuditHistory->created_at->toDateTimeString(),
        ]);
    }
    


    public function store(Request $request)
    {
        $request->validate([
            'website_url' => 'required|url',
            'strategy' => 'nullable|in:desktop,mobile',
        ]);

        $websiteUrl = $request->input('website_url');

        $strategy = $request->input('strategy', 'desktop');

        $websiteAuditHistory = WebsiteAuditHistory::create([
            'audit_tool' => 'Lighthouse',
            'website_url' => $request->input('website_url'),
            'strategy' => $request->input('strategy'),
            'status' => 'pending',
        ]);

        RunLighthouseAudit::dispatch($websiteUrl, $strategy, $websiteAuditHistory);

        return to_route('website-audit-history.index');
    }
}
