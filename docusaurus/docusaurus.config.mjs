// Docusaurus site settings. The content is the shared ../docs folder, in Azure DevOps wiki layout.
import path from 'node:path';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

const repo = 'https://github.com/EmergentSoftware/emergent-wiki-docs-demo';
// docs/Home.md, matched by its last two path parts so it doesn't depend on the working directory.
// (Docusaurus loads this file in a way that doesn't allow import.meta.)
const isHomePage = (filePath) =>
  path.basename(filePath) === 'Home.md' && path.basename(path.dirname(path.resolve(filePath))) === 'docs';

// Same rule as sidebars.js: dashes become spaces, %2D is a literal dash; a stray % stays as-is.
function wikiTitle(name) {
  const spaced = name.replace(/-/g, ' ');
  try {
    return decodeURIComponent(spaced);
  } catch {
    return spaced;
  }
}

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
      result.frontMatter.title ??= wikiTitle(name);
      if (isHomePage(params.filePath)) result.frontMatter.slug ??= '/';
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
          // Keep wiki file names as doc IDs. By default Docusaurus strips number prefixes
          // ("2024-Roadmap" becomes "Roadmap"), which wouldn't match the sidebar built from .order.
          numberPrefixParser: false,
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
