// Browser side of the docs search. The index is not part of any page: the
// section data (/search-index.json) and the search library are fetched the
// first time the search dialog is opened.

import type { SearchIndexEntry } from './search-index'

export interface SearchResult {
	url: string
	title: string
	/** Title of the page the section is on; absent when the result is the page itself. */
	pageTitle?: string
	/** Sidebar group the page is listed under. */
	group?: string
}

type Search = (query: string, developer: boolean) => Array<SearchResult>

const DEVELOPER_PREFIX = '/extensions'

let loading: Promise<Search> | undefined

async function build(): Promise<Search> {
	const [flexsearch, response] = await Promise.all([
		import('flexsearch'),
		fetch('/search-index.json'),
	])
	if (!response.ok) {
		throw new Error(`Could not load the search index (${response.status})`)
	}
	const entries: Array<SearchIndexEntry> = await response.json()

	const FlexSearch = flexsearch.default ?? flexsearch
	const index = new FlexSearch.Document({
		tokenize: 'full',
		document: {
			id: 'url',
			index: 'content',
			store: ['title', 'pageTitle', 'group'],
		},
		context: {
			resolution: 9,
			depth: 2,
			bidirectional: true,
		},
	})

	for (const { url, group, sections } of entries) {
		for (const [title, hash, content] of sections) {
			index.add({
				url: url + (hash ? `#${hash}` : ''),
				title,
				content: [title, ...content].join('\n'),
				pageTitle: hash ? sections[0][0] : undefined,
				group,
			})
		}
	}

	return (query, developer) => {
		const found = index.search(query, { limit: 20, enrich: true })
		if (found.length === 0) return []

		const results: Array<SearchResult> = found[0].result.map(
			(item: { id: string; doc: Omit<SearchResult, 'url'> }) => ({
				url: item.id,
				...item.doc,
			}),
		)
		// Results stay within the half of the docs the reader is in.
		return results
			.filter((result) => result.url.startsWith(DEVELOPER_PREFIX) === developer)
			.slice(0, 5)
	}
}

export function loadSearch(): Promise<Search> {
	loading ??= build().catch((error) => {
		loading = undefined
		throw error
	})
	return loading
}
