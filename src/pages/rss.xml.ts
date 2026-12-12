import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE_TITLE, SITE_DESCRIPTION, SITE_URL } from '../consts';

// Feed readers show the article outside the site, so root-relative links and images need the full origin.
function absolutize(html: string): string {
  return html.replace(/(\s(?:src|href)=")\/(?!\/)/g, `$1${SITE_URL}/`);
}

export async function GET(context: { site: string }) {
  const posts = (await getCollection('blog'))
    .filter((post) => !post.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description,
      link: `/posts/${post.id}/`,
      // Full text for ordinary posts. Interactive essays depend on scripts, so they stay summary-only.
      content: !post.data.interactive && post.rendered?.html ? absolutize(post.rendered.html) : undefined,
    })),
  });
}
