export interface NavLink {
	title: string
	href: string
}

export interface NavGroup {
	title: string
	links: Array<NavLink>
}

export type DocsMode = 'user' | 'developer'

// Pages under this prefix belong to the extension developer docs; everything
// else is the user manual. The sidebar shows one or the other.
const DEVELOPER_PREFIX = '/extensions'

const userNavigation: Array<NavGroup> = [
	{
		title: 'Installation',
		links: [
			{ title: 'Introduction', href: '/' },
			{ title: 'Linux', href: '/install/linux' },
			{ title: 'macOS', href: '/install/macos' },
			{ title: 'Windows', href: '/install/windows' },
			{ title: 'Build from source (Linux)', href: '/build' },
			{ title: 'Build from source (macOS)', href: '/build-macos' },
			{ title: 'Build from source (Windows)', href: '/build-windows' },
			{ title: 'Build AppImage from source', href: '/build-appimage' },
		],
	},
	{
		title: 'Quickstart',
		links: [
			{ title: 'macOS Quickstart', href: '/quickstart/macos' },
			{ title: 'Hyprland Quickstart', href: '/quickstart/hyprland-lua' },
			{ title: 'Gnome Quickstart', href: '/quickstart/gnome' },
			{ title: 'KDE Quickstart', href: '/quickstart/kde' },
			{ title: 'Cosmic Desktop Quickstart', href: '/quickstart/cosmic' },
			{ title: 'Niri Quickstart', href: '/quickstart/niri' },
			{ title: 'Mango Quickstart', href: '/quickstart/mango' },
			{ title: 'General Quickstart', href: '/quickstart/generic' },
		],
	},
	{
		title: 'Manual',
		links: [
			{ title: 'Configuration', href: '/config' },
			{ title: 'Input Methods (IME)', href: '/input-methods' },
			{ title: 'Global Shortcuts', href: '/global-shortcuts' },
			{ title: 'Telemetry', href: '/telemetry' },
			{ title: 'dmenu Mode', href: '/dmenu' },
			{ title: 'Snippets', href: '/snippets' },
			{ title: 'Clipboard Management', href: '/clipboard' },
			{ title: 'Window Management', href: '/window' },
			{ title: 'Calculator', href: '/calculator' },
			{ title: 'Application Shortcuts', href: '/shortcuts' },
			{ title: 'File Search', href: '/file-search' },
			{ title: 'AI', href: '/ai' },
			{ title: 'Dictation', href: '/dictation' },
			{ title: 'Browser Extension', href: '/browser-extension' },
			{ title: 'Fallback Commands', href: '/fallback-commands' },
			{ title: 'Extensions', href: '/install-extensions' },
			{ title: 'Emoji Picker', href: '/emoji' },
			{ title: 'Deeplinks', href: '/deeplinks' },
			{ title: 'Favicon Loading', href: '/favicon' },
		],
	},
	{
		title: 'Theming',
		links: [
			{ title: 'Getting Started', href: '/theming/getting-started' },
			{ title: 'Theme Structure', href: '/theming/theme-structure' },
			{ title: 'Advanced Features', href: '/theming/advanced-features' },
			{ title: 'CLI Tools', href: '/theming/cli-tools' },
			{ title: 'Matugen integration', href: '/theming/matugen' },
		],
	},
	{
		title: 'Script Commands',
		links: [
			{ title: 'Getting Started', href: '/scripts/getting-started' },
			{ title: 'Directives', href: '/scripts/directives' },
			{ title: 'Arguments', href: '/scripts/arguments' },
			{ title: 'Output Modes', href: '/scripts/modes' },
			{
				title: 'Raycast Compatibility',
				href: '/scripts/raycast-compatibility',
			},
		],
	},
	{
		title: 'More',
		links: [
			{ title: 'FAQ', href: '/faq' },
			{ title: 'NixOS', href: '/nixos' },
		],
	},
]

