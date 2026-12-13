// Theme toggle, mobile menu, search, code copy and tabs, and the
// table-of-contents marker. This runs once per visit, not once per page: the
// client router swaps pages in without reloading, so events are handled on
// the document.

import { THEME_STORAGE_KEY } from '../lib/constants'

// The theme follows the system until the toggle is used. The choice is stored
// only while it differs from the system, so toggling back follows it again.
const systemDark = window.matchMedia('(prefers-color-scheme: dark)')

function storedTheme(): string | null {
	try {
		return localStorage.getItem(THEME_STORAGE_KEY)
	} catch {
		// Storage can be unavailable (private mode).
		return null
	}
}

function toggleTheme() {
	const isDark = document.documentElement.classList.toggle('dark')
	try {
		if (isDark === systemDark.matches) {
			localStorage.removeItem(THEME_STORAGE_KEY)
		} else {
			localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light')
		}
	} catch {
		// The toggle still works for this page.
	}
}

systemDark.addEventListener('change', () => {
	if (storedTheme() === null) {
		document.documentElement.classList.toggle('dark', systemDark.matches)
	}
})

function copyCode(button: HTMLElement) {
	const code = button.closest('[data-code]')?.querySelector('pre')?.textContent ?? ''
	navigator.clipboard.writeText(code).then(() => {
		button.dataset.copied = ''
		button.setAttribute('aria-label', 'Copied')
		setTimeout(() => {
			delete button.dataset.copied
			button.setAttribute('aria-label', 'Copy code')
		}, 1000)
	})
}

// A tab switches every code group on the page that has the same label.
function selectCodeTab(tab: HTMLElement) {
	const label = tab.dataset.codeTab
	const topBefore = tab.getBoundingClientRect().top

	for (const group of document.querySelectorAll<HTMLElement>('[data-code-group]')) {
		const tabs = [...group.querySelectorAll<HTMLElement>('[data-code-tab]')]
		if (!tabs.some((other) => other.dataset.codeTab === label)) continue

		for (const other of tabs) {
			other.setAttribute('aria-selected', String(other.dataset.codeTab === label))
		}
		for (const panel of group.querySelectorAll<HTMLElement>('[data-code-panel]')) {
			panel.hidden = panel.dataset.codePanel !== label
		}
	}

	// Groups above may have changed height; keep the clicked tab in place.
	window.scrollBy(0, tab.getBoundingClientRect().top - topBefore)
}

// Svelte and the search dialog are downloaded when search is first used.
interface SearchDialog {
	open: () => void
}

let search: Promise<SearchDialog> | undefined

async function mountSearch(): Promise<SearchDialog> {
	const [{ mount }, { default: Search }] = await Promise.all([
		import('svelte'),
		import('../components/Search.svelte'),
	])

	// Its own element, re-attached each time the router replaces the body.
	const root = document.createElement('div')
	document.body.append(root)
	document.addEventListener('astro:after-swap', () => document.body.append(root))

	const dialog = mount(Search, { target: root })
	return { open: () => dialog.open() }
}

function openSearch() {
	const pending = search ?? mountSearch()
	search = pending
	pending.then(
		(dialog) => dialog.open(),
		() => {
			// Let the next attempt retry the download.
			search = undefined
		},
	)
}

document.addEventListener('click', (event) => {
	if (!(event.target instanceof Element)) return
	const target = event.target

	if (target.closest('[data-theme-toggle]')) {
		toggleTheme()
		return
	}

	if (target.closest('[data-search-open]')) {
		openSearch()
		return
	}

	const copyButton = target.closest<HTMLElement>('[data-copy]')
	if (copyButton) {
		copyCode(copyButton)
		return
	}

	const tab = target.closest<HTMLElement>('[data-code-tab]')
	if (tab) {
		selectCodeTab(tab)
		return
	}

	const mobileNav = document.querySelector<HTMLDialogElement>('#mobile-nav')
	if (!mobileNav) return

	if (target.closest('[data-mobile-nav-open]')) {
		mobileNav.showModal()
	} else if (target.closest('[data-mobile-nav-close]') || target === mobileNav) {
		// `target === mobileNav` is a click on the backdrop beside the panel.
		mobileNav.close()
	}
})

window.addEventListener('keydown', (event) => {
	if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
		event.preventDefault()
		openSearch()
	}
})

// Table of contents: mark every h2 section that is on screen.
let sections: Array<{ heading: HTMLElement; link: HTMLElement }> = []
let markScheduled = false

function markSections() {
	markScheduled = false
	const tops = sections.map(({ heading }) => heading.getBoundingClientRect().top)

	sections.forEach(({ link }, index) => {
		// A section runs from its heading to the next h2, or to the end of the page.
		const end = tops[index + 1] ?? Number.POSITIVE_INFINITY
		const onScreen = tops[index] < window.innerHeight && end > 0
		link.toggleAttribute('data-active', onScreen)
	})
}

function scheduleMarkSections() {
	if (markScheduled) return
	markScheduled = true
	requestAnimationFrame(markSections)
}

window.addEventListener('scroll', scheduleMarkSections, { passive: true })
window.addEventListener('resize', scheduleMarkSections)

// Depends on the page's markup, so it runs again after each navigation.
function setUpPage() {
	sections = []
	for (const link of document.querySelectorAll<HTMLElement>('[data-toc-link]')) {
		const heading = document.getElementById(link.dataset.tocLink ?? '')
		if (heading) sections.push({ heading, link })
	}
	markSections()

	// The search field shows "Ctrl K"; on Apple devices the shortcut is ⌘K.
	if (/(Mac|iPhone|iPod|iPad)/i.test(navigator.platform)) {
		for (const key of document.querySelectorAll('[data-modifier-key]')) {
			key.textContent = '⌘'
		}
	}
}

setUpPage()
document.addEventListener('astro:after-swap', setUpPage)
