// The data behind the docs search, built from the page sources and served
// as /search-index.json.

import { extractSections, type Section } from './markdown'
import { getDocPages } from './pages'

export interface SearchIndexEntry {
	url: string
	group?: string
	sections: Array<Section>
}

export async function buildSearchIndex(): Promise<Array<SearchIndexEntry>> {
	const pages = await getDocPages()
	return pages.map((page) => ({
		url: page.href,
		group: page.group,
		sections: extractSections(page.entry.body ?? ''),
	}))
}
