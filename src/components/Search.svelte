<script lang="ts">
	// The search dialog. It is not part of the page: src/scripts/docs.ts loads
	// and mounts it the first time the reader asks for search, then calls
	// `open()`.

	import { navigate } from 'astro:transitions/client'
	import { tick } from 'svelte'

	import { icons } from '../lib/icons.js'
	import { loadSearch, type SearchResult } from '../lib/search-client'

	// Which half of the docs the reader is in; read each time the dialog opens,
	// since the dialog outlives the page it was opened on.
	let developer = false

	let dialog: HTMLDialogElement
	let input: HTMLInputElement

	let query = $state('')
	let results = $state<Array<SearchResult>>([])
	let active = $state(0)
	let failed = $state(false)
	// The query the current results answer. While it differs from what is typed
	// (the index is still loading), nothing is shown rather than "no results".
	let answered = $state('')

	export async function open() {
		if (dialog.open) return
		developer = document.documentElement.dataset.docsMode === 'developer'
		dialog.showModal()
		await tick()
		input.focus()
		// Start fetching the index now so it is ready by the first keystroke.
		loadSearch().catch(() => {
			failed = true
		})
	}

	function reset() {
		query = ''
		results = []
		answered = ''
		active = 0
	}

	async function update() {
		let current = query
		active = 0
		if (current.trim() === '') {
			results = []
			answered = ''
			return
		}
		try {
			let search = await loadSearch()
			// Ignore the answer if the reader has typed more in the meantime.
			if (current === query) {
				results = search(current, developer)
				answered = current
			}
			failed = false
		} catch {
			failed = true
		}
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault()
			if (results.length === 0) return
			let step = event.key === 'ArrowDown' ? 1 : -1
			active = (active + step + results.length) % results.length
		} else if (event.key === 'Enter') {
			event.preventDefault()
			let result = results[active]
			if (result) {
				dialog.close()
				navigate(result.url)
			}
		} else if (event.key === 'Escape') {
			// Left to itself, a search field uses the first Escape to clear its
			// text, and the dialog only closes on the second.
			event.preventDefault()
			dialog.close()
		}
	}

	// The dialog outlives the page it was opened on. If the page changes while
	// it is open (the back button, say), close it rather than leave it over the
	// next page.
	$effect(() => {
		const close = () => dialog.close()
		document.addEventListener('astro:before-swap', close)
		return () => document.removeEventListener('astro:before-swap', close)
	})

	// Split text around case-insensitive matches of the query, for underlining.
	function highlight(text: string): Array<{ text: string; match: boolean }> {
		let needle = query.trim().toLowerCase()
		if (needle === '') return [{ text, match: false }]

		let parts: Array<{ text: string; match: boolean }> = []
		let haystack = text.toLowerCase()
		let from = 0
		while (from < text.length) {
			let at = haystack.indexOf(needle, from)
			if (at === -1) break
			if (at > from) parts.push({ text: text.slice(from, at), match: false })
			parts.push({ text: text.slice(at, at + needle.length), match: true })
			from = at + needle.length
		}
		if (from < text.length) parts.push({ text: text.slice(from), match: false })
		return parts
	}

	function hierarchy(result: SearchResult): Array<string> {
		return [result.group, result.pageTitle].filter((item) => item !== undefined)
	}
</script>

{#snippet marked(text: string)}
	{#each highlight(text) as part}
		{#if part.match}
			<span class="underline decoration-accent decoration-[1.5px] underline-offset-2"
				>{part.text}</span
			>
		{:else}{part.text}{/if}
	{/each}
{/snippet}

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
	bind:this={dialog}
	aria-label="Search the docs"
	onclose={reset}
	onclick={(event) => {
		// A click outside the panel lands on the dialog or its padding.
		if (event.target instanceof Element && !event.target.closest('[data-search-panel]')) {
			dialog.close()
		}
	}}
	class="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-y-auto border-0 bg-transparent p-0 text-body backdrop:bg-black/30 backdrop:backdrop-blur-sm"
>
	<div class="px-4 py-4 sm:px-6 sm:py-20 md:py-32 lg:px-8 lg:py-[15vh]">
		<div
			data-search-panel
			class="mx-auto overflow-hidden rounded-xl bg-surface shadow-xl ring-1 ring-line sm:max-w-xl"
		>
			<div class="relative flex h-12">
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
					class="pointer-events-none absolute top-0 left-3 h-full w-5 text-muted"
				>
					{#each icons.search as d}<path {d} />{/each}
				</svg>
				<input
					bind:this={input}
					bind:value={query}
					oninput={update}
					onkeydown={onKeydown}
					type="search"
					role="combobox"
					aria-expanded={results.length > 0}
					aria-controls="search-results"
					aria-activedescendant={results.length > 0 ? `search-result-${active}` : undefined}
					aria-label="Search the docs"
					placeholder="Find something..."
					autocomplete="off"
					spellcheck="false"
					class="w-full appearance-none bg-transparent pr-4 pl-10 text-ink outline-hidden placeholder:text-muted sm:text-sm [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
				/>
			</div>

			{#if failed}
				<p class="border-t border-line p-6 text-center text-sm text-muted">
					Search could not be loaded. Check your connection and try again.
				</p>
			{:else if results.length > 0}
				<ul id="search-results" role="listbox" class="border-t border-line">
					{#each results as result, index (result.url)}
						<li
							id="search-result-{index}"
							role="option"
							aria-selected={index === active}
							class={['aria-selected:bg-hover', index > 0 && 'border-t border-line']}
							onpointermove={() => (active = index)}
						>
							<a href={result.url} tabindex="-1" class="block px-4 py-3" onclick={() => dialog.close()}>
								<div class="text-sm font-medium text-ink">
									{@render marked(result.title)}
								</div>
								{#if hierarchy(result).length > 0}
									<div class="mt-1 truncate text-2xs whitespace-nowrap text-muted">
										{#each hierarchy(result) as item, itemIndex}
											{#if itemIndex > 0}<span class="mx-2">/</span>{/if}
											{@render marked(item)}
										{/each}
									</div>
								{/if}
							</a>
						</li>
					{/each}
				</ul>
			{:else if query.trim() !== '' && answered === query}
				<p class="border-t border-line p-6 text-center text-sm text-muted">
					No results for <strong class="font-medium break-words text-ink">{query}</strong>.
				</p>
			{/if}
		</div>
	</div>
</dialog>
