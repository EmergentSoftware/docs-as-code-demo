// Builds the Docusaurus sidebar from the Azure DevOps wiki .order files in ../docs at build time.
// Nothing is generated or committed: edit .order files and the sidebar follows.
//
// Azure DevOps conventions it follows:
// - .order lists page names in sidebar order; anything it doesn't list comes after, alphabetically
// - a folder named after a page holds that page's children (Architecture.md + Architecture/)
// - the file name is the title: dashes become spaces, %2D is a literal dash

const fs = require('fs');
const path = require('path');

const DOCS = path.join(__dirname, '..', 'docs');

// A stray % (not an escape) would make decodeURIComponent throw, so fall back to the raw name.
function title(name) {
  const spaced = name.replace(/-/g, ' ');
  try {
    return decodeURIComponent(spaced);
  } catch {
    return spaced;
  }
}

function orderedNames(folder) {
  const orderFile = path.join(folder, '.order');
  const listed = fs.existsSync(orderFile)
    ? fs.readFileSync(orderFile, 'utf8').replace(/^﻿/, '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
    : [];
  const entries = fs.readdirSync(folder, { withFileTypes: true });
  const known = new Set();
  for (const e of entries) {
    if (e.isFile() && e.name.endsWith('.md') && e.name !== 'index.md') known.add(e.name.slice(0, -3));
    if (e.isDirectory() && !e.name.startsWith('.')) known.add(e.name);
  }
  const ordered = listed.filter((n) => known.has(n));
  const rest = [...known].filter((n) => !ordered.includes(n)).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  return [...ordered, ...rest];
}

function build(rel = '') {
  const items = [];
  for (const name of orderedNames(path.join(DOCS, rel))) {
    const id = rel ? `${rel}/${name}` : name;
    const hasPage = fs.existsSync(path.join(DOCS, `${id}.md`));
    const isFolder = fs.existsSync(path.join(DOCS, id)) && fs.statSync(path.join(DOCS, id)).isDirectory();
    const children = isFolder ? build(id) : [];
    if (children.length) {
      const category = { type: 'category', label: title(name), items: children };
      if (hasPage) category.link = { type: 'doc', id };
      items.push(category);
    } else if (hasPage) {
      // A page with no child pages (its folder, if any, holds only images or other files).
      items.push({ type: 'doc', id, label: title(name) });
    }
  }
  return items;
}

module.exports = { wiki: build() };
