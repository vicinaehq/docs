// What MDX pages can use without importing it: these components, plus
// <CodeGroup>, which is expanded at build time by src/mdx/plugins.mjs.

import Note from './Note.astro'
import Video from './Video.astro'
import Warning from './Warning.astro'

export const components = {
	Note,
	Video,
	Warning,
}
