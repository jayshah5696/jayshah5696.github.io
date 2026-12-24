import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import mermaid from 'astro-mermaid';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

// Wrap Markdown tables in a horizontal scroll box so wide tables scroll
// inside the article instead of widening the whole page on mobile.
function rehypeScrollTables() {
  let count = 0;
  const wrap = (node) => {
    if (!node.children) return;
    node.children = node.children.map((child) => {
      wrap(child);
      if (child.type !== 'element' || child.tagName !== 'table') return child;
      unlinkEmails(child);
      // Focusable and labelled so keyboard users can scroll a wide table.
      return {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-scroll'], tabIndex: 0, role: 'region', ariaLabel: `Table ${++count}` },
        children: [child],
      };
    });
  };
  // Number tables per document so each scroll region has its own name.
  return (tree) => {
    count = 0;
    wrap(tree);
  };
}

// Markdown autolinks any email address. In data tables those are sample values, not contacts,
// so turn the mailto links back into plain text.
function unlinkEmails(node) {
  if (!node.children) return;
  node.children = node.children.flatMap((child) => {
    if (child.type === 'element' && child.tagName === 'a' && String(child.properties?.href || '').startsWith('mailto:')) {
      return child.children;
    }
    unlinkEmails(child);
    return [child];
  });
}

// Give local Markdown images their intrinsic width and height (so the page does not shift while
// they load) and let the browser defer the ones further down the article.
function rehypeImageDimensions() {
  const sizeOf = async (src) => {
    try {
      const { width, height } = await sharp(path.join('public', decodeURIComponent(src))).metadata();
      return width && height ? { width, height } : null;
    } catch {
      return null;
    }
  };
  return async (tree) => {
    const images = [];
    const visit = (node) => {
      if (node.type === 'element' && node.tagName === 'img') images.push(node);
      node.children?.forEach(visit);
    };
    visit(tree);
    await Promise.all(images.map(async (img, i) => {
      const props = (img.properties ??= {});
      props.decoding ??= 'async';
      if (i > 0) props.loading ??= 'lazy';
      const src = String(props.src || '');
      if (!src.startsWith('/') || props.width || props.height || /\.svg$/i.test(src)) return;
      const size = await sizeOf(src);
      if (size) Object.assign(props, size);
    }));
  };
}

// Last-modified dates for the sitemap, read from the content front matter.
function contentDates() {
  const dates = new Map();
  const read = (dir, toUrl) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true, recursive: true })) {
      if (!entry.isFile() || !/\.mdx?$/.test(entry.name)) continue;
      const file = path.join(entry.parentPath, entry.name);
      const match = fs.readFileSync(file, 'utf8').match(/^date:\s*["']?(\d{4}-\d{2}-\d{2})/m);
      if (match) dates.set(toUrl(path.relative(dir, file).replace(/\.mdx?$/, '').split(path.sep).join('/')), match[1]);
    }
  };
  read('src/content/blog', (id) => `/posts/${id}/`);
  read('src/content/reads', (id) => `/reads/${id}/`);
  return dates;
}
const CONTENT_DATES = contentDates();

export default defineConfig({
  site: 'https://jayshah.dev',
  trailingSlash: 'always',
  prefetch: {
    prefetchAll: true
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    mdx(),
    sitemap({
      // Tag listings only repeat links to pages that are already in the sitemap.
      // Studies under /lab are not published pages.
      filter: (page) => !/\/tags\/[^/]+\/$|\/lab\//.test(page),
      serialize(item) {
        const date = CONTENT_DATES.get(decodeURIComponent(new URL(item.url).pathname));
        return date ? { ...item, lastmod: new Date(date).toISOString() } : item;
      },
    }),
    // Mermaid 12 defaults to the "neo" look (drop shadows, narrow boxes) and the ELK layout.
    // Keep the flat look and layout that the diagram styles in global.css are made for.
    mermaid({
      mermaidConfig: {
        look: 'classic',
        layout: 'dagre',
        flowchart: { look: 'classic', wrappingWidth: 200, minNodeWidth: 0 },
      },
    }),
  ],
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
    rehypePlugins: [
      rehypeSlug,
      [rehypeAutolinkHeadings, { behavior: 'wrap' }],
      rehypeScrollTables,
      rehypeImageDimensions,
    ],
  },
});
