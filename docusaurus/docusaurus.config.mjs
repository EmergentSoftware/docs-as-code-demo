// Docusaurus site settings. The content is the shared ../docs folder, in Azure DevOps wiki layout.
import path from 'node:path';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

const repo = 'https://github.com/EmergentSoftware/emergent-wiki-docs-demo';
// The wiki's root Home.md: docs/Home.md, or versioned_docs/version-<name>/Home.md for a frozen version.
// Matched by its last two path parts so it doesn't depend on the working directory.
// (Docusaurus loads this file in a way that doesn't allow import.meta.)
const isHomePage = (filePath) => {
  const folder = path.dirname(path.resolve(filePath));
  const name = path.basename(folder);
  const isVersionRoot = name.startsWith('version-') && path.basename(path.dirname(folder)) === 'versioned_docs';
  return path.basename(filePath) === 'Home.md' && (name === 'docs' || isVersionRoot);
};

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
          // Only the current docs are editable. Frozen versions are snapshots.
          editUrl: ({ version, docPath }) =>
            version === 'current' ? `${repo}/edit/main/docs/${docPath}` : undefined,
          // "Last updated on ... by ..." from git history (CI checks out full history for this).
          showLastUpdateTime: true,
          showLastUpdateAuthor: true,
          // Versioned docs demo: version 1.0 is a frozen copy in versioned_docs/, made with
          // `npx docusaurus docs:version 1.0`. The current docs/ folder stays the default.
          lastVersion: 'current',
          versions: {
            current: { label: 'Current' },
            '1.0': { label: '1.0', path: '1.0', banner: 'unmaintained' },
          },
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
        { type: 'docsVersionDropdown', position: 'right' },
        { href: 'https://emergentsoftware.github.io/emergent-wiki-docs-demo/', label: 'Compare tools', position: 'right' },
        { href: repo, label: 'GitHub', position: 'right' },
      ],
    },
    footer: { style: 'dark', copyright: 'Sample content for a docs-as-code demo. Built with Docusaurus.' },
  },
};
