import nextMDX from '@next/mdx'

import { recmaPlugins } from './src/mdx/recma.mjs'
import { rehypePlugins } from './src/mdx/rehype.mjs'
import { remarkPlugins } from './src/mdx/remark.mjs'
import withSearch from './src/mdx/search.mjs'

const withMDX = nextMDX({
  options: {
    remarkPlugins,
    rehypePlugins,
    recmaPlugins,
  },
})

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'mdx'],
  async redirects() {
    return [
      // Section roots that have no index page
      { source: '/extensions', destination: '/extensions/introduction', permanent: false },
      { source: '/install', destination: '/install/linux', permanent: false },
      { source: '/quickstart', destination: '/quickstart/generic', permanent: false },
      { source: '/scripts', destination: '/scripts/getting-started', permanent: false },
      { source: '/theming', destination: '/theming/getting-started', permanent: false },
      // Pages that were moved or merged into another page
      { source: '/getting-started', destination: '/quickstart/generic', permanent: true },
      { source: '/install/script', destination: '/install/linux', permanent: true },
      { source: '/install/repo', destination: '/install/linux', permanent: true },
      { source: '/repo-install', destination: '/install/linux', permanent: true },
      { source: '/release-install', destination: '/install/linux', permanent: true },
      { source: '/appimage-install', destination: '/install/linux', permanent: true },
      { source: '/manual-install', destination: '/build', permanent: true },
      { source: '/gnome-support', destination: '/quickstart/gnome', permanent: true },
      { source: '/raycast-extension', destination: '/install-extensions', permanent: true },
      { source: '/privacy', destination: '/telemetry', permanent: true },
      { source: '/launcher-window', destination: '/faq', permanent: true },
      {
        source: '/default-terminal',
        destination: '/faq#how-to-set-which-terminal-to-use-to-launch-terminal-apps',
        permanent: true,
      },
    ]
  },
}

export default withSearch(withMDX(nextConfig))
