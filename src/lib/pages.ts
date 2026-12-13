// The docs pages as the rest of the site sees them: a URL, a title, a
// description and where the page sits in the sidebar.

import { type CollectionEntry, getCollection } from 'astro:content'

import { extractDescription, extractTitle, shortenDescription } from './markdown'
import { allNavPages, groupFor } from './navigation'

export type DocEntry = CollectionEntry<'docs'>

export interface DocPage {
	entry: DocEntry
	/** URL path, e.g. `/install/linux`; `/` for the home page. */
	href: string
	/** Sidebar title when the page is listed there, otherwise its h1. */
	title: string
	/** First paragraph, shortened for meta tags. */
	description?: string
	/** Title of the sidebar group the page is listed under. */
	group?: string
	/** Path of the source file inside the repository. */
	sourcePath: string
}

function hrefFor(entry: DocEntry): string {
	return entry.id === 'index' ? '/' : `/${entry.id}`
}

const navTitles = new Map(allNavPages().map((page) => [page.href, page.title]))

// Keyed on the source text, so an edited page is re-read in dev.
const described = new Map<string, { body: string; page: DocPage }>()

export function describePage(entry: DocEntry): DocPage {
	const body = entry.body ?? ''
	const cached = described.get(entry.id)
	if (cached?.body === body) return cached.page

	const href = hrefFor(entry)
	const description = extractDescription(body)
	const page: DocPage = {
		entry,
		href,
		title: navTitles.get(href) ?? extractTitle(body) ?? entry.id,
		description: description ? shortenDescription(description) : undefined,
		group: groupFor(href)?.title,
		sourcePath: `src/content/docs/${entry.id}.mdx`,
	}
	described.set(entry.id, { body, page })
	return page
}

export async function getDocPages(): Promise<Array<DocPage>> {
	const entries = await getCollection('docs')
	return entries.map(describePage)
}

/**
 * Pages in sidebar order (manual, then extension docs). This is the order
 * used by llms.txt and the sitemaps, and it leaves out unlisted pages.
 */
export async function getListedPages(): Promise<Array<DocPage & { section: string }>> {
	const byHref = new Map((await getDocPages()).map((page) => [page.href, page]))
	return allNavPages().flatMap((navPage) => {
		const page = byHref.get(navPage.href)
		return page ? [{ ...page, title: navPage.title, section: navPage.section }] : []
	})
}
