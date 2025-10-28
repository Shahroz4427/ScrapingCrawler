<?php

namespace App\Http\Controllers;

use App\Jobs\PageSpeedJob;
use App\Models\WebsiteAuditHistory;
use Illuminate\Http\Request;
use Inertia\Inertia;


class GooglePageSpeedInsightsController extends Controller
{

    public function show($id)
    {
        $websiteAuditHistory = WebsiteAuditHistory::findOrFail($id);

        $report = json_decode($websiteAuditHistory->response, true);

        return Inertia::render('WebsiteAuditResults/GooglePageSpeedInsights', [
            'report' => $report,
            'url' => $websiteAuditHistory->website_url,
            'strategy'=>$websiteAuditHistory->strategy
        ]);
    }


    public function store(Request $request)
    {
        $request->validate([
            'website_url' => 'required|url',
            'strategy' => 'nullable|in:desktop,mobile',
        ]);

        $url = $request->website_url;
        $strategy = $request->strategy ?? 'desktop';

        $websiteAuditHistory = WebsiteAuditHistory::create([
            'audit_tool' => 'GooglePageSpeed',
            'website_url' => $request->input('website_url'),
            'strategy' => $request->input('strategy'),
            'status' => 'pending',
        ]);

        PageSpeedJob::dispatch($url, $strategy, $websiteAuditHistory);

        return to_route('website-audit-history.index');
    }


}
