// llms.txt (an index of the pages) and llms-full.txt (all of them in one
// file), following https://llmstxt.org.

import { VICINAE_DOCS_URL } from './constants'
import { toPlainMarkdown } from './markdown'
import { getListedPages } from './pages'

const SITE_TITLE = 'Vicinae'
const SITE_DESCRIPTION =
	'Vicinae is a cross-desktop, keyboard-driven application launcher for Linux. It supports extensions, theming, clipboard management, and more.'

function markdownUrl(href: string) {
	return `${VICINAE_DOCS_URL}${href === '/' ? '/index.md' : `${href}.md`}`
}

export async function buildLlmsIndex(): Promise<string> {
	const lines = [`# ${SITE_TITLE}`, '', `> ${SITE_DESCRIPTION}`, '']

	let currentSection: string | undefined
	for (const page of await getListedPages()) {
		if (page.section !== currentSection) {
			currentSection = page.section
			lines.push('', `## ${currentSection}`, '')
		}
		lines.push(`- [${page.title}](${markdownUrl(page.href)})`)
	}

	return `${lines.join('\n').replace(/\n{3,}/g, '\n\n')}\n`
}

export async function buildLlmsFull(): Promise<string> {
	const lines = [`# ${SITE_TITLE}`, '', `> ${SITE_DESCRIPTION}`, '']

	let currentSection: string | undefined
	for (const page of await getListedPages()) {
		if (page.section !== currentSection) {
			currentSection = page.section
			lines.push(`## ${currentSection}`, '')
		}
		lines.push(await toPlainMarkdown(page.entry.body ?? ''), '', '---', '')
	}

	return `${lines.join('\n')}\n`
}
