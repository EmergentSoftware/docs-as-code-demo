"""MkDocs hook that reads an Azure DevOps code wiki layout as-is.

Azure DevOps wiki conventions it follows:
- A `.order` file in each folder lists page names in sidebar order.
  Pages and folders it doesn't list come after, alphabetically.
- Child pages live in a folder named after the parent page
  (`Architecture.md` + `Architecture/`).
- The file name is the page title. Dashes become spaces, and `%2D` is a literal dash.
- `Home.md` (or the first page in the root `.order`) is the home page.

Authors only maintain `.order` files. The MkDocs nav is built from them at build time,
so `mkdocs.yml` never lists pages.
"""

import os
import urllib.parse

from mkdocs.structure.files import File

HOME_PAGE = "Home.md"


def _title(name):
    return urllib.parse.unquote(name.replace("-", " "))


def _ordered_names(folder):
    listed = []
    order_file = os.path.join(folder, ".order")
    if os.path.isfile(order_file):
        with open(order_file, encoding="utf-8-sig") as handle:
            listed = [line.strip() for line in handle if line.strip()]

    pages = {name[:-3] for name in os.listdir(folder) if name.endswith(".md")}
    folders = {
        name
        for name in os.listdir(folder)
        if not name.startswith(".") and os.path.isdir(os.path.join(folder, name))
    }
    known = pages | folders
    ordered = [name for name in listed if name in known]
    ordered += sorted(known - set(ordered), key=str.lower)
    return ordered


def _build_nav(docs_dir, rel=""):
    nav = []
    for name in _ordered_names(os.path.join(docs_dir, rel)):
        page = f"{rel}/{name}.md" if rel else f"{name}.md"
        child_dir = f"{rel}/{name}" if rel else name
        has_page = os.path.isfile(os.path.join(docs_dir, page))
        if os.path.isdir(os.path.join(docs_dir, child_dir)):
            children = _build_nav(docs_dir, child_dir)
            items = ([{_title(name): page}] if has_page else []) + children
            if items:
                nav.append({_title(name): items})
        elif has_page:
            nav.append({_title(name): "index.md" if page == HOME_PAGE else page})
    return nav


def on_config(config):
    if not config.get("nav"):
        config["nav"] = _build_nav(config["docs_dir"])
    return config


def on_files(files, config):
    """Serve Home.md as the site root, the way the wiki shows it first."""
    home = os.path.join(config["docs_dir"], HOME_PAGE)
    if files.get_file_from_path("index.md") is None and os.path.isfile(home):
        with open(home, encoding="utf-8") as handle:
            content = handle.read()
        files.append(File.generated(config, "index.md", content=content))
        existing = files.get_file_from_path(HOME_PAGE)
        if existing is not None:
            files.remove(existing)
    return files


def on_page_context(context, page, config, nav):
    """Point the home page's edit link at Home.md, the file authors actually edit."""
    if page.file.src_uri == "index.md" and page.edit_url:
        page.edit_url = page.edit_url[: -len("index.md")] + HOME_PAGE
    return context
