import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'

// One MDX file per page. The path under src/content/docs is the page's URL:
// install/linux.mdx is served at /install/linux, index.mdx at /.
export const collections = {
	docs: defineCollection({
		loader: glob({ pattern: '**/*.mdx', base: './src/content/docs' }),
	}),
}
