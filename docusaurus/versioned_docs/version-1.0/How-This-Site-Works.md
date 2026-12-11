This site is built from the same Markdown files an Azure DevOps code wiki uses. Nothing was converted.

## What carries over from an Azure DevOps wiki

| Azure DevOps wiki convention | How this site handles it |
|---|---|
| `.order` file in each folder sets page order | A small MkDocs hook (`hooks/ado_wiki.py`) reads them and builds the navigation |
| Child pages live in a folder named after the parent page | Same hook nests them under the parent |
| File name is the page title, dashes become spaces | Same hook applies the same rule |
| Images in `.assets/` with relative paths | Published as-is |
| Same file name in different folders (`Overview.md`) | Fine, because the folder is part of the URL |
| Mermaid diagrams and LaTeX math | Rendered by Material for MkDocs and MathJax |

## How a change gets here

```mermaid
flowchart LR
    pr[Pull request<br/>code + docs] --> main[Merge to main]
    main --> build[GitHub Actions<br/>mkdocs build --strict]
    build --> pages[GitHub Pages<br/>this site]
    main -. optional .-> ado[Azure DevOps<br/>code wiki mirror]
```

`mkdocs build --strict` also runs on every pull request, so a broken link fails the check before it merges.
