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

class CruxJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected  $url;
    protected  $websiteAuditHistory;

    /**
     * Create a new job instance.
     */
    public function __construct($url, $websiteAuditHistory)
    {
        $this->url = $url;
        $this->websiteAuditHistory = $websiteAuditHistory;
    }

    private function intialized()
    {
        $this->websiteAuditHistory->update([
            'status' => 'processing'
        ]);
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $this->intialized();

        $apiKey = config('services.crux.key');

        try {
            $response = Http::withHeaders([
                'Content-Type' => 'application/json',
            ])->post("https://chromeuxreport.googleapis.com/v1/records:queryRecord?key={$apiKey}", [
                'url' => $this->url,
            ]);

            if (!$response->ok()) {
                Log::error('CrUX API error response', [
                    'status' => $response->status(),
                    'body'   => $response->body(),
                    'url'    => $this->url,
                ]);

                if ($response->status() === 404) {
                    $this->websiteAuditHistory->update([
                        'status' => 'failed',
                        'response' => $response->json(),
                    ]);
                }

                return;
            }

            $cruxData = $response->json();

            $this->websiteAuditHistory->update([
                'response' => $cruxData,
                'status'   => 'completed',
            ]);

            Log::info("CrUX report fetched successfully", [
                'url' => $this->url,
            ]);
        } catch (Exception $e) {
            Log::error("Exception during CrUX API call", [
                'message' => $e->getMessage(),
                'url'     => $this->url,
            ]);
            
            $this->websiteAuditHistory->update([
                'status' => 'failed',
            ]);
        }
    }
    
}
