# Wiki docs demo: one Azure DevOps-style wiki, two site generators

A working example of moving an Azure DevOps code wiki to GitHub without rewriting it, built two ways so the tools can be compared side by side:

- **Zensical**, the successor to Material for MkDocs, from the same team (Python)
- **Docusaurus**, Meta's React-based docs framework (Node)

Live site: https://emergentsoftware.github.io/emergent-wiki-docs-demo/ (a landing page that links to both builds)

The sample wiki in `docs/` is fictional (Contoso Data Platform) and keeps the Azure DevOps code wiki layout: `.order` files, child pages in a folder named after their parent, and images in `.assets/`.

## What it shows

- **No conversion.** Both builds read the wiki as Azure DevOps lays it out. Authors keep maintaining `.order` files.
- **Deep hierarchy.** Pages nest five levels down, and the URLs follow the folders.
- **Duplicate file names.** Several folders have an `Overview.md`. That's fine, because the folder is part of the path.
- **Mermaid, LaTeX, SVG and tables** render on both sites and in GitHub's own Markdown view.
- **Docs in the same PR as code.** `docs/` would live in the code repo, so one review covers both.

## How each tool handles the Azure DevOps layout

| | Zensical | Docusaurus |
|---|---|---|
| `.order` files | Not read natively. `scripts/zensical_nav.py` writes the nav into `zensical.toml` before each build | Read at build time by `docusaurus/sidebars.js`. Nothing generated |
| Home page | The script adds a root page that redirects to `Home/` after the build | `Home.md` gets the `/` slug in `docusaurus.config.mjs` |
| Titles from file names | Built in | Set in `docusaurus.config.mjs` (`parseFrontMatter`) |
| Plain Markdown, not MDX | Built in | `markdown.format: 'detect'` |
| Mermaid and math | Built in (math through MathJax) | `@docusaurus/theme-mermaid`, `remark-math` and `rehype-katex` |
| Broken links | `zensical build --strict` | The build fails on broken links |
| Build | About a second, one pip package | About a minute, a Node project |
| Maturity | Pre-1.0 (0.1.x) | Version 3 |

Material for MkDocs reaches end of life on May 5, 2027, so this demo doesn't use MkDocs itself.

## Repo layout

```
docs/                       the wiki, in Azure DevOps code wiki layout (shared by both builds)
zensical.toml               Zensical settings
scripts/zensical_nav.py     builds Zensical's nav from .order files
requirements.txt            pinned Zensical version
docusaurus/                 Docusaurus project (config, sidebar, styles, package-lock)
landing/index.html          landing page at the site root
.github/workflows/docs.yml  builds both on every PR; deploys to GitHub Pages on merge to main
```

## Publishing

GitHub Pages is set to build from GitHub Actions. On every merge to `main`, `.github/workflows/docs.yml` builds both sites, puts the landing page at the root, and deploys to Pages. Pull requests run the same builds as a check, without deploying.

- **Public Pages** (this demo) works on every GitHub plan, including Free, for public repos.
- **Private Pages** needs GitHub Enterprise Cloud. Only people with read access to the repo can open the site. With Enterprise Managed Users, Pages sites can only be private. A custom domain works for private sites too.

## Run it locally

Zensical:

```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python scripts\zensical_nav.py
.venv\Scripts\zensical serve   # open /Home/; the root redirect is added only in CI
```

Docusaurus:

```powershell
cd docusaurus
npm ci
npm start
```
