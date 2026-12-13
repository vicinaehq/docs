// `curl -fsSL https://docs.vicinae.com/install.sh | bash` has to keep
// working, so the install script is copied from the main repository when the
// site is built. A build fails rather than publish the site without it.

import type { APIRoute } from 'astro'

import { VICINAE_INSTALL_SCRIPT_URL } from '../lib/constants'

export const GET: APIRoute = async () => {
	const response = await fetch(VICINAE_INSTALL_SCRIPT_URL)
	if (!response.ok) {
		throw new Error(`Could not fetch the install script: ${response.status} ${response.statusText}`)
	}

	return new Response(await response.text(), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	})
}
