"""Shared rules for reading an Azure DevOps code wiki layout.

- A .order file in each folder lists page names in sidebar order.
  Pages and folders it doesn't list come after, alphabetically.
- A folder named after a page holds that page's children (Architecture.md + Architecture/).
- The file name is the page title: dashes become spaces, and %2D is a literal dash.
- Folders starting with a dot (.assets, .attachments) hold files, not pages.
"""

import os
import urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.join(ROOT, "docs")
HOME = "Home.md"


def title(name):
    return urllib.parse.unquote(name.replace("-", " "))


def ordered_names(folder):
    listed = []
    order_file = os.path.join(folder, ".order")
    if os.path.isfile(order_file):
        with open(order_file, encoding="utf-8-sig") as handle:
            listed = [line.strip() for line in handle if line.strip()]
    entries = os.listdir(folder)
    pages = {e[:-3] for e in entries if e.endswith(".md") and e != "index.md"}
    folders = {e for e in entries if not e.startswith(".") and os.path.isdir(os.path.join(folder, e))}
    known = pages | folders
    ordered = [n for n in listed if n in known]
    return ordered + sorted(known - set(ordered), key=str.lower)


def tree(rel=""):
    """The wiki as a tree: a list of {"name", "page" (docs-relative path or None), "children"}."""
    nodes = []
    for name in ordered_names(os.path.join(DOCS, rel)):
        page = f"{rel}/{name}.md" if rel else f"{name}.md"
        child = f"{rel}/{name}" if rel else name
        has_page = os.path.isfile(os.path.join(DOCS, page))
        children = tree(child) if os.path.isdir(os.path.join(DOCS, child)) else []
        if has_page or children:
            nodes.append({"name": name, "page": page if has_page else None, "children": children})
    return nodes
