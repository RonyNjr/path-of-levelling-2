import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
	plugins: [react()],
	// Shown in Settings > About. npm sets npm_package_version when running "npm run build".
	define: {
		__APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? ""),
	},
	base: './',
	build: {
		outDir: 'dist-react',
	},
	publicDir: 'assets',
	server: {
		port: 5123,
		strictPort: true,
	},
});
