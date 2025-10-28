<?php

namespace App\Jobs;

use App\Models\WebsiteAuditHistory;
use Exception;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class RunLighthouseAudit implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $websiteUrl;
    protected $strategy;
    protected $websiteAuditHistory;

    /**
     * Create a new job instance.
     */
    public function __construct($websiteUrl, $strategy = 'desktop', $websiteAuditHistory)
    {
        $this->websiteUrl = $websiteUrl;
        $this->strategy = $strategy;
        $this->websiteAuditHistory = $websiteAuditHistory;
    }

    private function initialized()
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
        $this->initialized();

        set_time_limit(0);

        try {
            $parsedUrl = parse_url($this->websiteUrl);
            $host = $parsedUrl['host'] ?? 'report';
            $timestamp = date('YmdHis');

            $folderPath = public_path("lighthouse/{$timestamp}");
            if (!file_exists($folderPath)) {
                mkdir($folderPath, 0755, true);
            }

            $reportFileName = $host . '.html';
            $reportPath = $folderPath . DIRECTORY_SEPARATOR . $reportFileName;

            $urlArg     = escapeshellarg($this->websiteUrl);
            $chromePath = escapeshellarg('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe');
            $outputPath = escapeshellarg($reportPath);

            // ✅ Fix: Map strategy properly
            if ($this->strategy === 'mobile') {
                $strategyFlag = '--form-factor=mobile --screenEmulation.mobile=true';
            } elseif ($this->strategy === 'desktop') {
                $strategyFlag = '--preset=desktop';
            } else {
                // default to performance audit if unknown
                $strategyFlag = '--preset=perf';
            }

            $command = "lighthouse $urlArg --chrome-flags=\"--headless\" --chrome-path=$chromePath $strategyFlag --output=html --output-path=$outputPath";

            exec($command . " 2>&1", $output, $return_var);

            if ($return_var !== 0) {
                Log::error("Lighthouse failed", [
                    'url'    => $this->websiteUrl,
                    'output' => $output,
                ]);

                $this->websiteAuditHistory->update([
                    'status' => 'failed',
                ]);

                return;
            }

            $this->websiteAuditHistory->update([
                'status'   => 'completed',
                'html_url' => "lighthouse/{$timestamp}/{$reportFileName}",
            ]);

            Log::info("Lighthouse report generated", [
                'url' => $this->websiteUrl,
            ]);
        } catch (Exception $e) {
            Log::error("Exception during Lighthouse run", [
                'message' => $e->getMessage(),
                'url'     => $this->websiteUrl,
            ]);

            $this->websiteAuditHistory->update([
                'status' => 'failed',
            ]);
        }
    }
}
