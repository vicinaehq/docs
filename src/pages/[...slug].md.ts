// Every page is also served as plain markdown at the same URL with `.md`
// appended (`/index.md` for the home page), for tools that read docs as text.

import type { APIRoute, GetStaticPaths } from 'astro'

import { toPlainMarkdown } from '../lib/markdown'
import { getDocPages } from '../lib/pages'

export const getStaticPaths: GetStaticPaths = async () => {
	const pages = await getDocPages()
	return pages.map((page) => ({
		params: { slug: page.href === '/' ? 'index' : page.href.slice(1) },
		props: { source: page.entry.body ?? '' },
	}))
}

export const GET: APIRoute = async ({ props }) => {
	const markdown = await toPlainMarkdown(props.source)
	return new Response(`${markdown}\n`, {
		headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
	})
}
