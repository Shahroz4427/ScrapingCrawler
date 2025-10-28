import Authenticated from "@/Layouts/AuthenticatedLayout"
import { Head, Link } from "@inertiajs/react"

export default function WebsiteAuditHistory({ auth, audits }) {

    const routeMap = {
        CrUX: 'google-crux.show',
        GooglePageSpeed: 'google-page-insights.show',
        Lighthouse: 'lighthouse-audit.show',
    };

    const viewResourceRoute = (item) => {
        const routeName = routeMap[item.audit_tool];
        return routeName ? route(routeName, item.id) : null;
    };




    return (
        <Authenticated user={auth.user}>
            <Head title="Website Audit Performance" />

            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="mb-8">
                    <h1 className="text-4xl font-semibold text-gray-900">🕓 Website Performance Audit History</h1>
                    <p className="text-gray-600 mt-2">View all past audit sessions with timestamped records.</p>
                </div>

                <div className="bg-white shadow-md rounded-lg overflow-auto">
                    <table className="min-w-full text-sm text-left">
                        <thead className="bg-gray-800 text-white whitespace-nowrap">
                            <tr>
                                <th className="px-4 py-3">#</th>
                                <th className="px-4 py-3">Audit Tool</th>
                                <th className="px-4 py-3">Website</th>
                                <th className="px-4 py-3">Strategy</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Created At</th>
                                <th className="px-4 py-3">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {audits.data.length > 0 ? (
                                audits.data.map((item, idx) => (
                                    <tr
                                        key={item.id}
                                        className={idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}
                                    >
                                        <td className="px-4 py-3 font-medium text-gray-800">{item.id}</td>
                                        <td className="px-4 py-3">{item.audit_tool}</td>
                                        <td className="px-4 py-3">{item.website_url}</td>
                                        <td className="px-4 py-3">{item.strategy}</td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`px-2 py-1 text-xs font-semibold rounded-full ${item.status === "completed" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}
                                            >
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-gray-600">
                                            {new Date(item.created_at).toLocaleString()}
                                        </td>
                                        <td className="px-4 py-3">

                                            {item.status === "completed" && viewResourceRoute(item) ? (
                                                <Link
                                                    href={viewResourceRoute(item)}
                                                    className="inline-block px-3 py-1 text-xs font-semibold bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition"
                                                >
                                                    View
                                                </Link>
                                            ) : (
                                                <span
                                                    className="inline-block px-3 py-1 text-xs font-semibold bg-gray-200 text-gray-500 rounded-full cursor-not-allowed"
                                                >
                                                    View
                                                </span>
                                            )}

                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" className="px-6 py-6 text-center text-gray-500">
                                        No website audit's found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="mt-8 flex justify-center flex-wrap gap-2">
                    {audits.links.map((link, i) => (
                        <Link
                            key={i}
                            href={link.url || '#'}
                            className={`px-4 py-2 text-sm rounded-md border transition ${link.active
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                                }`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </div>
            </div>
        </Authenticated>
    )
}