const devNavigation: Array<NavGroup> = [
	{
		title: 'Getting Started',
		links: [
			{ title: 'Introduction', href: '/extensions/introduction' },
			{ title: 'Create Your First Extension', href: '/extensions/create' },
			{ title: 'View Commands', href: '/extensions/view-command' },
			{ title: 'No-View Commands', href: '/extensions/no-view-command' },
			{ title: 'File Structure', href: '/extensions/file-structure' },
			{ title: 'Manifest', href: '/extensions/manifest' },
			{ title: 'Arguments', href: '/extensions/arguments' },
			{ title: 'Preferences', href: '/extensions/preferences' },
			{ title: 'Raycast Compatibility', href: '/extensions/raycast' },
		],
	},
	{
		title: 'User Interface',
		links: [
			{ title: 'List', href: '/extensions/api/list' },
			{ title: 'Grid', href: '/extensions/api/grid' },
			{ title: 'Detail', href: '/extensions/api/detail' },
			{ title: 'Form', href: '/extensions/api/form' },
			{ title: 'ActionPanel', href: '/extensions/api/action-panel' },
			{ title: 'Actions', href: '/extensions/api/actions' },
			{ title: 'Images', href: '/extensions/api/images' },
			{ title: 'Colors', href: '/extensions/api/colors' },
		],
	},
	{
		title: 'Navigation',
		links: [{ title: 'useNavigation', href: '/extensions/api/use-navigation' }],
	},
	{
		title: 'Feedback',
		links: [
			{ title: 'Toast', href: '/extensions/api/toast' },
			{ title: 'Alert', href: '/extensions/api/alert' },
		],
	},
	{
		title: 'System',
		links: [
			{ title: 'Clipboard', href: '/extensions/api/clipboard' },
			{ title: 'Cache', href: '/extensions/api/cache' },
			{ title: 'Local Storage', href: '/extensions/api/local-storage' },
			{ title: 'Preferences', href: '/extensions/api/preferences' },
			{ title: 'Environment', href: '/extensions/api/environment' },
			{ title: 'Keyboard', href: '/extensions/api/keyboard' },
			{ title: 'OAuth', href: '/extensions/api/oauth' },
			{ title: 'AI', href: '/extensions/api/ai' },
			{ title: 'Utilities', href: '/extensions/api/utilities' },
			{ title: 'Window Management', href: '/extensions/api/window-management' },
			{ title: 'File Search', href: '/extensions/api/file-search' },
			{ title: 'Commands', href: '/extensions/api/commands' },
		],
	},
]

export function modeFor(href: string): DocsMode {
	return href.startsWith(DEVELOPER_PREFIX) ? 'developer' : 'user'
}

export function navigationFor(mode: DocsMode): Array<NavGroup> {
	return mode === 'developer' ? devNavigation : userNavigation
}

/** The sidebar group a page is listed under, if it is listed at all. */
export function groupFor(href: string): NavGroup | undefined {
	return navigationFor(modeFor(href)).find((group) =>
		group.links.some((link) => link.href === href),
	)
}

/** Previous and next page in sidebar order, within the page's own mode. */
export function neighboursOf(href: string): {
	previous?: NavLink
	next?: NavLink
} {
	const pages = navigationFor(modeFor(href)).flatMap((group) => group.links)
	const index = pages.findIndex((page) => page.href === href)
	if (index === -1) return {}
	return { previous: pages[index - 1], next: pages[index + 1] }
}

export interface NavPage extends NavLink {
	section: string
}

/** Every page listed in either sidebar, manual first, each href once. */
export function allNavPages(): Array<NavPage> {
	const seen = new Set<string>()
	const pages: Array<NavPage> = []
	for (const group of [...userNavigation, ...devNavigation]) {
		for (const link of group.links) {
			if (seen.has(link.href) || link.href.startsWith('http')) continue
			seen.add(link.href)
			pages.push({ ...link, section: group.title })
		}
	}
	return pages
}
