import { unified } from '@astrojs/markdown-remark'
import mdx from '@astrojs/mdx'
import svelte from '@astrojs/svelte'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

import { rehypePlugins, remarkPlugins } from './src/mdx/plugins.mjs'

export default defineConfig({
	site: 'https://docs.vicinae.com',

	// URLs have no trailing slash: /install/linux is built as install/linux.html.
	trailingSlash: 'never',
	build: { format: 'file' },

	integrations: [mdx(), svelte()],

	markdown: {
		// Astro's default processor does not run remark/rehype plugins.
		processor: unified({
			remarkPlugins,
			rehypePlugins,
			// Keep `--flag` as two hyphens and quotes straight.
			smartypants: false,
		}),
		// Code blocks are highlighted by rehypeCodeBlocks in src/mdx/plugins.mjs.
		syntaxHighlight: false,
	},

	// Links on screen are fetched in the background so a click does not wait
	// for the network; public/_headers lets the browser reuse those copies.
	prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },

	vite: {
		plugins: [tailwindcss()],
	},
})
