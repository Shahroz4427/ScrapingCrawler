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

class PageSpeedJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $url;
    protected $strategy;

    protected $websiteAuditHistory;

    /**
     * Create a new job instance.
     */
    public function __construct($url, $strategy = 'desktop', $websiteAuditHistory)
    {
        $this->url = $url;
        $this->strategy = $strategy;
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

        $apiKey = config('services.pagespeed.key');

        try {
            $response = Http::get('https://www.googleapis.com/pagespeedonline/v5/runPagespeed', [
                'url'      => $this->url,
                'strategy' => $this->strategy,
                'key'      => $apiKey,
            ]);

            if (!$response->ok()) {
                Log::error('PageSpeed API error response', [
                    'status'   => $response->status(),
                    'body'     => $response->body(),
                    'url'      => $this->url,
                    'strategy' => $this->strategy,
                ]);

                if ($response->status() === 404) {
                    $this->websiteAuditHistory->update([
                        'status'   => 'failed',
                        'response' => $response->json(),
                    ]);
                }

                return;
            }

            Log::info("PageSpeed report fetched successfully", [
                'url'      => $this->url,
                'strategy' => $this->strategy,
            ]);

            $this->websiteAuditHistory->update([
                'response' => $response->json(),
                'status'   => 'completed',
            ]);
        } catch (Exception $e) {
            Log::error("Exception during PageSpeed API call", [
                'message'  => $e->getMessage(),
                'url'      => $this->url,
                'strategy' => $this->strategy,
            ]);

            $this->websiteAuditHistory->update([
                'status' => 'failed',
            ]);
        }
    }
}
