import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Tagify from '@yaireo/tagify/dist/react.tagify';
import { Head, useForm } from '@inertiajs/react';
import { useState, useEffect, useMemo } from 'react';
import '@yaireo/tagify/dist/tagify.css';
import Select from 'react-select';
import AsyncSelect from 'react-select/async';
import './scrapingform.css';

export default function ScrapingForm({ auth }) {
    
    const { data, setData, post, processing, errors } = useForm({
        keywords: [],
        country_code: '',
        country_name: '',
        city: '',
        latitude: '',
        longitude: '',
        max_pages: ''
    });

    const [countriesList, setCountriesList] = useState(null);
    const [loadingCountries, setLoadingCountries] = useState(true);

    useEffect(() => {
        import('@/constants/countries.json').then((module) => {
            setCountriesList(module.default.data); // store raw JSON only once
            setLoadingCountries(false);
        });
    }, []);

    const countryOptions = useMemo(() => {
        if (!countriesList) return [];
        return countriesList.map(c => ({
            value: c.iso2,
            label: c.country,
            cities: c.cities || []
        }));
    }, [countriesList]); // only recomputes if JSON changes

    const handleKeywordChange = (e) => {
        const parsed = JSON.parse(e.detail.value);
        setData('keywords', parsed.map(item => item.value));
    };

    const handleCountryChange = (selectedOption) => {
        setData('country_code', selectedOption?.value || '');
        setData('country_name', selectedOption?.label || '');
        setData('city', '');
    };

    const handleCityChange = (selectedOption) => {
        setData('city', selectedOption?.value || '');
    };

    // Async loader for cities
    const loadCityOptions = (inputValue) => {
        const selectedCountry = countryOptions.find(c => c.value === data.country_code);
        if (!selectedCountry || !selectedCountry.cities) return Promise.resolve([]);

        const filtered = selectedCountry.cities
            .filter(city => city.toLowerCase().includes(inputValue.toLowerCase()))
            .slice(0, 50) // limit to 50 for performance
            .map(city => ({ label: city, value: city }));

        return Promise.resolve(filtered);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('scraping.store'));
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Scrape Google Data" />
            <div className="max-w-3xl mx-auto mt-5 bg-white rounded-2xl shadow-lg overflow-hidden ">
                <div className="px-8 py-6 border-b border-gray-200">
                    <h1 className="text-3xl font-semibold text-gray-800">Scrape Google Ads</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Use keywords, a country, and scraping type to collect Google Ads.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="grid gap-6 p-8 sm:grid-cols-2">

                    {/* Keywords Input */}
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Enter Keywords</label>
                        <div className="tagify-wrapper">
                            <Tagify
                                settings={{ whitelist: [], maxTags: 10, placeholder: "e.g. car insurance, buy laptop..." }}
                                onChange={handleKeywordChange}
                            />
                        </div>
                        {errors.keywords && <p className="text-red-500 text-sm mt-1">{errors.keywords}</p>}
                    </div>

                    {/* Country Select */}
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Select Country</label>
                        <Select
                            isDisabled={loadingCountries}
                            options={countryOptions}
                            onChange={handleCountryChange}
                            value={countryOptions.find(opt => opt.value === data.country_code)}
                            placeholder={loadingCountries ? "Loading countries..." : "Select a country..."}
                            menuPortalTarget={document.body}
                            styles={{
                                menuPortal: (base) => ({ ...base, zIndex: 9999 })
                            }}
                        />
                        {(errors.country_code || errors.country_name) && (
                            <p className="text-red-500 text-sm mt-1">
                                {errors.country_code || errors.country_name}
                            </p>
                        )}
                    </div>

                    {/* City Select (Async) */}
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Select City</label>
                        <AsyncSelect
                            isDisabled={!data.country_code}
                            cacheOptions
                            defaultOptions={data.country_code
                                ? countryOptions.find(c => c.value === data.country_code)?.cities
                                    .slice(0, 50)
                                    .map(city => ({ label: city, value: city }))
                                : []}
                            loadOptions={loadCityOptions}
                            onChange={handleCityChange}
                            value={data.city ? { label: data.city, value: data.city } : null}
                            placeholder={!data.country_code ? "Select a country first..." : "Search city..."}
                            menuPortalTarget={document.body}
                            styles={{
                                menuPortal: (base) => ({ ...base, zIndex: 9999 })
                            }}
                        />

                        {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city}</p>}
                    </div>

                    {/* Max Pages Select */}
                    <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Max Pages</label>
                        <Select
                            options={[
                                { value: 1, label: "1" },
                                { value: 2, label: "2" },
                                { value: 3, label: "3" },
                                { value: 4, label: "4" },
                                { value: 5, label: "5" },
                                { value: 6, label: "6" },
                                { value: 7, label: "7" },
                                { value: 8, label: "8" },
                            ]}
                            onChange={(selected) => setData("max_pages", selected.value)}
                            value={
                                data.max_pages
                                    ? { value: data.max_pages, label: String(data.max_pages) }
                                    : null
                            }
                            placeholder="Select max pages..."
                            menuPortalTarget={document.body}
                            styles={{
                                menuPortal: (base) => ({ ...base, zIndex: 9999 })
                            }}
                        />
                        {errors.max_pages && (
                            <p className="text-red-500 text-sm mt-1">{errors.max_pages}</p>
                        )}
                    </div>

                    {/* Latitude (Optional) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Latitude (optional)</label>
                        <input
                            type="number"
                            step="any"
                            name="latitude"
                            value={data.latitude || ""}
                            onChange={(e) => setData('latitude', e.target.value)}
                            placeholder="e.g. 37.7749"
                            className="w-full border-gray-300 rounded-md shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                        />
                    </div>

                    {/* Longitude (Optional) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Longitude (optional)</label>
                        <input
                            type="number"
                            step="any"
                            name="longitude"
                            value={data.longitude || ""}
                            onChange={(e) => setData('longitude', e.target.value)}
                            placeholder="e.g. -122.4194"
                            className="w-full border-gray-300 rounded-md shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                        />
                    </div>

                    {/* Submit */}
                    <div className="sm:col-span-2 text-right">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center bg-primary hover:brightness-110 text-white font-medium py-2 px-6 rounded-md transition"
                        >
                            {processing ? 'Searching...' : 'Search'}
                        </button>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
