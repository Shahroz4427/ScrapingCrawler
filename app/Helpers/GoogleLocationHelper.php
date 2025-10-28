<?php

namespace App\Helpers;

class GoogleLocationHelper
{
    public static function generateUule($location)
    {
        // Encode the location using base64
        $base64 = base64_encode($location);

        // Prefix needed for Google (Scrapingdog should accept this format)
        return "w+CAIQICI" . $base64;
    }
}
