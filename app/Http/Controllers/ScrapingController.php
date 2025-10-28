<?php

namespace App\Http\Controllers;

use App\Jobs\RunScraperJob;
use App\Models\ScrapingRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;


class ScrapingController extends Controller
{

   
    public function show($id)
    {
        $request = ScrapingRequest::with('histories')->findOrFail($id);

        $structured = [];

        foreach ($request->histories as $history) {
            $data = $history->response;

            if (is_string($data)) {
                $data = json_decode($data, true);
            }

            if (!is_array($data)) {
                continue;
            }

            foreach ($data as $keyword => $pages) {
                if (!isset($structured[$keyword])) {
                    $structured[$keyword] = [];
                }

                foreach ($pages as $pageKey => $ads) {
                    if (!isset($structured[$keyword][$pageKey])) {
                        $structured[$keyword][$pageKey] = [];
                    }

                    $structured[$keyword][$pageKey] = array_merge(
                        $structured[$keyword][$pageKey],
                        $ads
                    );
                }
            }
        }

        return Inertia::render('ScrapingResults/ScrapingResult', [
            'results' => $structured,
        ]);
    }


    public function store(Request $request)
    {
        $request->validate([
            'keywords' => 'required|array|min:1',
            'country_code' => 'required|string|size:2',
            'country_name' => 'required|string|max:255',
            'city' => 'nullable|string|max:255',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'max_pages' => 'required|integer|min:1|max:8'
        ]);

        $scrapingRequest = ScrapingRequest::create([
            'keywords'      => $request->input('keywords'),
            'country_code'  => $request->input('country_code'),
            'country_name'  => $request->input('country_name'),
            'city'          => $request->input('city'),
            'latitude'      => $request->input('latitude'),
            'longitude'     => $request->input('longitude'),
            'max_pages'     => $request->input('max_pages'),
            'status'        => 'pending',
        ]);

        RunScraperJob::dispatch(
            $request->keywords,
            $request->city,
            $request->country_code,
            $request->country_name,
            $request->latitude,
            $request->longitude,
            $request->max_pages,
            $scrapingRequest->id,
        );

        return to_route('scraping-history.index');
    }
}
