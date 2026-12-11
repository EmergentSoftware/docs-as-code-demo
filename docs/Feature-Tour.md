One page that uses the features people ask about when choosing a docs tool. It's the same Markdown file in every view, so each one shows what it renders and what it shows as plain text. Compare it across:

- the **Zensical** and **Docusaurus** sites
- the **GitHub Wiki** (generated copy)
- the file itself on **GitHub** (`docs/Feature-Tour.md` in the repo)

## Callouts

Every tool has its own callout syntax, and none of them work in an Azure DevOps wiki. Each block below shows up as a styled box only where its syntax is supported, and as plain text everywhere else.

GitHub-style alert (GitHub, including the GitHub Wiki, and Zensical with its `gh-admonitions` setting):

> [!NOTE]
> Nightly loads finish by 03:00 UTC. Check the run before you rerun anything.

Zensical admonition:

!!! warning "Zensical syntax"
    Schema changes stop the load on purpose. Don't force it.

Docusaurus admonition:

:::tip[Docusaurus syntax]
Docs changes ride in the same pull request as the code they describe.
:::

The safe common choice is a plain quote with a bold label, which looks the same everywhere:

> **Note:** This renders as a quote in every tool, including Azure DevOps.

## Collapsible sections

An HTML `details` block works on GitHub, in the GitHub Wiki and on both sites. Azure DevOps wikis allow it too, but that isn't tested in this demo:

<details>
<summary>Show the full rerun checklist</summary>

1. Open the failed run.
2. Rerun only the failed step.
3. Confirm the new load ID in Bronze.

</details>

## Diagrams

Switch the site between light and dark mode: the diagram follows the theme on both sites.

```mermaid
flowchart LR
    pr[Pull request] --> checks{Checks pass?}
    checks -- Yes --> merge[Merge]
    checks -- No --> fix[Fix and push]
    fix --> checks
    merge --> sites[Sites and wiki update]
```

## Math

Inline math such as $r^{t-1}$ and display math:

$$
\text{retention}_t = \frac{\text{active customers}_t}{\text{active customers}_{t-1}}
$$

## Task lists and footnotes

- [x] Move the repo
- [x] Publish the docs site
- [ ] Retire the old pipelines

Footnotes keep the main text short.[^note] They render on both sites and in the repo view, but the GitHub Wiki shows them as plain text.

[^note]: Check footnotes in the Azure DevOps mirror too before relying on them; that isn't tested in this demo.

## Tabs

Tabs are Zensical-only Markdown. Docusaurus needs its own component (MDX), and GitHub and Azure DevOps show these as plain text.

=== "PowerShell"

    ```powershell
    .venv\Scripts\zensical serve
    ```

=== "Bash"

    ```bash
    .venv/bin/zensical serve
    ```

## Work item links

`AB#1234` links to Azure Boards only in commit messages, pull requests and issues on GitHub, through the Azure Boards app. In docs it's plain text on every site, so use a full link instead: [Work item 1234](https://dev.azure.com/contoso/Data-Platform/_workitems/edit/1234).

## Edit and history

- **Edit this page** on either site opens the Markdown file on GitHub, where a change becomes a pull request.
- Both sites show when the page was last updated, from git history. Docusaurus also shows who made the change.
- A broken link fails the pull request check before it can merge.
