<?php

namespace App\Http\Controllers;

use App\Models\ScrapingRequest;
use App\Models\WebsiteAuditHistory;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminViewsController extends Controller
{
    public function homePage()
    {
        return Inertia::render('ScrapingForm/ScrapingForm');
    }

    public function scrapingHistoryPage()
    {
        $requests = ScrapingRequest::latest()->paginate(10);

        return Inertia::render('ScrapingHistory/ScrapingHistory', [
            'requests' => $requests,
        ]);
    }

    public function websiteAuditFormPage()
    {
        return Inertia::render('WebsiteAuditForm/WebsiteAuditForm');
    }

    public function websiteAuditHistoryPage()
    {
        $audits = WebsiteAuditHistory::latest()->paginate(10);

        return Inertia::render('WebsiteAuditHistory/WebsiteAuditHistory', [
            'audits' => $audits,
        ]);
    }
}
