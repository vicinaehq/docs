// Plain-text views of a page's MDX source: title, description, search
// sections, and the markdown served as /page.md and in llms-full.txt.

import { slugifyWithCounter } from '@sindresorhus/slugify'
import type { Nodes, Root } from 'mdast'
import { toString as nodeText } from 'mdast-util-to-string'
import { remark } from 'remark'
import remarkMdx from 'remark-mdx'
import { SKIP, visit } from 'unist-util-visit'

import { VICINAE_DOCS_URL } from './constants'

const parser = remark().use(remarkMdx)

function parse(source: string): Root {
	return parser.parse(source)
}

export function extractTitle(source: string): string | undefined {
	for (const node of parse(source).children) {
		if (node.type === 'heading' && node.depth === 1) {
			return nodeText(node)
		}
	}
}

/** The first paragraph of text after the page's h1. */
export function extractDescription(source: string): string | undefined {
	let foundTitle = false
	for (const node of parse(source).children) {
		if (node.type === 'heading' && node.depth === 1) {
			foundTitle = true
			continue
		}
		if (foundTitle && node.type === 'paragraph') {
			// An image-only paragraph would yield the image's alt text.
			if (node.children.every((child) => child.type === 'image')) continue

			return nodeText(node).replace(/\s+/g, ' ').trim()
		}
	}
}

export function shortenDescription(description: string): string {
	if (description.length <= 160) return description

	const truncated = description.slice(0, 160)
	const lastSentence = truncated.search(/[.!] [A-Z][^.]*$/)
	if (lastSentence > 60) {
		return truncated.slice(0, lastSentence + 1)
	}
	const lastSpace = truncated.lastIndexOf(' ')
	return `${lastSpace > 60 ? truncated.slice(0, lastSpace) : truncated}...`
}

function isMdxNode(node: { type: string }, ...types: Array<string>) {
	return types.includes(node.type)
}

function remarkStripMdx() {
	return (tree: Root) => {
		visit(tree, (node, index, parent) => {
			if (!parent || typeof index !== 'number') return

			if (isMdxNode(node, 'mdxjsEsm', 'mdxTextExpression', 'mdxFlowExpression')) {
				parent.children.splice(index, 1)
				return [SKIP, index]
			}

			if (isMdxNode(node, 'mdxJsxFlowElement', 'mdxJsxTextElement')) {
				// Keep what a component wraps, drop the component itself.
				const children = 'children' in node ? (node.children as Array<Nodes>) : []
				parent.children.splice(index, 1, ...(children as Array<never>))
				return [SKIP, index]
			}
		})
	}
}

function remarkAbsoluteUrls() {
	return (tree: Root) => {
		visit(tree, (node) => {
			if ((node.type === 'link' || node.type === 'image') && node.url.startsWith('/')) {
				node.url = VICINAE_DOCS_URL + node.url
			}
		})
	}
}

const stripper = remark().use(remarkMdx).use(remarkStripMdx).use(remarkAbsoluteUrls)

/** The page as plain markdown, with absolute links. */
export async function toPlainMarkdown(source: string): Promise<string> {
	const result = await stripper.process(source)
	return String(result)
		.replace(/\n{3,}/g, '\n\n')
		.trim()
}

/** A searchable section: its heading, its anchor (none for the page title) and its paragraphs. */
export type Section = [title: string, hash: string | null, content: Array<string>]

function textOf(node: Nodes): string {
	if ('children' in node) return (node.children as Array<Nodes>).map(textOf).join('')
	return 'value' in node ? node.value : ''
}

// Split a page at its h1 and h2 headings. Anchors are computed the way
// rehypeHeadingAnchors renders them, so results link to the right place.
export function extractSections(source: string): Array<Section> {
	const slugify = slugifyWithCounter()
	const sections: Array<Section> = []

	visit(parse(source), (node) => {
		if (node.type !== 'heading' && node.type !== 'paragraph') return

		const content = textOf(node).trim()
		if (node.type === 'heading' && node.depth <= 3) {
			const hash = node.depth === 1 ? null : slugify(content)
			if (node.depth <= 2) {
				sections.push([content, hash, []])
				return SKIP
			}
		}
		sections.at(-1)?.[2].push(content)
		return SKIP
	})

	return sections
}
