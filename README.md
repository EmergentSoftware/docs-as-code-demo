# Docs-as-code demo: an Azure DevOps wiki on GitHub Pages

A working example of moving an Azure DevOps code wiki to GitHub without rewriting it. The sample wiki in `docs/` keeps the Azure DevOps layout (`.order` files, child folders, `.assets/`), and the same files publish three ways:

| Where | How |
|---|---|
| **GitHub Pages site** | MkDocs + Material builds on every merge to `main` |
| **The repo on GitHub** | GitHub renders the Markdown, mermaid and math natively |
| **Azure DevOps code wiki** (optional) | A mirror job pushes `docs/` to an Azure DevOps repo published as a wiki |

The content is fictional (Contoso Data Platform).

## What it shows

- **No conversion.** `hooks/ado_wiki.py` reads the Azure DevOps conventions at build time: `.order` for page order, a folder named after a page for its children, and file names as titles. Authors keep maintaining `.order` files, and `mkdocs.yml` never lists pages.
- **Deep hierarchy.** Pages nest five levels down, and the URL follows the folders.
- **Duplicate file names.** Several folders have an `Overview.md`. That's fine, because the folder is part of the path.
- **Mermaid, LaTeX, SVG and tables** render on the site and in GitHub's Markdown view.
- **Broken links fail the PR.** `mkdocs build --strict` runs on every pull request.
- **Docs in the same PR as code.** `docs/` lives in the code repo, so one review covers both.

## Repo layout

```
docs/                    the wiki, in Azure DevOps code wiki layout
  .order                 page order for this folder
  Home.md                served as the site's home page
  Architecture.md        a page...
  Architecture/          ...and its child pages
  .assets/               images, CSS and MathJax config
hooks/ado_wiki.py        builds the navigation from .order files
mkdocs.yml               site settings (theme, mermaid, math)
requirements.txt         pinned build tools
.github/workflows/docs.yml  build, deploy to Pages, optional Azure DevOps mirror
```

## Run it locally

```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\mkdocs serve
```

Then open http://127.0.0.1:8000.

## Pages visibility and plans

- **Public Pages** (this demo) works on every GitHub plan, including Free, for public repos.
- **Private Pages** needs GitHub Enterprise Cloud. Only people with read access to the repo can open the site. With Enterprise Managed Users, Pages sites can only be private. A custom domain works for private sites too.

## Turning on the Azure DevOps mirror

The `mirror-to-ado-wiki` job is skipped until these repo variables are set:

| Variable | Value |
|---|---|
| `AZURE_CLIENT_ID` | Entra app registration with a federated credential for `repo:<org>/<repo>:ref:refs/heads/main` |
| `AZURE_TENANT_ID` | The tenant behind the Azure DevOps org |
| `ADO_WIKI_REPO_URL` | `https://dev.azure.com/<org>/<project>/_git/<wiki-repo>` |
| `ADO_WIKI_BRANCH` | The branch the code wiki publishes from (default `main`) |

The app's service principal needs Basic access in the Azure DevOps org (a paid seat) and Contribute on the wiki repo only. Then in Azure DevOps, publish that repo's root folder as a code wiki. To keep existing wiki URLs, push into the repo and branch the wiki already publishes from rather than a new one.

## Material for MkDocs and Zensical

Material for MkDocs reaches end of life on May 5, 2027, with critical fixes until then. Zensical, from the same team, reads `mkdocs.yml` directly. The `.order` hook is MkDocs-specific, so test it on Zensical before switching.
