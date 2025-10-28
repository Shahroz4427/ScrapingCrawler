<?php

use App\Http\Controllers\AdminViewsController;
use App\Http\Controllers\GoogleCruxController;
use App\Http\Controllers\GooglePageSpeedInsightsController;
use App\Http\Controllers\LightHouseController;
use App\Http\Controllers\ScrapingController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

Route::get('/', function () {
    return to_route('dashboard');
});


Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});


Route::middleware('auth')->group(function () {

    /**
     * Navigation Routes
     */
    Route::get('/dashboard', [AdminViewsController::class, 'homePage'])
        ->name('dashboard');

    Route::get('/scraping-history', [AdminViewsController::class, 'scrapingHistoryPage'])
        ->name('scraping-history.index');

    Route::get('/website-audit', [AdminViewsController::class, 'websiteAuditFormPage'])
        ->name('website-audit.index');

    Route::get('/website-audit-history', [AdminViewsController::class, 'websiteAuditHistoryPage'])
        ->name('website-audit-history.index');

    /**
     * Google Search AD Scraping Routes
     */
    Route::prefix('scraping')->name('scraping.')->group(function () {
        Route::get('/show/{id}', [ScrapingController::class, 'show'])
            ->name('show');
        Route::post('/store', [ScrapingController::class, 'store'])
            ->name('store');
    });

    /**
     * Google PageSpeed Insights Routes
     */
    Route::prefix('google-page-insights')->name('google-page-insights.')->group(function () {
        Route::get('/show/{id}', [GooglePageSpeedInsightsController::class, 'show'])
            ->name('show');
        Route::post('/store', [GooglePageSpeedInsightsController::class, 'store'])
            ->name('store');
    });

    /**
     * Google CrUX Routes
     */
    Route::prefix('google-crux')->name('google-crux.')->group(function () {
        Route::get('/show/{id}', [GoogleCruxController::class, 'show'])
            ->name('show');
        Route::post('/store', [GoogleCruxController::class, 'store'])
            ->name('store');
    });

    /**
     * LightHouse Routes 
     */
    Route::prefix('lighthouse-audit')->name('lighthouse-audit.')->group(function () {
        Route::get('/show/{id}', [LightHouseController::class, 'show'])
            ->name('show');
        Route::post('/store', [LightHouseController::class, 'store'])
            ->name('store');
    });

});

require __DIR__ . '/auth.php';
