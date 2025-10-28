import Authenticated from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function LightHouseReport({ reportHtml, websiteUrl, timestamp, auth }) {
    return (
        <Authenticated user={auth.user}>
            <Head title="Audit Results" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">
                    Lighthouse Report for <span className="underline">{websiteUrl}</span>
                </h1>

                <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">
                    Generated at: {timestamp}
                </p>

                {reportHtml ? (
                    <iframe
                        src={`/${reportHtml}`}  
                        className="w-full h-[80vh] border border-gray-300 dark:border-gray-700 rounded-md"
                        title="Lighthouse Report"
                    />
                ) : (
                    <p className="text-red-600">No report available.</p>
                )}
            </div>
        </Authenticated>
    );
}
