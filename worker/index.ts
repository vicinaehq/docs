// `curl -fsSL https://docs.vicinae.com/install.sh | bash` has to keep
// working, and has to hand out the current script. This is the only request
// that runs code (see `run_worker_first` in wrangler.jsonc): it passes on the
// install script from the main repository, so a change there is live within
// minutes, without rebuilding the docs.

import { VICINAE_INSTALL_SCRIPT_URL } from '../src/lib/constants'

const text = { 'Content-Type': 'text/plain; charset=utf-8' }

export default {
	async fetch(): Promise<Response> {
		const upstream = await fetch(VICINAE_INSTALL_SCRIPT_URL)
		if (!upstream.ok) {
			// An error status makes `curl -f` stop instead of piping this to bash.
			return new Response('Could not fetch the install script.\n', { status: 502, headers: text })
		}

		return new Response(upstream.body, {
			headers: {
				...text,
				'Cache-Control': 'public, max-age=120',
				'X-Content-Type-Options': 'nosniff',
			},
		})
	},
}
