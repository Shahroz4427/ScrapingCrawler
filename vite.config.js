import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.jsx',
            refresh: true,
        }),
        react(),
    ],
    build: {
        rollupOptions: {
            output: {
                manualChunks: {
                    reactSelect: ['react-select'],
                    tagify: ['@yaireo/tagify'],
                    heroIcons:['@heroicons/react']
                },
            },
        },
    },
});
