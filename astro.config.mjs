import { unified } from '@astrojs/markdown-remark'
import mdx from '@astrojs/mdx'
import svelte from '@astrojs/svelte'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

import { rehypePlugins, remarkPlugins } from './src/mdx/plugins.mjs'

export default defineConfig({
	site: 'https://docs.vicinae.com',

	// Pages keep the URLs they have always had: /install/linux, no trailing
	// slash. The build writes install/linux.html, so the web server has to
	// try `<path>.html` for a path without an extension.
	trailingSlash: 'never',
	build: { format: 'file' },

	integrations: [mdx(), svelte()],

	markdown: {
		// The pages rely on remark/rehype plugins, so they are rendered with the
		// unified pipeline rather than Astro's default processor.
		processor: unified({
			remarkPlugins,
			rehypePlugins,
			// Off so that prose is published as written: `--flag` stays two hyphens
			// and quotes stay straight, as on the site until now.
			smartypants: false,
		}),
		// Code blocks are highlighted by rehypeCodeBlocks in src/mdx/plugins.mjs.
		syntaxHighlight: false,
	},

	// Pages linked from what is on screen are fetched in the background, so a
	// click shows the next page without waiting for the network. public/_headers
	// lets the browser keep those copies for a while.
	prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },

	vite: {
		plugins: [tailwindcss()],
	},
})
