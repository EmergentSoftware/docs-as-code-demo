// Docusaurus site settings. The content is the shared ../docs folder, in Azure DevOps wiki layout.
import path from 'node:path';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

const repo = 'https://github.com/EmergentSoftware/emergent-wiki-docs-demo';

/** @type {import('@docusaurus/types').Config} */
export default {
  title: 'Contoso Data Platform (Docusaurus)',
  tagline: 'Sample Azure DevOps-style wiki published with Docusaurus.',
  url: 'https://emergentsoftware.github.io',
  baseUrl: '/emergent-wiki-docs-demo/docusaurus/',
  trailingSlash: true,
  onBrokenLinks: 'throw',

  markdown: {
    // Treat .md files as plain Markdown (CommonMark), not MDX, so wiki pages need no changes.
    format: 'detect',
    mermaid: true,
    hooks: { onBrokenMarkdownLinks: 'throw' },
    // Azure DevOps wikis take the title from the file name and have no front matter.
    // Do the same here, and serve Home.md as the site root.
    parseFrontMatter: async (params) => {
      const result = await params.defaultParseFrontMatter(params);
      const name = path.basename(params.filePath, path.extname(params.filePath));
      result.frontMatter.title ??= decodeURIComponent(name.replace(/-/g, ' '));
      if (path.resolve(params.filePath) === path.resolve('../docs/Home.md')) result.frontMatter.slug ??= '/';
      return result;
    },
  },

  themes: ['@docusaurus/theme-mermaid'],

  presets: [
    [
      'classic',
      {
        docs: {
          path: '../docs',
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          // index.md is a copy of Home.md that the Zensical build creates; skip it here.
          exclude: ['index.md', '**/_*.{js,jsx,ts,tsx,md,mdx}', '**/_*/**'],
          editUrl: ({ docPath }) => `${repo}/edit/main/docs/${docPath}`,
          remarkPlugins: [remarkMath],
          rehypePlugins: [rehypeKatex],
        },
        blog: false,
        pages: false,
        theme: { customCss: './src/css/custom.css' },
      },
    ],
  ],

  stylesheets: [
    {
      href: 'https://cdn.jsdelivr.net/npm/katex@0.18.10/dist/katex.min.css',
      type: 'text/css',
      crossorigin: 'anonymous',
    },
  ],

  themeConfig: {
    colorMode: { respectPrefersColorScheme: true },
    navbar: {
      title: 'Contoso Data Platform',
      items: [
        { href: 'https://emergentsoftware.github.io/emergent-wiki-docs-demo/', label: 'Compare tools', position: 'right' },
        { href: repo, label: 'GitHub', position: 'right' },
      ],
    },
    footer: { style: 'dark', copyright: 'Sample content for a docs-as-code demo. Built with Docusaurus.' },
  },
};
