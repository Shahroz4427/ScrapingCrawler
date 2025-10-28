<?php

namespace App\Jobs;

use Exception;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use App\Models\ScrapingRequest;

class RunScraperJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $keywords;
    protected $city;
    protected $countryCode;
    protected $countryName;
    protected $latitude;
    protected $longitude;
    protected $maxPages;
    protected $scrapingRequestId;

    public function __construct($keywords, $city, $countryCode, $countryName, $latitude = null, $longitude = null, $maxPages,$scrapingRequestId)
    {
        $this->keywords     = $keywords;     
        $this->city         = $city;
        $this->countryCode  = $countryCode;
        $this->countryName  = $countryName;
        $this->latitude     = $latitude;
        $this->longitude    = $longitude;
        $this->maxPages     = $maxPages;
        $this->scrapingRequestId  =  $scrapingRequestId;
    }

    public function handle(): void
    {
        try {

            $response = Http::withHeaders([
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->post("http://127.0.0.1:8001/run-scraper", [
                "scraping_request_id" => $this->scrapingRequestId,
                "keywords"            => $this->keywords,
                "location"            => $this->city,
                "country_code"        => $this->countryCode,
                "country_name"        => $this->countryName,
                "latitude"            => $this->latitude,
                "longitude"           => $this->longitude,
                "max_pages"           => $this->maxPages
            ]);

            if ($response->successful()) {
                Log::info("✅ Scraper job completed: " . $response->body());
            } else {
                Log::error("❌ Scraper job failed: HTTP " . $response->status());
            }
        } catch (Exception $e) {
            Log::error("❌ Scraper job exception: " . $e->getMessage());
        }
    }
}
