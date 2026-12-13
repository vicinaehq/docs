// Path data for the few icons the site uses, drawn on a 24×24 grid with a
// 2px round stroke. Kept as plain data so Astro components, the Svelte search
// dialog and the markdown plugins can all render the same icons.

/** @type {Record<'search' | 'clipboard' | 'check' | 'link' | 'menu' | 'close' | 'arrowRight', Array<string>>} */
export const icons = {
	search: ['M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z', 'm21 21-4.3-4.3'],
	clipboard: [
		'M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z',
		'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2',
	],
	check: ['M20 6 9 17l-5-5'],
	link: [
		'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71',
		'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
	],
	menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
	close: ['M18 6 6 18', 'm6 6 12 12'],
	arrowRight: ['M5 12h14', 'm12 5 7 7-7 7'],
}
