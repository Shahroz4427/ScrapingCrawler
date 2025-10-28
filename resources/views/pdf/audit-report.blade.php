<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Audit Report</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            padding: 40px;
            font-size: 14px;
            color: #333;
        }

        header {
            text-align: center;
            margin-bottom: 30px;
        }

        header img {
            max-width: 200px;
            height: auto;
        }

        h1 {
            text-align: center;
            font-size: 24px;
            margin-bottom: 10px;
        }

        h2 {
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
            margin-top: 30px;
            color: #007BFF;
        }

        .section {
            margin-bottom: 20px;
        }

        ul {
            list-style: none;
            padding-left: 0;
        }

        li {
            margin-bottom: 6px;
        }

        .score-box {
            background-color: #f9f9f9;
            border: 1px solid #ddd;
            padding: 10px;
            border-radius: 4px;
        }

        .score-label {
            font-weight: bold;
            color: #222;
        }

        .score-value {
            float: right;
            color: #007BFF;
        }

        .clearfix::after {
            content: "";
            display: table;
            clear: both;
        }
    </style>
</head>
<body>

    <header>
        <img src="{{ public_path('site_logo_optimized.webp') }}" alt="Site Logo">
    </header>

    <h1>Audit Report for {{ $url }}</h1>

    <div class="section">
        <strong>Strategy:</strong> {{ ucfirst($strategy) }}
    </div>

    <h2>Category Scores</h2>
    <ul>
        @foreach($report['lighthouseResult']['categories'] as $key => $category)
            <li class="score-box clearfix">
                <span class="score-label">{{ $category['title'] }}</span>
                <span class="score-value">{{ round($category['score'] * 100) }} / 100</span>
            </li>
        @endforeach
    </ul>

    <h2>Core Web Vitals</h2>
    <ul>
        @foreach([
            'first-contentful-paint',
            'largest-contentful-paint',
            'total-blocking-time',
            'cumulative-layout-shift',
            'speed-index',
            'interactive'
        ] as $key)
            @php $audit = $report['lighthouseResult']['audits'][$key] ?? null; @endphp
            @if($audit)
                <li>
                    <strong>{{ $audit['title'] }}:</strong>
                    {{ $audit['displayValue'] ?? ($audit['numericValue'] ? number_format($audit['numericValue'], 2).' ms' : 'N/A') }}
                </li>
            @endif
        @endforeach
    </ul>

</body>
</html>
