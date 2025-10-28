<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Symfony\Component\Process\Process;

class StartFastAPIServer extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'fastapi:start';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Start Python Ad Scraping FastAPI Server';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $pythonPath = base_path('google-ads-scrapper-main/venv/Scripts/python.exe');

        $scriptPath = base_path('google-ads-scrapper-main/main.py');

        $process = new Process([
            $pythonPath,
            "-Xutf8",  
            $scriptPath
        ]);
        
        $process->setWorkingDirectory(base_path('google-ads-scrapper-main'));
        
        $process->setTimeout(null); 

        $this->info("🚀 Starting FastAPI server...");

        $process->run(function ($type, $buffer) {
            echo $buffer;
        });
    }
}
