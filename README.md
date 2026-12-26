# Vicinae documentation

The official Vicinae documentation, built with [Astro](https://astro.build).

## Running

```
npm install
npm run dev
```

Then open `http://localhost:4321`.

`npm run build` writes the finished site to `dist/`; see [Hosting](#hosting)
for how to serve it.

## Contributing

Pages are MDX files under `src/content/docs`; the path of a file is the URL of
its page (`install/linux.mdx` is served at `/install/linux`). Edit one and
submit a pull request.

A new page also needs an entry in `src/lib/navigation.ts` to appear in the
sidebar.

Images go in `public/`. Add them as PNG, JPEG or GIF and run
`npm run optimize-images` now and then: it converts them to WebP and updates
the pages that use them (`-- --dry-run` shows what it would do). It needs
`cwebp`, and `gif2webp` for GIFs, both from libwebp. The build does not run it.

## Hosting

The site is hosted on Cloudflare as a Worker with static assets; the setup is
in `wrangler.jsonc`.

- The build is a folder of static files, `dist/`. Pages are written as
  `install/linux.html` and served at `/install/linux`.
- `public/_redirects` holds the redirects (`/discord`, `/docs`) and
  `public/_headers` the cache rules.
- `/install.sh` is the one path that runs code: `worker/index.ts` passes on
  the install script from the main repository, so it is always current.

To try the built site exactly as Cloudflare serves it:

```bash
npm run build
npm run preview
```

Then open `http://localhost:8787`. `npm run deploy` publishes `dist/`; a push
to `main` does the same through Cloudflare's build.
