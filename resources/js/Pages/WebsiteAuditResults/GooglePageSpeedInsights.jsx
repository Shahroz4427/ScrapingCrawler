import Authenticated from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowDownTrayIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/solid';
import { ChartBarIcon, BoltIcon, BeakerIcon, CheckCircleIcon, CodeBracketSquareIcon, RectangleGroupIcon, DocumentChartBarIcon, CameraIcon } from '@heroicons/react/24/outline';

export default function GooglePageSpeedInsights({ auth, report, url, strategy }) {
    const [showJson, setShowJson] = useState(false);
    const [showPassed, setShowPassed] = useState(false);

    const lighthouse = report.lighthouseResult;
    const audits = lighthouse.audits || {};
    const categories = lighthouse.categories || {};
    const loadingExperience = report.loadingExperience || {};
    const originExperience = report.originLoadingExperience || {};
    const finalScreenshot = audits['final-screenshot']?.details?.data;

    const diagnostics = Object.values(audits).filter(a => a.scoreDisplayMode === 'diagnostic');
    const passedAudits = Object.values(audits)
        .filter(a => a.score === 1 && a.scoreDisplayMode !== 'notApplicable')
        .sort((a, b) => a.title.localeCompare(b.title));
    const opportunities = Object.values(audits).filter(a => a.score !== null && a.details?.type === 'opportunity');

    const getScoreColor = (score) => {
        if (score >= 0.9) return 'text-green-500 border-green-500';
        if (score >= 0.5) return 'text-yellow-500 border-yellow-500';
        return 'text-red-500 border-red-500';
    };

    return (
        <Authenticated user={auth.user}>
            <Head title="Audit Results" />

            <div className="max-w-7xl mx-auto py-10 px-6 space-y-10">
                {/* Header */}
                <header className="bg-gradient-to-r from-blue-50 to-blue-100 shadow-md rounded-xl p-6">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                        🚀 Google PageSpeed Audit
                    </h1>
                    <p className="mt-2 text-gray-600 text-sm md:text-base">
                        <span className="font-semibold text-blue-700">{url}</span> | Strategy: <strong>{strategy}</strong> | Generated: {new Date(lighthouse.fetchTime).toLocaleString()}
                    </p>
                    <div className="flex flex-wrap gap-3 mt-4">
                        <button
                            onClick={() => {
                                const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
                                const link = document.createElement('a');
                                link.href = URL.createObjectURL(blob);
                                link.download = 'lighthouse-report.json';
                                link.click();
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg shadow hover:bg-gray-900"
                        >
                            <ArrowDownTrayIcon className="h-5 w-5" /> Export JSON
                        </button>
                        <button
                            onClick={() => setShowJson(!showJson)}
                            className="flex items-center gap-1 text-blue-600 underline text-sm"
                        >
                            {showJson ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                            {showJson ? 'Hide Raw JSON' : 'Show Raw JSON'}
                        </button>
                    </div>
                </header>

                {/* Category Scores */}
                <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-4">
                    {Object.entries(categories).map(([key, cat]) => (
                        <div key={key} className="bg-white p-6 rounded-xl shadow flex flex-col items-center">
                            <h2 className="text-lg font-medium text-gray-700">{cat.title}</h2>
                            <div className="relative mt-4">
                                <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center text-xl font-bold">
                                    {Math.round(cat.score * 100)}
                                </div>
                                <div className={`absolute inset-0 rounded-full border-4 ${getScoreColor(cat.score)}`} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Field Data */}
                {loadingExperience?.metrics && (
                    <section className="bg-white rounded-xl shadow p-6 border border-gray-100">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2"><ChartBarIcon className="h-5 w-5" /> Field Data (Chrome UX Report)</h2>
                        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                            {Object.entries(loadingExperience.metrics).map(([metric, data]) => (
                                <div key={metric} className="p-4 bg-gray-50 rounded border">
                                    <p className="text-sm text-gray-500">{metric}</p>
                                    <p className="text-lg font-bold">{data.percentile} ms</p>
                                    <p className="text-xs text-gray-500">Category: {data.category}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Opportunities */}
                {opportunities.length > 0 && (
                    <section className="bg-white rounded-xl shadow p-6 border border-gray-100">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2"><BoltIcon className="h-5 w-5" /> Opportunities</h2>
                        <div className="space-y-4">
                            {opportunities.map((op, i) => (
                                <div key={i} className="bg-gray-50 p-4 rounded-lg border">
                                    <p className="font-medium">{op.title}</p>
                                    <p className="text-sm text-gray-600">{op.description}</p>
                                    {op.details?.overallSavingsMs && (
                                        <div className="mt-2 text-sm">
                                            Estimated Savings: <span className="font-semibold text-blue-600">{Math.round(op.details.overallSavingsMs)} ms</span>
                                            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                                                <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${Math.min(op.details.overallSavingsMs / 2000 * 100, 100)}%` }} />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Core Web Vitals */}
                <section className="bg-white rounded-xl shadow p-6 border border-gray-100">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2"><BeakerIcon className="h-5 w-5" /> Core Web Vitals</h2>
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index', 'interactive']
                            .map(key => {
                                const metric = audits[key];
                                if (!metric) return null;
                                return (
                                    <div key={key} className="p-4 bg-gray-50 rounded border">
                                        <p className="text-sm text-gray-500">{metric.title}</p>
                                        <p className="text-lg font-bold">{metric.displayValue}</p>
                                    </div>
                                );
                            })}
                    </div>
                </section>

                {/* Diagnostics */}
                {diagnostics.length > 0 && (
                    <section className="bg-white rounded-xl shadow p-6 border border-gray-100">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2"><DocumentChartBarIcon className="h-5 w-5" /> Diagnostics</h2>
                        <div className="space-y-3">
                            {diagnostics.map((diag, i) => (
                                <div key={i} className="bg-yellow-50 p-3 rounded border">
                                    <p className="font-medium">{diag.title}</p>
                                    <p className="text-sm text-gray-600">{diag.description}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Third-party Summary */}
                {audits['third-party-summary'] && (
                    <section className="bg-white rounded-xl shadow p-6 border border-gray-100">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2"><RectangleGroupIcon className="h-5 w-5" /> Third-Party Summary</h2>
                        <div className="space-y-3">
                            {audits['third-party-summary'].details.items.map((item, idx) => (
                                <div key={idx} className="bg-gray-50 p-3 rounded border">
                                    <p className="font-medium">{item.entity}</p>
                                    <p className="text-sm">Requests: {item.requestCount}</p>
                                    <p className="text-sm">Transfer Size: {(item.transferSize / 1024).toFixed(1)} KB</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Unused JS & CSS */}
                {(audits['unused-javascript'] || audits['unused-css-rules']) && (
                    <section className="bg-white rounded-xl shadow p-6 border border-gray-100">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2"><CodeBracketSquareIcon className="h-5 w-5" /> Unused JavaScript & CSS</h2>
                        <div className="space-y-4">
                            {['unused-javascript', 'unused-css-rules'].map(key => {
                                const audit = audits[key];
                                if (!audit) return null;
                                return (
                                    <div key={key}>
                                        <h3 className="font-medium">{audit.title}</h3>
                                        {audit.details?.items && (
                                            <ul className="list-disc pl-6 text-sm">
                                                {audit.details.items.map((item, i) => (
                                                    <li key={i}>{item.url} - {item.wastedBytes ? `${(item.wastedBytes / 1024).toFixed(1)} KB wasted` : ''}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* Critical Request Chains */}
                {audits['critical-request-chains']?.details?.chains && (
                    <section className="bg-white rounded-xl shadow p-6 border border-gray-100">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2"><BoltIcon className="h-5 w-5" /> Critical Request Chains</h2>
                        <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-96">
                            {JSON.stringify(audits['critical-request-chains'].details.chains, null, 2)}
                        </pre>
                    </section>
                )}

                {/* Passed Audits */}
                <section className="bg-white rounded-xl shadow p-6 border border-gray-100">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2"><CheckCircleIcon className="h-5 w-5 text-green-600" /> Passed Audits</h2>
                        <button onClick={() => setShowPassed(!showPassed)} className="text-sm text-blue-600 underline">
                            {showPassed ? 'Hide' : 'Show'}
                        </button>
                    </div>
                    {showPassed && (
                        <div className="max-h-96 overflow-y-auto space-y-3">
                            {passedAudits.map((pass, i) => (
                                <div key={i} className="bg-green-50 p-3 rounded border">
                                    <p className="font-medium text-green-700">{pass.title}</p>
                                    <p className="text-sm text-green-600">{pass.description}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Resource Summary */}
                {audits['resource-summary'] && (
                    <section className="bg-white rounded-xl shadow p-6 border border-gray-100">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2"><DocumentChartBarIcon className="h-5 w-5" /> Resource Summary</h2>
                        <ul className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                            {audits['resource-summary'].details.items.map((item, idx) => (
                                <li key={idx} className="p-4 bg-gray-50 rounded border">
                                    <p className="font-semibold">{item.resourceType}</p>
                                    <p className="text-sm text-gray-600">{item.requestCount} requests</p>
                                    <p className="text-sm text-gray-600">{(item.transferSize / 1024).toFixed(1)} KB</p>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {/* Final Screenshot */}
                {finalScreenshot && (
                    <section className="bg-white rounded-xl shadow p-6 text-center border border-gray-100">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2 justify-center"><CameraIcon className="h-5 w-5" /> Final Screenshot</h2>
                        <div className="relative mx-auto w-fit rounded-2xl border shadow-lg p-2 bg-gray-900">
                            <img src={finalScreenshot} alt="Final Screenshot" className="rounded-lg max-w-[300px] md:max-w-[400px]" />
                        </div>
                    </section>
                )}

                {/* Raw JSON */}
                {showJson && (
                    <div className="bg-gray-900 text-green-200 font-mono text-xs rounded-lg p-4 overflow-auto max-h-[500px]">
                        <code>{JSON.stringify(report, null, 2)}</code>
                    </div>
                )}
            </div>
        </Authenticated>
    );
}