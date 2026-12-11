# Wiki docs demo: one Azure DevOps-style wiki, four ways to read it

A working example of moving an Azure DevOps code wiki to GitHub without rewriting it. The same `docs/` folder is published four ways, so the options can be compared side by side:

- **Zensical**, the successor to Material for MkDocs, from the same team (Python)
- **Docusaurus**, Meta's React-based docs framework (Node), with a frozen version 1.0 to show versioning
- **GitHub Wiki**, generated from `docs/` on every merge
- **The repo itself**, where GitHub renders the Markdown with no tool at all

Live site: https://emergentsoftware.github.io/emergent-wiki-docs-demo/ (a landing page that links to all four, plus a comparison table)

Start with the **feature tour** page (`docs/Feature-Tour.md`): callouts, collapsible sections, diagrams, math, task lists, footnotes, tabs and work item links, so each view shows what it renders and what it leaves as plain text.

The sample wiki is fictional (Contoso Data Platform) and keeps the Azure DevOps code wiki layout: `.order` files, child pages in a folder named after their parent, and images in `.assets/`.

## What it shows

- **No conversion.** Every view reads the wiki as Azure DevOps lays it out. Authors keep maintaining `.order` files.
- **Deep hierarchy.** Pages nest five levels down. Both sites keep that in the nav and the URLs; the GitHub Wiki can't.
- **Duplicate file names.** Several folders have an `Overview.md`. Fine on both sites; the wiki needs them renamed.
- **Docs in the same PR as code.** `docs/` would live in the code repo, so one review covers both.
- **Broken links fail the PR,** for both sites and the wiki conversion.

## How each view handles the Azure DevOps layout

| | Zensical | Docusaurus | GitHub Wiki |
|---|---|---|---|
| `.order` files | `scripts/zensical_nav.py` writes the nav into `zensical.toml` before each build | Read at build time by `docusaurus/sidebars.js` | `scripts/github_wiki.py` builds `_Sidebar.md` |
| Folders | Kept | Kept | Flattened; each page gets a breadcrumb line |
| Duplicate names | Fine | Fine | Prefixed with their folders (`Architecture-Overview`) |
| Home page | A root page redirects to `Home/` after the build | `Home.md` gets the `/` slug | `Home.md` is the wiki home |
| Titles from file names | Built in | `parseFrontMatter` in the config | Built in |
| Callouts | Own syntax and GitHub's `> [!NOTE]` | Own syntax only | GitHub's `> [!NOTE]` |
| Last updated | From git | From git, with the author | Wiki page history |
| Versioned docs | Not built in | Built in | No |
| Build | About a second | About a minute | Seconds |
| Maturity | Pre-1.0 (0.1.x) | Version 3 | Built into GitHub |

Material for MkDocs reaches end of life on May 5, 2027, so this demo doesn't use MkDocs itself.

## Gotchas found while building it

- **Zensical doesn't read `.order` files**, and doesn't run MkDocs hooks. Hence the nav script.
- **Zensical doesn't publish folders that start with a dot, and GitHub Pages won't serve them.** `.assets/` would 404 on the live site, so the post-build step publishes it as `wiki-assets/` and updates the links. Docusaurus bundles images itself, so it isn't affected.
- **Docusaurus strips number prefixes from page IDs by default** (`2024-Roadmap` becomes `Roadmap`). `numberPrefixParser: false` keeps wiki file names intact.
- **Docusaurus can't build a page whose file name has a raw `%`.** Azure DevOps saves `%` as `%25`, so a real wiki won't hit this.
- **The GitHub Wiki only exists after someone saves a first page in the UI.** Until then the sync workflow can't push to it.

## Repo layout

```
docs/                       the wiki, in Azure DevOps code wiki layout (shared by every view)
scripts/ado_wiki.py         shared rules for .order files, child folders and titles
scripts/zensical_nav.py     Zensical nav before the build; root redirect and wiki-assets after it
scripts/github_wiki.py      flattens docs/ into GitHub Wiki pages with a sidebar
zensical.toml               Zensical settings
requirements.txt            pinned Zensical version
docusaurus/                 Docusaurus project; versioned_docs/ holds the frozen 1.0 copy
landing/index.html          landing page at the site root
.github/workflows/docs.yml  builds both sites and checks the wiki conversion on every PR; deploys to Pages on merge
.github/workflows/wiki.yml  syncs the GitHub Wiki on merge
```

## Publishing and visibility

GitHub Pages is set to build from GitHub Actions. On every merge to `main`, `docs.yml` builds both sites, puts the landing page at the root, and deploys to Pages, and `wiki.yml` syncs the wiki. Pull requests run the builds and the wiki check without publishing.

- **This demo is a public repo**, because on GitHub's Free plan Pages and wikis only work for public repos. All content is fictional.
- **On GitHub Enterprise Cloud** the repo, the wiki and the Pages site can all be private: only people with read access to the repo can open them. With Enterprise Managed Users, Pages sites can only be private. A custom domain works for private sites too.

## Run it locally

Zensical:

```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python scripts\zensical_nav.py
.venv\Scripts\zensical serve   # open /Home/; the root redirect and wiki-assets are added only by --postbuild
```

Docusaurus:

```powershell
cd docusaurus
npm ci
npm start
```

GitHub Wiki preview (writes the generated pages to a folder):

```powershell
python scripts\github_wiki.py --out ..\wiki-preview --repo EmergentSoftware/emergent-wiki-docs-demo
```

Freeze a new Docusaurus version (copies `docs/` into `docusaurus/versioned_docs/`):

```powershell
cd docusaurus
npx docusaurus docs:version 1.1
```
