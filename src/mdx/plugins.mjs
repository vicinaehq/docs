// Markdown plugins for the docs pages. Everything a page needs beyond plain
// markdown is produced here as ordinary HTML at build time: highlighted code
// blocks with a copy button and an optional title, tabbed code groups,
// heading anchors, and lazy-loaded images. Nothing here needs a framework at runtime; the
// small behaviours (copy, tabs) are wired up in src/scripts/docs.ts.

import { slugifyWithCounter } from '@sindresorhus/slugify'
import * as acorn from 'acorn'
import { toString as hastToString } from 'hast-util-to-string'
import { h, s } from 'hastscript'
import { toString as mdastToString } from 'mdast-util-to-string'
import { mdxAnnotations } from 'mdx-annotations'
import { bundledLanguages, codeToHast, createCssVariablesTheme } from 'shiki'
import { SKIP, visit } from 'unist-util-visit'

import { icons } from '../lib/icons.js'

/** Drop the `false`/`undefined` entries left by `condition && node`. */
function present(children) {
	return children.filter(Boolean)
}

function icon(name, className) {
	return s(
		'svg',
		{
			viewBox: '0 0 24 24',
			fill: 'none',
			stroke: 'currentColor',
			strokeWidth: 2,
			strokeLinecap: 'round',
			strokeLinejoin: 'round',
			ariaHidden: 'true',
			class: className,
		},
		icons[name].map((d) => s('path', { d })),
	)
}

// ---------------------------------------------------------------------------
// Annotations
//
// `{{ title: 'settings.json' }}` after a code fence's language names the
// block. The remark half of mdx-annotations stores the object's source text
// on the node; parseAnnotation reads it back.

const ANNOTATION = 'annotation'

function parseAnnotation(source) {
	if (typeof source !== 'string' || source.trim() === '') return {}

	const node = acorn.parseExpressionAt(`(${source})`, 0, { ecmaVersion: 'latest' })
	if (node.type !== 'ObjectExpression') {
		throw new Error(`Annotation must be an object literal: ${source}`)
	}

	const values = {}
	for (const property of node.properties) {
		if (property.type !== 'Property' || property.computed || property.value.type !== 'Literal') {
			throw new Error(`Annotation values must be plain literals: ${source}`)
		}
		values[property.key.name ?? property.key.value] = property.value.value
	}
	return values
}

// ---------------------------------------------------------------------------
// Code blocks

// Token colors are CSS variables (--shiki-token-*) defined in
// src/styles/tailwind.css, so one highlighted block serves both themes.
const theme = createCssVariablesTheme({
	name: 'css-variables',
	variablePrefix: '--shiki-',
	variableDefaults: {},
	fontStyle: true,
})

const unknownLanguages = new Set()

async function highlight(code, language) {
	let lang = language
	if (!(lang in bundledLanguages) && lang !== 'txt') {
		if (!unknownLanguages.has(lang)) {
			unknownLanguages.add(lang)
			console.warn(`[code] no highlighter for "${lang}", rendering it as plain text`)
		}
		lang = 'txt'
	}

	const tree = await codeToHast(code, { lang: lang === 'txt' ? 'text' : lang, theme })
	// codeToHast returns <pre><code>…</code></pre>; only the tokens are kept,
	// the surrounding markup is ours.
	return tree.children[0].children[0].children
}

function isCodeBlock(node) {
	return (
		node.type === 'element' &&
		node.tagName === 'pre' &&
		node.children[0]?.type === 'element' &&
		node.children[0].tagName === 'code'
	)
}

function readCodeBlock(pre) {
	const code = pre.children[0]
	const language = code.properties.className?.[0]?.replace(/^language-/, '') ?? 'txt'
	const { title } = parseAnnotation(code.properties[ANNOTATION])

	return {
		code: hastToString(code).replace(/\n$/, ''),
		language,
		title,
	}
}

async function renderPanel(block) {
	const tokens = await highlight(block.code, block.language)
	const isLong = block.code.split('\n').length >= 20

	return h(
		'div',
		{ class: 'relative', dataCode: '' },
		present([
			h(
				'pre',
				{
					class:
						'max-h-[32rem] overflow-auto py-3.5 pr-12 pl-4 text-[0.84375rem]/[1.375rem] text-ink',
				},
				[h('code', { class: `language-${block.language}` }, tokens)],
			),
			isLong &&
				h('div', {
					class:
						'pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-surface to-transparent',
				}),
			// The button sits in a corner patch of the block's own background, so
			// a long first line is covered where it passes under the button
			// instead of showing through the icon. The patch reaches the top and
			// right edges, fades out to the left, and stops at the first line so
			// it never cuts into the second.
			h(
				'div',
				{
					class:
						'absolute top-0 right-0 flex h-[2.375rem] items-end bg-surface pr-2 pl-1 before:pointer-events-none before:absolute before:inset-y-0 before:right-full before:w-6 before:bg-linear-to-l before:from-surface before:to-transparent',
				},
				[
					h(
						'button',
						{
							type: 'button',
							dataCopy: '',
							ariaLabel: 'Copy code',
							class:
								'group/copy flex size-[1.875rem] items-center justify-center rounded-md text-muted transition-colors duration-200 hover:bg-hover hover:text-ink data-copied:text-accent-ink',
						},
						[
							icon('clipboard', 'size-[0.9375rem] group-data-copied/copy:hidden'),
							icon('check', 'hidden size-[0.9375rem] group-data-copied/copy:block'),
						],
					),
				],
			),
		]),
	)
}

