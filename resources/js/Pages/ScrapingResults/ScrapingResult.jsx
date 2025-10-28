import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { Globe, Mail, Facebook, Instagram, Image as ImageIcon, Monitor } from 'lucide-react';

export default function ScrapingResult({ auth, results }) {
    const keywords = Object.keys(results);
    const [currentKeyword, setCurrentKeyword] = useState(keywords[0] || null);

    const pages = currentKeyword ? Object.keys(results[currentKeyword]) : [];
    const [currentPage, setCurrentPage] = useState(pages[0] || null);

    // Always filter out empty pages
    const filteredPages = pages.filter((p) => results[currentKeyword]?.[p]?.length > 0);

    const ads = currentKeyword && currentPage ? results[currentKeyword][currentPage] : [];

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Scraping Results" />

            <div className="p-6 space-y-8">
                {/* --- Keyword Selector --- */}
                {keywords.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                        {keywords.map((kw) => (
                            <button
                                key={kw}
                                onClick={() => {
                                    setCurrentKeyword(kw);
                                    const firstPage = Object.keys(results[kw]).find(
                                        (p) => results[kw][p]?.length > 0
                                    );
                                    setCurrentPage(firstPage || null);
                                }}
                                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                                    currentKeyword === kw
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'bg-white border text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                {kw}
                            </button>
                        ))}
                    </div>
                )}

                {/* --- Ads Table --- */}
                {ads.length > 0 ? (
                    <div className="bg-white shadow-xl rounded-xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm border-collapse">
                                <thead className="bg-gray-200 sticky top-0 z-10 text-gray-700 uppercase text-xs">
                                    <tr>
                                    <th className="px-4 py-3 text-left min-w-[100px]">Ad Rank</th>
                                        <th className="px-4 py-3 text-left">Ad URL</th>
                                        <th className="px-4 py-3 text-left">Ad Name</th>
                                        {/* <th className="px-4 py-3 text-left">Ad Subtext</th> */}
                                        <th className="px-4 py-3 text-left">Image</th>
                                        <th className="px-4 py-3 text-left hidden lg:table-cell">Socials</th>
                                        <th className="px-4 py-3 text-left">Email</th>
                                        <th className="px-4 py-3 text-left">Scrape Time</th>
                                        <th className="px-4 py-3 text-left">Screenshot</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {ads.map((ad, index) => (
                                        <tr key={index} className="hover:bg-gray-50 transition">
                                            <td className="px-4 py-3 ">{ad.rank_page}</td>
                                            <td className="px-4 py-3 max-w-xs truncate">
                                                {ad.ad_url !== '-' ? (
                                                    <a
                                                        href={ad.ad_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-blue-600 hover:underline"
                                                    >
                                                        {ad.ad_url}
                                                    </a>
                                                ) : (
                                                    <span className="text-gray-400">-</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 font-medium text-gray-800 max-w-[500px] truncate">
                                                {ad.ad_name}
                                            </td>
                                            {/* <td className="px-4 py-3 text-gray-600 max-w-[250px] truncate">
                                                {ad.ad_subtext}
                                            </td> */}
                                            <td className="px-4 py-3">
                                                {ad.image_url !== '-' ? (
                                                    <img
                                                        src={ad.image_url}
                                                        alt="ad"
                                                        className="w-14 h-14 rounded-lg object-cover border"
                                                    />
                                                ) : (
                                                    <ImageIcon className="w-6 h-6 text-gray-400" />
                                                )}
                                            </td>
                                            <td className="px-4 py-3 hidden lg:table-cell space-x-2">
                                                {ad.facebook && ad.facebook !== '-' && (
                                                    <a
                                                        href={ad.facebook}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        <Facebook className="w-5 h-5 text-blue-500 hover:text-blue-600 inline" />
                                                    </a>
                                                )}
                                                {ad.instagram && ad.instagram !== '-' && (
                                                    <a
                                                        href={ad.instagram}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        <Instagram className="w-5 h-5 text-pink-500 hover:text-pink-600 inline" />
                                                    </a>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                {ad.email !== '-' ? (
                                                    <a
                                                        href={`mailto:${ad.email}`}
                                                        className="flex items-center text-gray-700 hover:text-blue-600"
                                                    >
                                                        <Mail className="w-4 h-4 mr-1" /> {ad.email}
                                                    </a>
                                                ) : (
                                                    <span className="text-gray-400">-</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                                                {ad.scrape_time}
                                            </td>
                                            <td className="px-4 py-3">
                                                {ad.screenshot && ad.screenshot !== '-' ? (
                                                    <a
                                                        href={`${ad.screenshot.split('\\').pop()}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-medium transition"
                                                    >
                                                        <Monitor className="w-4 h-4 mr-1" /> View
                                                    </a>
                                                ) : (
                                                    <span className="text-gray-400">-</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center bg-gray-50 p-10 rounded-xl border border-dashed">
                        <Globe className="w-12 h-12 text-gray-400 mb-3" />
                        <p className="text-gray-500">No ads found for this page.</p>
                    </div>
                )}

                {/* --- Pagination by Page --- */}
                {filteredPages.length > 1 && (
                    <div className="mt-6 flex justify-center flex-wrap gap-2">
                        {filteredPages.map((page) => (
                            <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`px-5 py-2 rounded-full text-sm font-medium shadow-sm transition ${
                                    currentPage === page
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'bg-white border text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                {page}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
