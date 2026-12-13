import type { APIRoute } from 'astro'

import { VICINAE_DOCS_URL } from '../lib/constants'
import { getListedPages } from '../lib/pages'

export const GET: APIRoute = async () => {
	const pages = await getListedPages()
	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...pages.map((page) => `  <url><loc>${VICINAE_DOCS_URL}${page.href}</loc></url>`),
		'</urlset>',
		'',
	].join('\n')

	return new Response(xml, {
		headers: { 'Content-Type': 'application/xml; charset=utf-8' },
	})
}
