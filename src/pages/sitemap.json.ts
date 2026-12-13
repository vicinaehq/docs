// A machine-readable list of the pages: title, URL and the page's first
// paragraph.

import type { APIRoute } from 'astro'

import { VICINAE_DOCS_URL } from '../lib/constants'
import { extractDescription } from '../lib/markdown'
import { getListedPages } from '../lib/pages'

export const GET: APIRoute = async () => {
	const pages = await getListedPages()
	const sitemap = pages.map((page) => {
		const description = extractDescription(page.entry.body ?? '')
		return {
			title: page.title,
			url: `${VICINAE_DOCS_URL}${page.href}`,
			...(description && { description }),
		}
	})

	return new Response(`${JSON.stringify(sitemap, null, 2)}\n`, {
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	})
}
