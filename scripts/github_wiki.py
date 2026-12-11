"""Publish the Azure DevOps-style docs/ folder to a GitHub Wiki.

A GitHub Wiki has one flat list of pages: the page title comes from the file name, and names must be
unique across the whole wiki. So this script does what a wiki needs and the site generators don't:
- flattens the folder tree, keeping each page's own name where it's unique and prefixing it with its
  folders where it isn't (Architecture/Overview.md becomes "Architecture Overview")
- rewrites relative links between pages to the new page names
- copies dot folders (.assets, .attachments, at any depth) to files/ and points images at them
- generates _Sidebar.md from the .order files (the wiki ignores .order) and a _Footer.md
- adds a breadcrumb to each page, since the folder path is no longer in the URL

Everything in the output folder except .git is replaced, so the wiki stays an exact copy of docs/.
Edits made in the wiki UI are overwritten on the next sync.

Usage:  python scripts/github_wiki.py --out <wiki checkout> --repo <owner/name> [--branch main]
"""

import argparse
import os
import posixpath
import re
import shutil
import sys

from ado_wiki import DOCS, HOME, title, tree

LINK = re.compile(r"(!?)\[([^\]]*)\]\(([^)\s]+)((?:\s+\"[^\"]*\")?)\)")
FENCE = re.compile(r"^\s*(`{3,}|~{3,})")
INLINE_CODE = re.compile(r"(`+[^`]*`+)")


def flatten(nodes, path=()):
    """Yield (docs-relative page path, folder names above it) for every page, in .order order."""
    for node in nodes:
        if node["page"]:
            yield node["page"], path
        yield from flatten(node["children"], path + (node["name"],))


def wiki_names(pages):
    """Map each docs page to a unique wiki page name (file name without .md)."""
    stems = [posixpath.splitext(posixpath.basename(p))[0] for p, _ in pages]
    names = {}
    for (page, folders), stem in zip(pages, stems):
        if page == HOME:
            names[page] = "Home"
        elif stems.count(stem) == 1:
            names[page] = stem
        else:
            names[page] = "-".join(folders + (stem,))
    duplicates = {n for n in names.values() if list(names.values()).count(n) > 1}
    if duplicates:
        sys.exit(f"Can't make unique wiki page names: {sorted(duplicates)}")
    return names


def rewrite_links(text, page, names, asset_base, unresolved):
    def replace(match):
        bang, label, target, link_title = match.groups()
        if re.match(r"^[a-z][a-z0-9+.-]*:|^#|^/", target, re.I):
            return match.group(0)
        path, _, anchor = target.partition("#")
        resolved = posixpath.normpath(posixpath.join(posixpath.dirname(page), path))
        if resolved in names:
            new = names[resolved]
        elif in_dot_folder(resolved) and os.path.isfile(os.path.join(DOCS, resolved)):
            new = f"{asset_base}/{file_path(resolved)}"
        else:
            unresolved.append(f"{page}: {target}")
            return match.group(0)
        return f"{bang}[{label}]({new}{'#' + anchor if anchor else ''}{link_title})"

    def outside_code(line):
        # Leave inline code spans (`[x](y.md)` as an example) as written.
        parts = INLINE_CODE.split(line)
        return "".join(p if i % 2 else LINK.sub(replace, p) for i, p in enumerate(parts))

    out, fence = [], None
    for line in text.splitlines(keepends=True):
        marker = FENCE.match(line)
        if marker and (fence is None or marker.group(1).startswith(fence)):
            # A fence closes only with the same character it opened with, and at least as many.
            fence = marker.group(1) if fence is None else None
            out.append(line)
        else:
            out.append(line if fence else outside_code(line))
    return "".join(out)


def in_dot_folder(path):
    return any(part.startswith(".") for part in path.split("/")[:-1])


def file_path(path):
    """Where a file from a dot folder lives in the wiki: under files/, with the dots dropped
    (docs/Architecture/.assets/x.svg -> files/Architecture/assets/x.svg)."""
    return "files/" + "/".join(part.lstrip(".") for part in path.split("/"))


def sidebar(nodes, names, depth=0):
    lines = []
    for node in nodes:
        label = title(node["name"])
        item = f"[{label}]({names[node['page']]})" if node["page"] else label
        lines.append(f"{'  ' * depth}- {item}")
        lines += sidebar(node["children"], names, depth + 1)
    return lines


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--out", required=True, help="wiki checkout (or any folder) to write into")
    parser.add_argument("--repo", required=True, help="owner/name of the GitHub repo")
    parser.add_argument("--branch", default="main")
    args = parser.parse_args()

    nodes = tree()
    pages = list(flatten(nodes))
    names = wiki_names(pages)
    repo_url = f"https://github.com/{args.repo}"
    asset_base = f"{repo_url}/wiki"

    os.makedirs(args.out, exist_ok=True)
    for entry in os.listdir(args.out):
        if entry != ".git":
            target = os.path.join(args.out, entry)
            shutil.rmtree(target) if os.path.isdir(target) else os.remove(target)

    unresolved = []
    for page, folders in pages:
        with open(os.path.join(DOCS, page), encoding="utf-8") as handle:
            text = handle.read()
        body = rewrite_links(text, page, names, asset_base, unresolved)
        crumbs = " › ".join(title(f) for f in folders)
        header = f"_{crumbs}_ · " if crumbs else ""
        header += f"[Edit source]({repo_url}/edit/{args.branch}/docs/{page})\n\n"
        with open(os.path.join(args.out, f"{names[page]}.md"), "w", encoding="utf-8", newline="\n") as handle:
            handle.write(header + body)

    if unresolved:
        sys.exit("Links that don't point at a page or a file in a dot folder:\n  " + "\n  ".join(unresolved))

    # Copy every dot folder (.assets, .attachments, at any depth) to where file_path() points.
    for folder, dirs, _ in os.walk(DOCS):
        for entry in [d for d in dirs if d.startswith(".")]:
            dirs.remove(entry)
            source = os.path.join(folder, entry)
            rel = os.path.relpath(source, DOCS).replace(os.sep, "/")
            shutil.copytree(source, os.path.join(args.out, *file_path(rel + "/x").split("/")[:-1]))

    with open(os.path.join(args.out, "_Sidebar.md"), "w", encoding="utf-8", newline="\n") as handle:
        handle.write("\n".join(sidebar(nodes, names)) + "\n")
    with open(os.path.join(args.out, "_Footer.md"), "w", encoding="utf-8", newline="\n") as handle:
        handle.write(
            f"Generated from [`docs/`]({repo_url}/tree/{args.branch}/docs) by "
            f"[`scripts/github_wiki.py`]({repo_url}/blob/{args.branch}/scripts/github_wiki.py). "
            "Edit the source in a pull request; changes made here are overwritten.\n"
        )
    renamed = sum(1 for page, _ in pages if names[page] != posixpath.splitext(posixpath.basename(page))[0])
    print(f"Wrote {len(pages)} pages to {args.out} ({renamed} renamed to stay unique)")


if __name__ == "__main__":
    main()
