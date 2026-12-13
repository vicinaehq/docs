// Available in every MDX page without an import. <CodeGroup> is not here:
// src/mdx/plugins.mjs expands it at build time.

import Note from './Note.astro'
import Video from './Video.astro'
import Warning from './Warning.astro'

export const components = {
	Note,
	Video,
	Warning,
}
