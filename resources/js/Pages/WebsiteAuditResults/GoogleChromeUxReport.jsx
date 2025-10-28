import Authenticated from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function GoogleChromeUxReport({ auth, cruxData }) {

    const record = cruxData?.record ?? {};

    const { key = {}, metrics = {}, collectionPeriod = {} } = record;

    const formatMillis = (ms) => (ms / 1000).toFixed(2) + 's';

    const metricDisplayNames = {
        first_contentful_paint: 'First Contentful Paint',
        interaction_to_next_paint: 'Interaction to Next Paint',
        largest_contentful_paint: 'Largest Contentful Paint',
        round_trip_time: 'Round Trip Time',
        cumulative_layout_shift: 'Cumulative Layout Shift',
        experimental_time_to_first_byte: 'Time to First Byte (Experimental)',
    };

    const getBadgeColor = (metricName) => {
        switch (metricName) {
            case 'cumulative_layout_shift':
                return 'bg-green-500 text-white'; 
            default:
                return 'bg-blue-600 text-white';
        }
    };

    return (
        <Authenticated user={auth.user}>
            <Head title="Google Chrome UX Report" />
            <div className="max-w-6xl mx-auto p-8 space-y-10 font-sans">
                <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
                    Google Chrome UX Report
                </h1>

                {/* Metrics Overview */}
                <section>
                    <h2 className="text-3xl font-semibold mb-6 text-gray-800">
                        Metrics Overview
                    </h2>

                    <div className="grid md:grid-cols-2 gap-8">
                        {Object.entries(metrics).map(([metricName, metricData]) => {
                            const displayName =
                                metricDisplayNames[metricName] ||
                                metricName.replace(/_/g, ' ');

                            const percentile = metricData?.percentiles?.p75 ?? 'N/A';
                            const histogram = Array.isArray(metricData?.histogram)
                                ? metricData.histogram
                                : [];

                            return (
                                <div
                                    key={metricName}
                                    className="bg-gradient-to-r from-indigo-50 to-indigo-100 rounded-xl p-6 shadow-lg border border-indigo-200 hover:shadow-xl transition"
                                >
                                    <h3 className="text-xl font-bold text-indigo-900 mb-3">
                                        {displayName}
                                    </h3>

                                    <div className="flex items-center mb-4">
                                        <span
                                            className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getBadgeColor(
                                                metricName
                                            )}`}
                                        >
                                            Percentile (p75):{' '}
                                            {typeof percentile === 'number'
                                                ? formatMillis(percentile)
                                                : percentile}
                                        </span>
                                    </div>

                                    <div>
                                        <h4 className="text-indigo-800 font-semibold mb-2">
                                            Histogram
                                        </h4>

                                        {histogram.length > 0 ? (
                                            <table className="w-full text-left border-collapse rounded-md overflow-hidden">
                                                <thead className="bg-indigo-200 text-indigo-900 font-semibold">
                                                    <tr>
                                                        <th className="p-3 border border-indigo-300">Start (ms)</th>
                                                        <th className="p-3 border border-indigo-300">End (ms)</th>
                                                        <th className="p-3 border border-indigo-300">Density</th>
                                                        <th className="p-3 border border-indigo-300">Visualization</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {histogram.map((item, idx) => {
                                                        const densityPercent = (item.density * 100).toFixed(2);
                                                        return (
                                                            <tr
                                                                key={idx}
                                                                className={
                                                                    idx % 2 === 0
                                                                        ? 'bg-indigo-50'
                                                                        : 'bg-indigo-100'
                                                                }
                                                            >
                                                                <td className="p-2 border border-indigo-300">{item.start}</td>
                                                                <td className="p-2 border border-indigo-300">{item.end ?? '∞'}</td>
                                                                <td className="p-2 border border-indigo-300">{densityPercent}%</td>
                                                                <td className="p-2 border border-indigo-300">
                                                                    <div
                                                                        className="h-4 bg-indigo-300 rounded"
                                                                        style={{ width: `${densityPercent}%` }}
                                                                    />
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        ) : (
                                            <p className="text-gray-500">No histogram data available.</p>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* URL Section */}
                <section className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <h2 className="text-2xl font-semibold mb-3 text-gray-700">URL Analyzed</h2>
                    <p className="text-blue-700 underline text-lg truncate">
                        {key.url ?? 'N/A'}
                    </p>
                </section>

                {/* Collection Period */}
                <section className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <h2 className="text-2xl font-semibold mb-3 text-gray-700">Collection Period</h2>
                    {collectionPeriod?.firstDate && collectionPeriod?.lastDate ? (
                        <p className="text-gray-600 text-lg">
                            From:{' '}
                            <time dateTime={`${collectionPeriod.firstDate.year}-${collectionPeriod.firstDate.month
                                .toString()
                                .padStart(2, '0')}-${collectionPeriod.firstDate.day
                                .toString()
                                .padStart(2, '0')}`}>
                                {collectionPeriod.firstDate.year}-
                                {collectionPeriod.firstDate.month.toString().padStart(2, '0')}-
                                {collectionPeriod.firstDate.day.toString().padStart(2, '0')}
                            </time>
                            <br />
                            To:{' '}
                            <time dateTime={`${collectionPeriod.lastDate.year}-${collectionPeriod.lastDate.month
                                .toString()
                                .padStart(2, '0')}-${collectionPeriod.lastDate.day
                                .toString()
                                .padStart(2, '0')}`}>
                                {collectionPeriod.lastDate.year}-
                                {collectionPeriod.lastDate.month.toString().padStart(2, '0')}-
                                {collectionPeriod.lastDate.day.toString().padStart(2, '0')}
                            </time>
                        </p>
                    ) : (
                        <p className="text-gray-500">No collection period data available.</p>
                    )}
                </section>
            </div>
        </Authenticated>
    );
}
