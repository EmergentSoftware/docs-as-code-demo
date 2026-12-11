Welcome to the **Contoso Data Platform** wiki. This is sample content for a docs-as-code demo: the pages are Markdown in the `docs/` folder of a Git repo, changed through pull requests, and published in three places from the same files.

| Where | Who reads it there | How it gets there |
|---|---|---|
| This site (GitHub Pages) | Engineers and anyone with access to the repo | MkDocs build on every merge to `main` |
| The repo itself on GitHub | Engineers reviewing a PR | GitHub renders Markdown natively |
| An Azure DevOps code wiki | People who work in Azure Boards | Optional mirror job in the same workflow |

## Start here

- [Architecture overview](Architecture/Overview.md)
- [How data moves through the pipelines](Data-Pipelines/Overview.md)
- [Runbook: failed nightly load](Operations/Runbooks/Failed-Nightly-Load.md)
- [How this site works](How-This-Site-Works.md)
