# Vicinae documentation

The official Vicinae documentation, built with [Astro](https://astro.build).

## Running

```
npm install
npm run dev
```

Then open `http://localhost:4321`.

`npm run build` writes the finished site to `dist/`, and `npm run preview`
serves that folder locally.

## Contributing

Pages are MDX files under `src/content/docs`; the path of a file is the URL of
its page (`install/linux.mdx` is served at `/install/linux`). Edit one and
submit a pull request.

A new page also needs an entry in `src/lib/navigation.ts` to appear in the
sidebar.

## Hosting

The build is a folder of static files. Pages are written as
`install/linux.html` and linked as `/install/linux`, so the web server has to
try `<path>.html` for a request without an extension.

`install.sh` is copied from the main repository at build time; it is refreshed
whenever the site is rebuilt.