/**
 * One bordered box holding one or more code blocks. With several blocks the
 * header carries a tab per block; with one, it carries the block's title, if
 * it has one.
 */
async function renderCodeGroup(blocks, groupTitle) {
	const hasTabs = blocks.length > 1
	const title = groupTitle ?? (hasTabs ? undefined : blocks[0].title)
	const labels = blocks.map((block) => block.title ?? block.language)
	const panels = await Promise.all(blocks.map(renderPanel))

	return h(
		'div',
		{
			class: 'not-prose my-5 overflow-hidden rounded-[0.625rem] border border-line bg-surface',
			dataCodeGroup: hasTabs ? '' : undefined,
		},
		present([
			(title || hasTabs) &&
				h(
					'div',
					{
						class:
							'flex min-h-[calc(--spacing(10)+1px)] flex-wrap items-center gap-x-4 border-b border-line px-4',
					},
					present([
						// Not a heading element: a code block's title is not a section of
						// the page and must stay out of the table of contents.
						title && h('div', { class: 'mr-auto text-xs font-medium text-ink' }, title),
						hasTabs &&
							h(
								'div',
								{ role: 'tablist', class: '-mb-px flex gap-4 text-xs font-medium' },
								labels.map((label, index) =>
									h(
										'button',
										{
											type: 'button',
											role: 'tab',
											ariaSelected: index === 0 ? 'true' : 'false',
											dataCodeTab: label,
											class:
												'border-b border-transparent py-2.5 text-muted transition-colors duration-200 hover:text-ink aria-selected:border-accent aria-selected:text-ink',
										},
										label,
									),
								),
							),
					]),
				),
			...panels.map((panel, index) =>
				h(
					'div',
					{
						dataCodePanel: hasTabs ? labels[index] : undefined,
						role: hasTabs ? 'tabpanel' : undefined,
						hidden: hasTabs && index > 0,
					},
					[panel],
				),
			),
		]),
	)
}

function jsxAttribute(node, name) {
	const attribute = node.attributes.find((attribute) => attribute.name === name)
	return typeof attribute?.value === 'string' ? attribute.value : undefined
}

/**
 * Replace every fenced code block, and every <CodeGroup> of them, with the
 * finished markup.
 */
function rehypeCodeBlocks() {
	return async (tree) => {
		const replacements = []

		visit(tree, (node, index, parent) => {
			if (node.type === 'mdxJsxFlowElement' && node.name === 'CodeGroup') {
				const blocks = node.children.filter(isCodeBlock).map(readCodeBlock)
				if (blocks.length === 0) {
					throw new Error('<CodeGroup> must contain at least one code block.')
				}
				replacements.push(async () => {
					parent.children[index] = await renderCodeGroup(blocks, jsxAttribute(node, 'title'))
				})
				return SKIP
			}

			if (isCodeBlock(node)) {
				const block = readCodeBlock(node)
				replacements.push(async () => {
					parent.children[index] = await renderCodeGroup([block])
				})
				return SKIP
			}
		})

		// Each replacement swaps a node in place, so the indices recorded during
		// the walk stay valid.
		await Promise.all(replacements.map((replace) => replace()))
	}
}

// ---------------------------------------------------------------------------
// Headings

/**
 * Give h2 and h3 an id and make the heading text a link to itself, with a
 * link icon that appears on hover. The ids use the same slug function the
 * site has always used, so existing links to sections keep working.
 */
function rehypeHeadingAnchors() {
	return (tree) => {
		const slugify = slugifyWithCounter()

		visit(tree, 'element', (node) => {
			if (node.tagName !== 'h2' && node.tagName !== 'h3') return

			node.properties.id ??= slugify(mdastToString(node))

			node.children = [
				h(
					'a',
					{
						href: `#${node.properties.id}`,
						class: 'group text-inherit no-underline hover:text-inherit',
					},
					[
						h(
							'span',
							{
								class:
									'absolute mt-[0.3125rem] -ml-6 hidden opacity-0 transition group-hover:opacity-100 group-focus:opacity-100 md:block',
							},
							[icon('link', 'size-4 text-muted transition hover:text-ink')],
						),
						...node.children,
					],
				),
			]
			return SKIP
		})
	}
}

// ---------------------------------------------------------------------------
// Images

/**
 * Load images only as they come near the viewport. Covers both markdown
 * images and <img> tags written in a page.
 */
function rehypeLazyImages() {
	const defaults = { loading: 'lazy', decoding: 'async' }

	return (tree) => {
		visit(tree, (node) => {
			if (node.type === 'element' && node.tagName === 'img') {
				node.properties = { ...defaults, ...node.properties }
			} else if (
				(node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') &&
				node.name === 'img'
			) {
				for (const [name, value] of Object.entries(defaults)) {
					if (!node.attributes.some((attribute) => attribute.name === name)) {
						node.attributes.push({ type: 'mdxJsxAttribute', name, value })
					}
				}
			}
		})
	}
}

export const remarkPlugins = [mdxAnnotations.remark]

export const rehypePlugins = [rehypeCodeBlocks, rehypeHeadingAnchors, rehypeLazyImages]
