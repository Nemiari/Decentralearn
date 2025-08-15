import NextBundleAnalyzer from '@next/bundle-analyzer'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

const reactDomPatchPath = join(__dirname, 'patches', 'fix-finddomnode')
const reactDomPolyfillPath = join(reactDomPatchPath, 'react-dom-polyfill.js')

const BundleAnalyzer = NextBundleAnalyzer({
	enabled: process.env.ANALYZE === 'true',
})

/** @type {import('next').NextConfig} */
const nextConfig = {
	eslint: {
		ignoreDuringBuilds: true,
	},
	typescript: {
		ignoreBuildErrors: true,
	},
	images: {
		unoptimized: true,
	},
	devIndicators: false,
	webpack: (config, { isServer, webpack }) => {
		// Handle native modules that don't work in browser environment
		if (!isServer) {
			config.resolve.fallback = {
				...config.resolve.fallback,
				fs: false,
				net: false,
				tls: false,
				child_process: false,
				dns: false,
			}

			// buffer and process as global polyfills
			config.plugins.push(
				new webpack.ProvidePlugin({
					Buffer: ['buffer', 'Buffer'],
					process: 'process/browser',
				})
			)

			// alias for react-dom to use our polyfill
			config.resolve.alias = {
				...config.resolve.alias,
				'react-dom$': reactDomPolyfillPath,
				'react-dom/client$': reactDomPolyfillPath,
				'react-dom/server$': reactDomPolyfillPath,
			}

			// plugin to replace the problematic module
			config.plugins.push(
				new webpack.NormalModuleReplacementPlugin(
					/node_modules\/@fluentui\/react-component-ref\/dist\/es\/RefFindNode\.js$/,
					join(reactDomPatchPath, 'RefFindNode-replacement.js')
				)
			);
		}

		return config
	},
}

export default BundleAnalyzer(nextConfig);