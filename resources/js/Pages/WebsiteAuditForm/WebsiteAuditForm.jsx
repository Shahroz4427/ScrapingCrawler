import Authenticated from "@/Layouts/AuthenticatedLayout"
import { Head, useForm } from "@inertiajs/react"
import Select from 'react-select';
import './websiteauditform.css'


export default function WebsiteAuditForm({ auth }) {

    const { data, setData, post, processing, errors } = useForm({
        website_url: '',
        audit_tool: 'pagespeed', 
        strategy: 'desktop', 
    });
    
    const auditToolOptions = [
        { label: 'Google PageSpeed Insights', value: 'pagespeed' },
        { label: 'Chrome UX Report (CrUX)', value: 'crux' },
        { label: 'Lighthouse CI', value: 'lighthouse' } 
    ];
    
    const strategyOptions = [
        { label: 'Mobile', value: 'mobile' },
        { label: 'Desktop', value: 'desktop' },
    ];
    
    const handleSubmit = (e) => {

        e.preventDefault();
    
        let targetRoute = null;
    
        if (data.audit_tool === 'pagespeed') {
            targetRoute = route('google-page-insights.store');
        } else if (data.audit_tool === 'crux') {
            targetRoute = route('google-crux.store');
        } else if (data.audit_tool === 'lighthouse') { 
            targetRoute = route('lighthouse-audit.store');
        }

        post(targetRoute);
    };

    return (
        <Authenticated user={auth.user}>
            <Head title="Website Audit Performance" />

            <div className="max-w-3xl mx-auto mt-5 bg-white rounded-2xl shadow-lg overflow-hidden py-6">
                <div className="px-8 py-6 border-b border-gray-200">
                    <h1 className="text-3xl font-semibold text-gray-800">Website Performance Audit</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Enter a website URL and choose a tool to audit page performance, speed, and UX metrics.
                    </p>
                </div>
                <form onSubmit={handleSubmit} className="grid gap-6 p-8 sm:grid-cols-2">

                    {/* Website URL */}
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Website URL</label>
                        <input
                            type="url"
                            value={data.website_url}
                            onChange={(e) => setData('website_url', e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                            placeholder="https://example.com"
                            required
                        />
                        {errors.website_url && <p className="text-red-500 text-sm mt-1">{errors.website_url}</p>}
                    </div>

                    {/* Strategy Select */}
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Strategy</label>
                        <Select
                            options={strategyOptions}
                            onChange={(selected) => setData('strategy', selected.value)}
                            value={strategyOptions.find(opt => opt.value === data.strategy)}
                            placeholder="Select a strategy..."
                            menuPortalTarget={document.body} // moves menu outside form
                            styles={{
                              menuPortal: (base) => ({ ...base, zIndex: 9999 })
                            }}
                        />
                        {errors.strategy && <p className="text-red-500 text-sm mt-1">{errors.strategy}</p>}
                    </div>

                    {/* Audit Tool Select */}
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Audit Tool</label>
                        <Select
                            options={auditToolOptions}
                            onChange={(selected) => setData('audit_tool', selected.value)}
                            value={auditToolOptions.find(opt => opt.value === data.audit_tool)}
                            placeholder="Select an audit tool..."
                            menuPortalTarget={document.body} // moves menu outside form
                            styles={{
                              menuPortal: (base) => ({ ...base, zIndex: 9999 })
                            }}
                        />
                        {errors.audit_tool && <p className="text-red-500 text-sm mt-1">{errors.audit_tool}</p>}
                    </div>

                    {/* Submit */}
                    <div className="sm:col-span-2 text-right">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center bg-primary hover:brightness-110 text-white font-medium py-2 px-6 rounded-md transition"
                        >
                            {processing ? 'Auditing...' : 'Run Audit'}
                        </button>
                    </div>

                </form>
            </div>
        </Authenticated>
    )
}