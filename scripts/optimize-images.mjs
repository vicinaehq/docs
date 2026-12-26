#!/usr/bin/env node
// Converts the PNG and JPEG images of public/ to WebP with cwebp, deletes the
// originals and points the pages at the new files. GIFs go through gif2webp
// when it is installed. Run it by hand from time to time; the build does not.
//
//   npm run optimize-images                    convert
//   npm run optimize-images -- --dry-run       report only, change nothing
//   npm run optimize-images -- --quality 90    default is 85
//
// Left alone: images no page refers to (they may be linked from outside the
// site), existing WebP files, and images that would not get smaller.

import { spawnSync } from 'node:child_process'
import {
	copyFileSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join, relative, sep } from 'node:path'
import { parseArgs } from 'node:util'

const root = join(import.meta.dirname, '..')
const publicDir = join(root, 'public')
// Where references to the images are looked for, and rewritten.
const sourceDirs = ['src', 'worker']
const sourceFile = /\.(mdx?|astro|svelte|[cm]?[jt]s|css|json|html)$/

const { values: options } = parseArgs({
	options: {
		'dry-run': { type: 'boolean', default: false },
		quality: { type: 'string', default: '85' },
	},
})
const dryRun = options['dry-run']
const quality = options.quality
if (!/^\d+$/.test(quality) || Number(quality) > 100) {
	console.error(`--quality takes a number from 0 to 100, got "${quality}"`)
	process.exit(1)
}

// -sharp_yuv keeps the edges of coloured text crisp, which screenshots need.
const cwebp = {
	command: 'cwebp',
	args: (input, output) => [
		'-quiet',
		'-mt',
		'-m',
		'6',
		'-sharp_yuv',
		'-q',
		quality,
		input,
		'-o',
		output,
	],
}
// -mixed picks lossy or lossless for each frame, whichever is smaller.
const gif2webp = {
	command: 'gif2webp',
	args: (input, output) => [
		'-quiet',
		'-mt',
		'-m',
		'6',
		'-mixed',
		'-q',
		quality,
		input,
		'-o',
		output,
	],
}
const encoders = { '.png': cwebp, '.jpg': cwebp, '.jpeg': cwebp, '.gif': gif2webp }

function installed(encoder) {
	return spawnSync(encoder.command, ['-version']).error === undefined
}

function listFiles(dir) {
	return readdirSync(dir, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile())
		.map((entry) => join(entry.parentPath, entry.name))
		.sort()
}

function size(path) {
	return statSync(path, { throwIfNoEntry: false })?.size ?? 0
}

function formatSize(bytes) {
	return bytes < 1e6 ? `${Math.round(bytes / 1e3)} kB` : `${(bytes / 1e6).toFixed(1)} MB`
}

if (!installed(cwebp)) {
	console.error('cwebp was not found; install libwebp (the package may be named "webp").')
	process.exit(1)
}
const hasGif2webp = installed(gif2webp)

const sources = new Map()
for (const dir of sourceDirs) {
	for (const path of listFiles(join(root, dir))) {
		if (sourceFile.test(path)) sources.set(path, readFileSync(path, 'utf8'))
	}
}
const changedSources = new Set()

const tmp = mkdtempSync(join(tmpdir(), 'optimize-images-'))
const skipped = []
let converted = 0
let before = 0
let after = 0

try {
	for (const image of listFiles(publicDir)) {
		const encoder = encoders[extname(image).toLowerCase()]
		if (!encoder) continue

		const name = relative(publicDir, image).split(sep).join('/')
		const skip = (reason) => skipped.push(`${name}: ${reason}`)
		if (encoder === gif2webp && !hasGif2webp) {
			skip('gif2webp is not installed')
			continue
		}

		// The image's URL, where it is not the tail of a longer path.
		const url = `/${name}`
		const reference = new RegExp(`(?<![\\w.-])${RegExp.escape(url)}(?!\\w)`, 'g')
		const referrers = [...sources].filter(([, text]) => text.search(reference) !== -1)
		if (referrers.length === 0) {
			skip('no page refers to it')
			continue
		}

		// An empty file is a failed conversion, not an image to preserve.
		const target = image.replace(/\.\w+$/, '.webp')
		if (size(target) > 0) {
			skip(`${name.replace(/\.\w+$/, '.webp')} already exists`)
			continue
		}

		const output = join(tmp, 'output.webp')
		rmSync(output, { force: true })
		const run = spawnSync(encoder.command, encoder.args(image, output), { encoding: 'utf8' })
		if (run.status !== 0 || size(output) === 0) {
			skip(`${encoder.command} failed${run.stderr ? `: ${run.stderr.trim()}` : ''}`)
			continue
		}
		if (size(output) >= size(image)) {
			skip('WebP would not be smaller')
			continue
		}

		before += size(image)
		after += size(output)
		converted++
		const saved = Math.round((1 - size(output) / size(image)) * 100)
		console.log(`${name}  ${formatSize(size(image))} -> ${formatSize(size(output))}  (-${saved}%)`)
		if (dryRun) continue

		copyFileSync(output, target)
		rmSync(image)
		const newUrl = url.replace(/\.\w+$/, '.webp')
		for (const [path, text] of referrers) {
			sources.set(path, text.replace(reference, newUrl))
			changedSources.add(path)
		}
	}

	for (const path of changedSources) writeFileSync(path, sources.get(path))
} finally {
	rmSync(tmp, { recursive: true, force: true })
}

if (skipped.length > 0) {
	console.log(`\nLeft alone:\n${skipped.map((line) => `  ${line}`).join('\n')}`)
}
if (converted === 0) {
	console.log('\nNothing to convert.')
} else {
	const verb = dryRun ? 'Would convert' : 'Converted'
	const files = dryRun ? '' : `, updated ${changedSources.size} source file(s)`
	console.log(
		`\n${verb} ${converted} image(s): ${formatSize(before)} -> ${formatSize(after)}${files}.`,
	)
}
